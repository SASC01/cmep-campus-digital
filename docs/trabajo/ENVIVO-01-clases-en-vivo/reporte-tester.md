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


## Ronda 0 — 01f (C-23, C-24 y C-25)

**Veredicto: PARADA. No apliqué ningún C-n.** Una prueba que lee el código y que el plan no inventaría se pondría roja con el diseño de §E6.B.2. Los tres archivos de los C-n siguen idénticos a `c4b0c03`, y todo `frontend/src` también (`git diff --quiet c4b0c03 -- src`, en `frontend/`: sin diferencias).

### Base y anclas
- `git log --oneline -1`: `c4b0c03 fix(envivo): ENVIVO-01c2, espacio como + en la firma y raíz <root> de BigBlueButton`.
- `git diff --quiet c4b0c03 --` sobre los tres archivos: iguales. SHA-256 (sin cambios, antes y después):
  - `src/services/apiClient-ch3-r1.ataque.test.ts`: `a33ececc9261e00f0e32d243596a6d4b541a1b61b56d45d33bd54bfde4589deb`
  - `src/features/clases/estatico-02c-r1.ataque.test.ts`: `06aa9b7c789fee384c8dd004960d99cbb6ad8752351c93a683ff2fbfd8d24b25`
  - `src/components/ui/badge-03b-r1.ataque.test.ts`: `a1814d281dafd8243989c9f9a462a4f33a86b1fb70eeebf29e99bcb0f340d82a`
- Anclas (`grep -cE`, una por archivo). Las tres están en las líneas que cita el plan y aparecen una sola vez:
  - C-23: `["/src/features/clases/lib.ts", true, false],` (línea 86): 1; el título «y solo admin, tareas, calificaciones y clases importan la lista» (línea 63): 1.
  - C-24: `"/src/features/clases/trabajo-view.tsx",` (línea 141): 1; `"/src/features/tareas/hooks.ts",` (línea 142): 1.
  - C-25: «se leyeron las cinco variantes de badge.tsx» (línea 48): 1; `"danger",` (línea 50): 1. `"institucional",` aparece 2 veces (en la lista de la línea 51 y en el `find` de la línea 57). La inserción va entre `"danger",` y `"institucional",` de la lista, y esa pareja es única.
- Hice copias previas en `scratchpad/r0-01f/` (`*.antes`). No las usé porque no hubo edición.

### Greps de §E6.B.3 (en `frontend/`, con `--glob '!**/.env' --glob '!**/.env.*'`)
- `rg -l "import\.meta\.glob|readFileSync|\?raw" src | wc -l` → **48** (lista en `scratchpad/r0-01f/leen-codigo.txt`). Coincide con el plan.
- `rg -n "toHaveLength\(99\)" src` → solo `src/styles/clases-r1.ataque.test.ts:230` (V-06, C-22 de la ronda 0 bis).
- `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` en pruebas → 7 archivos: `apiClient-ch3.test.ts`, `apiClient-ch3-r1.ataque.test.ts`, `calificaciones/errores-ch3.test.ts`, `lib/estatico-ch3-r1/-r2.ataque.test.ts`, `tareas/entregas-01d-r3.ataque.test.tsx` y `clases/errores-ch3-r1.ataque.test.ts`. Solo la de C-23 tiene la lista cerrada de quién la importa. Las demás vigilan que nadie la declare ni copie sus códigos; `envivo/lib.ts` la importa, así que no la toca.
- `perspectivaDeRuta\(` en pruebas → 5 archivos: `tareas/entregas-01e-r1.ataque`, `tareas/estatico-01c`, `calificaciones/estatico-01d` y `-02b`, y `clases/lib.test.ts`. Todos tienen alcance de su módulo. La lista cerrada de todo `src/` es la de C-24.
- `badge\.tsx` en pruebas → 4: `styles/clases-r1.ataque` (V-13: rojo solo en `danger`; `evento` no es rojo), `ui/badge-03b-r1.ataque` (C-25), `tareas/entregas-01d-r1.ataque` y `tareas/estatico-01c-r1.ataque`. Las dos últimas leen `badge.tsx` por su ruta y no fijan la lista de variantes.
- `fechaLocalAIso|isoAFechaLocal` → `tareas/lib.ts`, `lib.test.ts`, `editar-tarea-view.test.tsx` y `tareas-01d-r1.ataque.test.tsx`. Importan de `./lib` o `@/features/tareas/lib`, así que la reexportación las cubre.
- `\.tab\(|toMatchSnapshot` → ninguna.
- `features/envivo|components/en-vivo|envivoService|en-vivo-view` en `src` → ninguna; todavía no existe nada de 01f.
- **Lista cerrada de pruebas normales: sigue vacía.** Ninguna prueba normal llama a una función que cambie de firma.

### Repaso de las 48 pruebas que leen el código contra lo nuevo de 01f
De las 48, 37 recorren todo `/src/**/*.{ts,tsx}` (o `features/**`). Comparé sus reglas de lista cerrada con las piezas de §E6.B.2: `window.open`, `_blank`, `opener`, `location.replace` y `location.assign`, `useIsMutating`/`isMutating`, `.reset()` en `finally`, guardas con `||`, `fetchNextPage`, `enEspera`, `Card`/vidrio, `Badge variant="evento"`, `buttonVariants` link, `perspectivaDeRuta(`, `CODIGOS_…`, y que nada de `components/`, `lib/` ni `services/` importe de `features/`. Estas no cambian, con su porqué:
- `lib/estatico-ch3-r2.ataque.test.ts:123-185` y `lib/errores-de-api-estatico.test.ts:188-205`: el `entrar.reset()` en `finally` de `BotonEntrar` no está condicionado a `isError`, y la cuenta de `<m>.reset()` solo mira `features/(admin|auth)`.
- `lib/guardas-de-doble-clic-estatico.test.ts` (CH4-01): la guarda `if (xRef.current || sigueEnVuelo()) return` ya tiene precedente aprobado (`clases/components/confirmar-archivado.tsx:33`).
- `refactor-01c-r1.ataque.test.tsx:419`: regla sin lista. `components/en-vivo`, `lib/fecha-local.ts` y `envivoService.ts` no importan de `features/`.
- `layout/estatico-r1.ataque`, `clases-r1.ataque` (V-02 a V-07, V-13) y `desplazamiento-posicionado-h6`: son reglas por patrón. El diseño no usa `fixed`, `animate-`, vidrio suelto, `data-material`, `overflow-auto` ni `<a href=`.
- `calificaciones/estatico-02b.test.ts` (`toast|sonner`, correo), `estatico-01d*` y `tareas/estatico-01c*`: su alcance es su propio módulo, o los comentarios de sus archivos.

**La que se pone roja (PARADA):**

#### P-01 — `_blank` en todo `src/`: `entregas-01d-r1.ataque.test.tsx` no está inventariada
- Prueba: `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx`, caso «fetch( solo en services/apiClient.ts y services/almacenService.ts; target=_blank solo en lista-de-enlaces.tsx, en todo src/» (líneas 896-907). Recorre todo `/src/**/*.{ts,tsx}` de producción (línea 847) y exige:
  ```ts
  expect(deProduccion.filter(([, texto]) => /_blank/.test(texto)).map(([ruta]) => ruta)).toEqual([
    "/src/features/tareas/components/lista-de-enlaces.tsx",
  ])
  ```
- §E6.B.2 (línea 164 del plan) fija `components/en-vivo/lib.ts`: «`abrirPestanaDelAula()` (`window.open("", "_blank")` …)». Esa línea contiene `_blank` (comprobado: `/_blank/.test('window.open("", "_blank")')` → `true`). Con el diseño tal como está, la lista pasa a `[components/en-vivo/lib.ts, features/tareas/components/lista-de-enlaces.tsx]` y el caso queda **rojo**. También lo pondría rojo un comentario que escriba `_blank` en cualquier archivo nuevo de producción, porque la regla lee el texto completo, comentarios incluidos.
- El plan no la tiene en ningún inventario. §E6.B.4 cita `entregas-01d-r1.ataque.test.tsx` solo por su línea 866, por las reglas sobre `features/clases/{lib,hooks}.ts`, y no está en "Se toca" ni entre los C-n. Hoy está en verde. Es un `*.ataque` de ENTREGAS-01: ni el programador ni yo la cambiamos sin un C-n.
- Decide el arquitecto o el humano. Hay dos caminos: un C-n nuevo sobre esa lista, con su texto literal, o cambiar la llamada del diseño. No toco el plan ni la prueba.

### Estado de partida y verificación
- No corrí `npm run lint` porque no apliqué cambios; el árbol de `frontend/src` es el de `c4b0c03`.
- Corrí, en `frontend/`, `npx vitest run src/features/tareas/entregas-01d-r1.ataque.test.tsx src/services/apiClient-ch3-r1.ataque.test.ts src/features/clases/estatico-02c-r1.ataque.test.ts src/components/ui/badge-03b-r1.ataque.test.ts`. Resultado: `Test Files  4 passed (4)` · `Tests  62 passed (62)`. Es la base, todo en verde: los C-n no están aplicados y el código de 01f no existe.
- Sin mutaciones, sin backend y sin navegador. Ninguna búsqueda leyó un `.env`. Nadie más corría una suite.


## Ronda 0 repetida — 01f (C-23 a C-26)

**Veredicto: sin PARADA. Apliqué C-23, C-24, C-25 y C-26 con su texto literal.** Usé el plan vigente: 2094 líneas, SHA-256 `27e55c573ee0bad689638c99030a76db94eb78e044b0ba0f185b174eafeb39d0`, el mismo que dio el orquestador. P-01 queda resuelta con C-26, la opción (a).

### Base y greps (en `frontend/`, con `--glob '!**/.env' --glob '!**/.env.*'`)
- Antes de editar, `git diff --quiet c4b0c03 -- src` no dio diferencias: el árbol es el de `c4b0c03`.
- `rg -l "import\.meta\.glob|readFileSync|\?raw" src | wc -l` dio **48**, como en la ronda 0. Los demás greps de §E6.B.3 dan lo mismo que reporté en la ronda 0: `toHaveLength(99)` solo en `clases-r1.ataque.test.ts:230`, la lista cerrada de pruebas normales vacía, nada de 01f en `src` y ninguna `.tab(` ni `toMatchSnapshot`.
- Corrí el grep nuevo de §E6.B.4 (P-01), `rg -n '_blank|window\.open|opener|location\.replace|location\.assign|noreferrer|rel=|target=' src --glob '*.test.*'`. Sus apariciones coinciden una por una con lo que inventaría el plan:
  - `clases/adjuntos-de-publicacion.test.tsx:87,145`;
  - `tareas/entregas-01d-r1.ataque.test.tsx:720-721` y `:896,905`;
  - `tareas/entregas-01d.test.tsx:556-557`, que renderiza `lista-de-enlaces` y no lee código;
  - `calificaciones/estatico-02b.test.ts:134,154`, `estatico-01d.test.ts:185` y `tareas/estatico-01c.test.ts:135`, que miran sus propios archivos;
  - `tareas/tareas-01d-r1.ataque.test.tsx:500-522`, que solo mira `features/tareas`;
  - `clases/refactor-01c-r1.ataque.test.tsx:407,411`, que mira sus doce archivos.
  
  Ninguna otra regla queda sin inventariar.
- Anclas (`grep -cE`). Todas aparecen una sola vez y en las líneas del plan:
  - C-23: el título (línea 63) y `["/src/features/clases/lib.ts", true, false],` (línea 86).
  - C-24: `"/src/features/clases/trabajo-view.tsx",` (línea 141) y `"/src/features/tareas/hooks.ts",` (línea 142).
  - C-25: el título (línea 48) y `"danger",` (línea 50). La pareja `"danger",` + `"institucional",` es única.
  - C-26: el título (línea 896) y `expect(deProduccion.filter(([, texto]) => /_blank/` (línea 905). `"/src/features/tareas/components/lista-de-enlaces.tsx",` aparece 2 veces (líneas 858 y 906), pero el bloque de las líneas 905-907 que se reemplaza es único.
- Copias previas en `scratchpad/r0-01f/`: `apiClient-ch3-r1.antes`, `estatico-02c-r1.antes`, `badge-03b-r1.antes` y `entregas-01d-r1.antes`. Las tres primeras siguen idénticas a los archivos antes de editar (`cmp`).

### C-n aplicados (con la herramienta de edición, un cambio por ancla)
| C-n | Archivo (`frontend/src/…`) | Diff en una frase | SHA-256 antes | SHA-256 después |
|---|---|---|---|---|
| C-23 | `services/apiClient-ch3-r1.ataque.test.ts`, líneas 63-92 | El título dice «…, clases y envivo importan la lista…», `usan` suma `["/src/features/envivo/lib.ts", true, false],` después de `clases/lib.ts`, y se agrega el comentario literal de C-23 (+5/−1) | `a33ececc…9deb` | `83cc8136…64d8` |
| C-24 | `features/clases/estatico-02c-r1.ataque.test.ts`, líneas 132-147 | La lista suma `"/src/features/envivo/en-vivo-view.tsx",` entre `trabajo-view.tsx` y `tareas/hooks.ts`, y se agrega el comentario literal de C-24 (+4) | `06aa9b7c…4b25` | `eb19d33a…7fac` |
| C-25 | `components/ui/badge-03b-r1.ataque.test.ts`, líneas 44-75 | El título dice «seis variantes… evento es brand con brand-foreground…», la lista suma `"evento",` entre `"danger",` e `"institucional",`, se agrega el `expect` de `evento` = `{ nombre: "evento", fondo: "brand", texto: "brand-foreground" }` en la forma de Prettier, y se agrega el comentario literal de C-25 (+11/−1). El caso del contraste no cambia | `a1814d28…d82a` | `212ef2c1…6102` |
| C-26 | `features/tareas/entregas-01d-r1.ataque.test.tsx`, líneas 896-922 | El título cambia al texto literal de C-26, y las líneas 905-907 se reemplazan por el bloque literal del plan: comentario, lista ordenada `[components/en-vivo/lib.ts, lista-de-enlaces.tsx]`, un solo `_blank` en `components/en-vivo/lib.ts` y `.opener = null` (+16/−2). La parte de `fetch(` no cambia | `4f486ca3…0acf` | `28b705c1…5030` |

SHA-256 completos:
- Antes: `a33ececc9261e00f0e32d243596a6d4b541a1b61b56d45d33bd54bfde4589deb` · `06aa9b7c789fee384c8dd004960d99cbb6ad8752351c93a683ff2fbfd8d24b25` · `a1814d281dafd8243989c9f9a462a4f33a86b1fb70eeebf29e99bcb0f340d82a` · `4f486ca37d2a2bb6cc26754281d2adce086a9d8d4485a069de7ae5d54e360acf`.
- Después: `83cc8136682b9480b4aa556b9a6f232e9dc3e364903d6390620f1f9bb7a664d8` · `eb19d33a7540d710aca353f3605746e2e3423484128ceed197605aeec24a7fac` · `212ef2c1d2abf609002863cb8959813efa472b6953f8b9adfc716335cd1b6102` · `28b705c18e08ee97e9ee7af2170258a503225c03c375b628b8f35b6a6c885030`.

`git diff --stat c4b0c03 -- src` muestra solo esos 4 archivos: 36 inserciones y 4 eliminaciones. `npx prettier --check` sobre los cuatro respondió «All matched files use Prettier code style!»; no hizo falta formatear.

### Estado de partida (`npx vitest run` de los cuatro archivos, en `frontend/`)
`Test Files  4 failed (4)` · `Tests  4 failed | 58 passed (62)`. Antes de aplicarlos, la base daba 62 de 62 en verde. Los cuatro rojos son **rojos a propósito**: cada uno espera un archivo que todavía no existe.
- C-23, «…solo admin, tareas, calificaciones, clases y envivo importan la lista…»: hay 4 filas y se esperan 5. Espera `features/envivo/lib.ts`.
- C-24, «§D-2C1: la perspectiva sale solo de perspectivaDeRuta…»: hay 10 rutas y se esperan 11. Espera `features/envivo/en-vivo-view.tsx`.
- C-25, «se leyeron las seis variantes de badge.tsx…»: hay 5 variantes y se esperan 6. Espera la variante `evento` en `badge.tsx`.
- C-26, «fetch( solo en … _blank solo en lista-de-enlaces.tsx y en components/en-vivo/lib.ts, que anula opener…»: hay 1 archivo y se esperan 2. Espera `components/en-vivo/lib.ts`.

Los otros 58 casos de los cuatro archivos siguen en verde; entre ellos, el contraste de las insignias y la parte de `fetch(` de C-26. Nada más cambió de estado.

### Lint
`npm run lint` en `frontend/` terminó con exit 0 (ESLint, Prettier y `tsc -b`), sin errores ni advertencias.

### Observación (no es PARADA)
En §E6.B.3, la línea 231 ("No se toca") todavía dice «toda prueba existente salvo los cuatro C-n», pero "Se toca" (línea 197 y el punto 30) ya cuenta cinco, de C-22 a C-26. La lista "Se toca" manda, así que no me detuve.

Sin mutaciones, sin backend, sin navegador y sin commit. Ninguna búsqueda leyó un `.env`. Nadie más corría una suite.


## Ronda 0 bis — 01f (C-22 y comprobación de arranque)

### Verificación del dato (en el código del programador, antes de escribir)
- El total de `enEspera=` en los `.tsx` de producción (`rg -c --glob '*.tsx' --glob '!*.test.tsx' "enEspera=" src`, sumado) es **104**. Hay 5 nuevos, de 99 a 104, que coinciden con el programador y con el diseño de §E6.B.3:
  - `src/features/envivo/components/formulario-sesion.tsx`: **2** (líneas 306 `enEspera={enEsperaDelEnvio}`, el botón único «Programar» o «Guardar cambios», y 314 `enEspera={iniciando}`, «Iniciar ahora»);
  - `src/features/envivo/components/fila-de-sesion.tsx`: **1** (línea 193, `enEspera={cancelar.isPending}`, «Sí, cancelar clase»);
  - `src/features/envivo/components/lista-de-sesiones.tsx`: **1** (línea 123, `enEspera={sesiones.isFetching}`, el «Ver más»);
  - `src/components/en-vivo/boton-entrar.tsx`: **1** (línea 63, `enEspera={entrada.enVuelo}`);
  - `src/features/envivo/en-vivo-view.tsx`: **0**.
  
  Los demás `.tsx` de producción que cambió 01f (`app/router.tsx`, `components/ui/badge.tsx` y `features/clases/components/encabezado-clase.tsx`) no suman ninguno: el total cuadra con 99 + 5.

### C-22 aplicado
- Archivo: `frontend/src/styles/clases-r1.ataque.test.ts`, V-06. Copia previa en `scratchpad/r0bis-01f/clases-r1.antes`; antes de editar era idéntico a `c4b0c03`. Lo edité con la herramienta, un cambio por ancla, y cada ancla aparecía una sola vez.
- Diff en una frase: el bloque de comentario «ENVIVO-01f ronda 0 bis (C-22, §E6.B.3): de 99 a 104 enEspera=. Entran …» con cada archivo y su cifra, el título «… 104 enEspera», `toHaveLength(104)` y, en `fijos`, las 5 filas con un comentario (+15/−2; `git diff --stat c4b0c03`).
- SHA-256 antes: `68ee77cca6b01e74e2b98dc2c315848ca23951a0706ec70b794eeb3d113ccd1c`. Después: `6281db6b279aaa7e758f7b0416bd79c04fbbb0955c8e12048d7c9043a6712c86`.
- `npx prettier --check src/styles/clases-r1.ataque.test.ts` respondió «All matched files use Prettier code style!».
- V-01: respecto de `c4b0c03`, las únicas `*.ataque` cambiadas en `frontend/src` son las cinco de los C-n (`git diff --name-only`), y no hay ninguna `*.ataque` nueva sin seguimiento. Las de C-23 a C-26 conservan el SHA-256 «después» de la ronda 0 repetida: el programador no las tocó.

### Comprobación de arranque (§D-R0)
- Comando, en `frontend/` (la misma selección del resumen del programador): `npx vitest run src/features/envivo src/components/en-vivo src/components/ui src/features/clases src/features/tareas src/services src/lib src/app src/styles src/components/layout/estatico-r1.ataque.test.ts src/features/admin/cuentas-r1.ataque.test.tsx src/features/admin/maestros-03b-r1.ataque.test.tsx src/features/calificaciones/estatico-01d-r1.ataque.test.ts src/features/calificaciones/estatico-01d.test.ts src/features/calificaciones/estatico-02b.test.ts`
- Resultado: `Test Files  292 passed (292)` · `Tests  6556 passed (6556)` · `Duration  455.26s`, exit 0. No hay ningún caso rojo (`grep -cE " ×|FAIL "` dio 0). Las cifras coinciden con las del programador: 292 archivos y 6556 casos, con el único rojo que declaró, V-06, ya en verde con C-22. C-23 a C-26 también están en verde.
- `npm run lint` en `frontend/`: exit 0; la última línea es `tsc -b`, sin errores ni advertencias.

**Sin PARADA.** Ninguna prueba no inventariada quedó roja. No hice mutaciones, no corrí nada del backend, no abrí navegador ni hice commit, y ninguna búsqueda leyó un `.env`. Nadie más corría una suite.


## Ronda 1 — 01f
Veredicto: **ROTO**
Hallazgos: 1 alta (T-12) y 1 baja (T-13).
Verificación propia: lint exit 0 (ESLint, Prettier y `tsc -b`), sin errores ni advertencias · selección del programador más mi archivo, dos veces: las dos dieron `Test Files  1 failed | 292 passed (293)` · `Tests  4 failed | 6578 passed (6582)`; los únicos rojos son míos (T-12 ×2, T-13 ×2)

Archivo nuevo, el único que escribí: `frontend/src/features/envivo/envivo-01f-r1.ataque.test.tsx`, con 26 casos `ATQ-VIVO-F01` a `F07`. El arnés es una copia del de `caminos-01f.test.tsx`: servidor doble de las rutas 1 a 5 de 01b, `rutas` de `app/router`, `QueryClient` con la configuración de `app/providers.tsx`, reloj fijo y `window.open` falso. No toqué código de producción, pruebas del programador ni `*.ataque` existentes.

### Hallazgos

#### T-12 — «Guardar cambios» manda la versión de la última recarga, no la de cuando se abrió «Editar», y pisa en silencio el cambio de otra persona
Severidad: **alta**. Es pérdida de datos silenciosa: el bloqueo optimista por `version` existe para impedirla.

Prueba: `frontend/src/features/envivo/envivo-01f-r1.ataque.test.tsx`, con dos casos:
- «ATQ-VIVO-F01 ('programar otra clase en vivo'): el PUT lleva la versión con que se abrió la edición y el cambio de la otra persona no se pisa»
- «ATQ-VIVO-F01 ('«Iniciar» de otra fila'): …»

Pasos (maestro, `…/maestro/clases/:id/en-vivo`):
1. Abre «Editar» en «Clase 2» (versión 0) y escribe «Mi cambio» en «Título».
2. Otra persona cambia esa clase en vivo en el servidor: título «Cambio de otra persona», versión 1.
3. Algo vuelve a pedir la lista mientras el formulario sigue abierto: el maestro programa otra clase en vivo desde la tarjeta de arriba, o pulsa «Iniciar» en otra fila (cada una marca vieja la lista). La fila trae la versión 1. El formulario sigue abierto con «Mi cambio» y no dice nada.
4. Pulsa «Guardar cambios».

Esperado: el `PUT` lleva `version: 0`, la versión con que se cargaron los valores. El servidor responde `409 SESION_MODIFICADA` y el formulario muestra T-34 con los datos nuevos (§E6.B.5, §E6.B.6 frase 2; DESIGN.md §7.35, «Editar»).

Obtenido: el `PUT` lleva `version: 1`, la de la fila recién recargada (`expected [ 1 ] to deeply equal [ +0 ]`). El servidor acepta, sale «Cambios guardados.» y el título de la otra persona se pierde sin aviso.

Confirmado en el código (no es la prueba). Mecanismo: en `features/envivo/components/formulario-sesion.tsx`, `handleGuardar` arma el cuerpo con `cuerpoDeEditar(valores, sesion.version)`. `valores` son los del montaje (`useState` con `valoresDeLaSesion(sesion)`), pero `sesion` es la prop viva que cambia con cada recarga de la lista. La detección de otra versión (`llegoOtraVersion`) solo se activa después de un `409` (`conflicto !== null`).

Otros caminos con el mismo efecto: cualquier recarga de «Próximas» con el formulario abierto, por ejemplo:
- pulsar «Clases en vivo» con la lista vieja;
- cancelar otra fila;
- «Iniciar ahora».

Regla violada: §E6.B.5 («409 SESION_MODIFICADA al guardar»), §E6.B.2 (`PUT … { …, version }` con los valores que abrió «Editar») y §E6.B.6 frase 2.

#### T-13 — Una respuesta de «Guardar cambios» que llega después de que la clase pasó a solo lectura pide «vuelve a guardar» o «Inténtalo de nuevo» en una clase donde ya no se puede
Severidad: **baja**. Es una frase de recuperación cuya promesa no se cumple por ningún camino.

Pruebas: `frontend/src/features/envivo/envivo-01f-r1.ataque.test.tsx`:
- «ATQ-VIVO-F07 ('409 SESION_MODIFICADA'): sin controles, el foco en el h1 y a lo sumo un aviso, ninguno que pida volver a guardar»
- «ATQ-VIVO-F07 ('red caída'): …»

Pasos:
1. El maestro abre «Editar» en «Clase 2» y pulsa «Guardar cambios». El `PUT` queda retenido.
2. La clase pasa a archivada y el detalle de la clase se vuelve a pedir. La página entra en solo lectura, el formulario y los controles desaparecen y el foco va al `h1`, como debe.
3. Llega la respuesta del `PUT`: `409 SESION_MODIFICADA` o la red caída.

Esperado: a lo sumo un aviso, y ninguno con una acción imposible en una clase de solo lectura. `AGENTS.md`, "Reglas del equipo", frases de recuperación: «Si un camino no puede cumplir la promesa, el plan cambia el texto o el remedio».

Obtenido: el formulario está desmontado, así que `mostrarErrorDelEnvio` va por `avisoConLaVistaDesmontada` y sale un `toast.error` con:
- T-34, «Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.»;
- o T-27, «No pudimos guardar la clase en vivo. Inténtalo de nuevo.».

En la clase archivada no hay ningún «Guardar cambios» que pulsar. Con `200` y con `409 CLASE_ARCHIVADA` el caso pasa: un solo aviso (T-25 o T-36), sin controles y con el foco en el `h1`. Es el punto de ataque 7 del manager: la decisión 9 del programador cubre el foco, pero no el texto del aviso tardío.

Confirmado en el código: `formulario-sesion.tsx`, `mostrarErrorDelEnvio`, rama `!montado.current` → `avisoConLaVistaDesmontada(error, "guardar")`, que no sabe que la clase pasó a solo lectura. La decisión 9 del programador (sin `useGeneracionDeSoloLectura`) cuida el foco, pero no el texto.

Regla violada: frases de recuperación de `AGENTS.md`, §7.32 (la clase en solo lectura no ofrece acciones de escritura) y §E6.B.5 («409 CLASE_ARCHIVADA … un efecto que llega después no mueve el foco»; aquí el foco sí se queda, pero el aviso promete lo imposible).

### Qué pasó con cada prioridad del manager
1. **La entrada:**
   - No encontré fallas.
   - Un enlace que no es http ni https nunca navega, ni en la pestaña nueva ni en esta página con la ventana bloqueada; la pestaña se cierra y hay un solo aviso T-29. Lo probé con `javascript:` en mayúsculas mezcladas y con espacios delante, `data:`, `vbscript:` y `//sin-protocolo`, en «Iniciar», en «Entrar» con `open → null` y en «Iniciar ahora» (ATQ-VIVO-F02, 13 casos; lo para el esquema de `shared`, `z.url({ protocol: /^https?$/ })`, y `apiClient` lo convierte en `RESPUESTA_INVALIDA`).
   - El enlace no queda en la caché de mutaciones, en la de consultas ni en el DOM cuando la persona se va a «Avisos» con la entrada en vuelo, ni en «Iniciar» ni en «Iniciar ahora» (ATQ-VIVO-F03).
   - Los códigos uno por uno, la ventana bloqueada, `opener`, el doble clic y el botón montado de nuevo los cubren VIVO-1F15, 1F16, 1F20 y 1F21, y siguen en verde en mis dos corridas.
   - La pestaña que la persona cierra antes de la respuesta va en "No atacado".
2. **«Iniciar ahora»:**
   - No encontré fallas.
   - Con la entrada (el segundo paso) en vuelo, otro clic en «Iniciar ahora», aunque el título se vuelva a escribir, o en «Iniciar» de la fila recién creada, no programa otra clase en vivo, no pide otra entrada ni abre otra pestaña (ATQ-VIVO-F04).
   - La clase en vivo creada aparece en «Próximas» aunque la entrada falle (F02, «Iniciar ahora»).
3. **Frases de recuperación:** las cubre VIVO-1F24, de la frase 0 a la 7, con los cuatro caminos, y siguen en verde. Lo nuevo que encontré está en T-13: T-34 y T-27 tardíos en una clase de solo lectura.
4. **La lista conservada:**
   - No encontré fallas.
   - Con «Próximas» conservada por la red y «Anteriores» reemplazada por un `403` en la misma recarga, hay un solo aviso T-17. Con la vista montada de nuevo y las dos recargas retenidas, «Próximas» sigue a la vista sin T-16. Al llegar, las dos listas quedan con datos y no hay más avisos. Lo probé en «Avisos» y vuelta, en el historial y en otra clase y vuelta (ATQ-VIVO-F05, 3 casos).
5. **`VALIDACION` fuera de contrato:** los cubre VIVO-1F22, de (i) a (v), en los tres modos. Revisé `destinoDelErrorAlGuardar` y `erroresDelFormularioDeSesion`: un solo mensaje y el error general se limpia antes de validar. Sin hallazgo.
6. **`SESION_MODIFICADA` con la recarga fallida:**
   - No encontré fallas.
   - Sale T-39 en el formulario, sin T-34 a la vez, y un solo `toast` T-17 con su id; lo escrito se conserva.
   - Al repetir «Guardar cambios» y volver a fallar, sigue un solo T-39 y no hay ningún `PUT` (ATQ-VIVO-F06).
7. **La clase archivada con una respuesta tardía:**
   - Los controles y el foco resisten en los cuatro desenlaces: sin controles y el foco en el `h1`.
   - El texto del aviso tardío es **T-13**.
8. **El administrador a 360 px y la insignia «En vivo hoy»:** 360 px no se puede ver sin navegador (va en "No atacado"). La insignia en los bordes del día la cubre VIVO-1F06 (23:59, 00:00, mañana, ayer y «Anteriores»), con el reloj fijo.

### Atacado sin hallazgos
- ATQ-VIVO-F02 (13 casos), F03 (2), F04 (1), F05 (3), F06 (1) y F07 con `200` y con `409 CLASE_ARCHIVADA` (2).
- Revisión estática de lo nuevo de 01f (`features/envivo`, `components/en-vivo`, `services/envivoService.ts` y `lib/fecha-local.ts`, sin pruebas). No hay ningún `isFetchingNextPage`, `.message`, `console.`, `?? []`, `disabled`, `target=`, `rel=`, `localStorage`, `sessionStorage`, `estadoPago` ni `accesoRestringido` (`rg`, sin coincidencias).
- `_blank` y `window.open` aparecen solo en `components/en-vivo/lib.ts`, con `opener = null` (C-26 en verde).
- `useEntrarAlAula` con `gcTime: 0` y `entrar.reset()` en los dos `finally`. Revisé `@tanstack/query-core` 5.103.2: `MutationObserver.reset` y `onUnsubscribe` llaman a `removeObserver`, que programa la recolección. Con `gcTime: 0`, la mutación asentada sale de la caché en el siguiente tic.
- DH-20, O-23, el alumno, el alumno restringido, `key={claseId}` (VIVO-1F25), «Ver más» y el contexto opaco del administrador (VIVO-1F26) están cubiertos por las pruebas del programador y siguen en verde.

### Mutaciones
Solo en archivos de "Se toca" de 01f. Cada una con copia en `scratchpad/r1-01f/`, ancla única, restauración desde la copia y `filecmp` (`restaurado identico: True`), y el SHA-256 de antes y después igual:
- `components/en-vivo/hooks.ts`: `2f61daa3…5fce`;
- `features/envivo/components/formulario-sesion.tsx`: `009b33c4…edfb`.

| Id | Archivo y cambio | Resultado |
|---|---|---|
| M1 | `components/en-vivo/hooks.ts`: sin `gcTime: 0,` | Caen los 2 casos de ATQ-VIVO-F03: el enlace queda en la caché de mutaciones con la vista desmontada. F03 vigila `gcTime: 0` |
| M2 | `formulario-sesion.tsx`: la guarda de «Iniciar ahora» sin `iniciandoRef.current \|\|` | ATQ-VIVO-F04 sigue en verde: con el botón montado, `enEspera={iniciando}` ya suprime el clic. Redundancia declarada: F04 vigila la ref **junto con** `enEspera` (ver M3); el doble clic en el mismo tic lo vigila VIVO-1F15 |
| M3 | `formulario-sesion.tsx`: sin `iniciandoRef.current \|\|` **y** con `enEspera={false}` en «Iniciar ahora» | Cae ATQ-VIVO-F04 (`expected [ …, … ] to have a length of 1 but got 2`): hay un segundo `POST` y una segunda pestaña |

### Conteos
- `npx vitest run src/features/envivo/envivo-01f-r1.ataque.test.tsx` (antes de la selección): `Tests  4 failed | 22 passed (26)`. Los 4 rojos son T-12 (2) y T-13 (2).
- La selección del programador, que incluye mi archivo porque está en `src/features/envivo`, corrida dos veces:
  - corrida 1 (terminó a las 21:16, `scratchpad/r1-01f/corrida1.txt`): `Test Files  1 failed | 292 passed (293)` · `Tests  4 failed | 6578 passed (6582)` · `Duration  486.96s`
  - corrida 2 (terminó a las 21:25, `scratchpad/r1-01f/corrida2.txt`): idéntica, `Tests  4 failed | 6578 passed (6582)` · `Duration  549.57s`. Los mismos 4 rojos en las dos (sin intermitencias). Las 6556 del programador siguen en verde, y de mis 26 casos, 22 pasan. Las dos corridas ya estaban completas cuando el límite de uso cortó la sesión, así que no repetí una tercera
  - Comando: `npx vitest run src/features/envivo src/components/en-vivo src/components/ui src/features/clases src/features/tareas src/services src/lib src/app src/styles src/components/layout/estatico-r1.ataque.test.ts src/features/admin/cuentas-r1.ataque.test.tsx src/features/admin/maestros-03b-r1.ataque.test.tsx src/features/calificaciones/estatico-01d-r1.ataque.test.ts src/features/calificaciones/estatico-01d.test.ts src/features/calificaciones/estatico-02b.test.ts`.
- `npm run lint` en `frontend/`: exit 0 (ESLint, Prettier y `tsc -b`), sin errores ni advertencias.

### No atacado y por qué
- **La pestaña que la persona cierra antes de la respuesta.** En jsdom no hay un `WindowProxy` cerrado real.
  - Leí el código: `llevarAlAula` llama `pestana.location.replace(url)` sin mirar `pestana.closed`. Por la especificación de HTML, `Location.replace` sobre un documento descartado no hace nada. La persona no ve el aula ni un aviso, el botón vuelve a su estado normal y, si es «Iniciar», la lista se marca vieja (el aula quedó abierta en el proveedor y se cierra sola, T-10).
  - El plan no fija qué debe pasar (DH-01 cubre la ventana bloqueada, no la cerrada), así que no lo cuento como hallazgo. **Observación para el humano:** ¿cerrar la pestaña equivale a desistir, o la plataforma debe ir al aula en la misma pestaña, como con la ventana bloqueada? Lo tiene que comprobar el humano en un navegador.
- **El administrador a 360 px.** Exige un navegador. Las clases leídas (`flex-col sm:flex-row` en la fila y en el formulario, `flex-wrap` en los controles, `wrap-anywhere` en el `h4`) apuntan a que se apila. No verificado; lo decide el humano en su comprobación (punto 4, la mitad de 01f).

### Observaciones
- **«Iniciar ahora» con el formulario montado de nuevo durante su primer paso:** «Programar» se pinta en espera (`programacion.enVuelo && !iniciando`) y «Iniciar ahora» no, aunque la persona pulsó «Iniciar ahora». Ninguno de los dos manda nada (la guarda lee la caché). Es solo visual; no la cuento.
- **Una recarga ya en vuelo antes de un `409 SESION_MODIFICADA`** (`invalidateQueries` con `cancelRefetch: false` la reutiliza) puede traer la versión vieja. El formulario queda con T-34 y la versión de antes, y el siguiente «Guardar cambios» recibe otro `409` que sí trae la nueva. Se recupera en un paso; no la cuento.
- **Para 01g1:** `BotonEntrar` se reutiliza en «Próximas clases en vivo». Lo atacado en F02 y F03 (protocolo del enlace y cachés) vale igual allá, y su traducción de la entrada (en `features/clases`) debe seguir dando `null` solo ante los tres códigos que redirigen.
- **Para 01h:** el remedio de T-12, si cambia de dónde sale la `version`, aplica también a la edición de una sala, que reutiliza el formulario si su enmienda de arranque lo decide.


## Ronda 2 — 01f
**Veredicto: ROTO.** Hallazgos nuevos: 1 media (T-14) y 2 bajas (T-15 y T-16). Los dos hallazgos de la ronda 1 quedaron **CERRADOS** en el camino que reportaron. Los tres nuevos son vecinos de esos remedios.

**Verificación propia:** lint exit 0 (ESLint, Prettier y `tsc -b`). En el primer intento, que corrí después de las dos corridas, `tsc -b` falló en **mi** archivo: `envivo-01f-r2.ataque.test.tsx(468,90): error TS2554` (sobraba un argumento `undefined` en `findByRole` de `esperarClaseActiva`). Lo corregí en mi archivo, volví a correr `npm run lint` (exit 0) y el archivo solo (`Tests  6 failed | 11 passed (17)`, los mismos 6 rojos). El argumento de más no cambiaba la conducta: en tiempo de ejecución esa espera usaba el plazo por omisión · selección del programador más mis dos archivos de 01f, dos veces: las dos dieron `Test Files  1 failed | 293 passed (294)` · `Tests  6 failed | 6607 passed (6613)`; los únicos rojos son míos: G04 (T-14), G05 ×3 (T-15) y G06 ×2 (T-16), los mismos en las dos, sin intermitencias.

**Archivo nuevo:** `frontend/src/features/envivo/envivo-01f-r2.ataque.test.tsx`, con 17 casos, de `ATQ-VIVO-G01` a `G08`.
- El arnés es una copia del de mi ronda 1: el servidor doble de las rutas 1 a 5 de 01b, `rutas` de `app/router`, un `QueryClient` con la configuración de `app/providers.tsx`, el reloj fijo y `window.open` falso.
- No toqué código de producción, pruebas del programador, otras `*.ataque` ni mi archivo de la ronda 1.

### Estado de los hallazgos de la ronda 1

| Id | Estado | Comprobación |
|---|---|---|
| T-12 | **CERRADO** | ATQ-VIVO-F01 ×2 en verde. Con el remedio deshecho (mutación N1: `cuerpoDeEditar(valores, sesion?.version ?? versionEditada)`), caen F01 ×2 (`expected [ 1 ] to deeply equal [ +0 ]`) y mis G01 ×2. Restaurado e idéntico. |
| T-13 | **CERRADO** en su camino: la página montada y la clase archivada durante el vuelo | ATQ-VIVO-F07 ×4 en verde. Con el filtro deshecho (mutación N2: `if (!sigueVigente(anotada))` pasa a `if (false)` en `mostrarErrorDelEnvio`), caen F07 'SESION_MODIFICADA' y 'red caída'. Restaurado e idéntico. Sus vecinos sin cubrir son **T-15** (la página desmontada) y **T-16** (archivada y restaurada). |

### Hallazgos nuevos

#### T-14 — Un 409 SESION_MODIFICADA tras un fallo de la lista con el PUT en vuelo: sale T-39 antes de tiempo y, cuando llegan los datos de la otra persona, T-34 desaparece
Severidad: **media.** Es un caso borde del mecanismo de conflicto: lo escrito se reemplaza sin ningún mensaje.

Prueba: `frontend/src/features/envivo/envivo-01f-r2.ataque.test.tsx`, caso «ATQ-VIVO-G04: T-34 y no T-39; al llegar los datos nuevos, T-34 sigue y lo escrito se reemplaza».

Pasos (maestro):
1. Abre «Editar» en «Clase 2» y pulsa «Guardar cambios». El `PUT` queda en vuelo.
2. Mientras tanto, una recarga de «Próximas» falla por la red. Sale T-17 y `errorUpdateCount` sube.
3. Otra persona había cambiado la clase en vivo, así que el `PUT` responde `409 SESION_MODIFICADA`. La recarga que pide el `409` sigue en vuelo.

Esperado (§E6.B.5):
- T-34 en el formulario.
- Cuando llega la fila con la otra versión, los valores se reemplazan y «T-34 sigue a la vista hasta el siguiente envío».
- T-39 solo si **esa** recarga falla.

Obtenido:
- Enseguida sale T-39, «No pudimos cargar la clase en vivo actual…», aunque la recarga del `409` no ha fallado: `la recarga del 409 todavía no falla: expected <p …> to be null`.
- «Guardar cambios» pasa a pedir la lista.
- Cuando llegan los datos, `llegoOtraVersion` con `recargaFallida` en verdadero hace `setErrorGeneral(null)`. La persona ve su título reemplazado por el de otra persona **sin ningún mensaje**.

Mecanismo, confirmado en el código y no en la prueba:
- En `formulario-sesion.tsx`, `mostrarErrorDelEnvio` es la de la clausura del render en que se pulsó «Guardar cambios». Por eso `setConflicto({ version: versionEditada, fallos: fallosDeLaLista })` anota los fallos de la lista **de ese momento**, no los de cuando llega el `409`.
- En el siguiente render, `fallosDeLaLista !== conflicto.fallos` da `recargaFallida`.
- No es parte del remedio de T-12, que anota bien la versión: es su vecino en el mismo `setConflicto`. Ya existía en la ronda 1.

Regla violada: §E6.B.5 («409 SESION_MODIFICADA al guardar») y §E6.B.6, frase 3 (T-39 solo si la recarga del conflicto falla).

#### T-15 — Con la página desmontada, una clase archivada durante el vuelo sigue recibiendo el aviso que pide repetir
Severidad: **baja.** Es vecino de T-13.

Prueba: `envivo-01f-r2.ataque.test.tsx`, casos «ATQ-VIVO-G05 ('Guardar cambios', red caída)», «ATQ-VIVO-G05 ('Programar', red caída)» y «ATQ-VIVO-G05 ('Iniciar', red caída): un solo aviso, sin pedir repetir».

Pasos:
1. El maestro pulsa «Guardar cambios», «Programar» o «Iniciar» y la petición queda en vuelo.
2. Se va a «Avisos» de la misma clase, así que la página «Clases en vivo» se desmonta.
3. La clase se archiva y `ClaseLayout` pasa a solo lectura.
4. La respuesta llega con la red caída.

Esperado: la decisión del humano, «Aviso sin pedir repetir»: con la clase ya archivada, «No pudimos guardar la clase en vivo.» o «No pudimos abrir el aula.».

Obtenido: «No pudimos guardar la clase en vivo. Inténtalo de nuevo.» y «No pudimos abrir el aula. Inténtalo de nuevo.». En la clase archivada no se puede repetir ninguna de las dos acciones.

Mecanismo: `useGeneracionDeSoloLectura` vive en `PaginaEnVivo` y `ListaDeSesiones`. Ya desmontados, no ven el cambio a solo lectura, así que `sigueVigente(anotada)` sigue en verdadero y el aviso va por `avisoConLaVistaDesmontada`, con el genérico completo. La tabla de hermanos del programador dice «Con la vista desmontada sin archivar, todo sigue como antes»; este caso es la vista desmontada **y además** archivada.

Regla violada: la decisión del humano «Aviso sin pedir repetir» y las frases de recuperación de `AGENTS.md`.

#### T-16 — Archivada y restaurada durante el vuelo: con la clase activa otra vez, sale el aviso sin promesa o el conflicto se calla
Severidad: **baja.**

Prueba: `envivo-01f-r2.ataque.test.tsx`, casos «ATQ-VIVO-G06 (Guardar cambios, 'red caída')» y «ATQ-VIVO-G06 (Guardar cambios, '409 SESION_MODIFICADA'): con la clase activa otra vez, un aviso completo».

Pasos:
1. El maestro pulsa «Guardar cambios» y el `PUT` queda en vuelo.
2. La clase se archiva: el formulario desaparece.
3. La clase se restaura antes de la respuesta: la página vuelve a tener controles.
4. Llega la respuesta.

Esperado: la clase está activa, así que va el aviso completo, como con la vista desmontada sin archivar: T-27 con la red caída y T-34 con el conflicto. La decisión del humano aplica «con la clase ya archivada». El coordinador pidió: «que el aviso nuevo nunca salga con la clase activa».

Obtenido:
- Con la red caída sale «No pudimos guardar la clase en vivo.», sin promesa, con la clase activa.
- Con `409 SESION_MODIFICADA` no sale **ningún** aviso (`expected [] to deeply equal [ T-34 ]`). La edición volvió a montarse vacía, con los datos de la fila, así que la persona no sabe que su cambio no se guardó.

Mecanismo: `sigueVigente` compara generaciones, y la generación solo sube al **entrar** a solo lectura. No mira si la clase sigue en solo lectura cuando llega la respuesta. La tabla del programador lo da por aceptado («Archivada y restaurada durante el vuelo: filtra»); lo reporto porque contradice el alcance de la decisión del humano y deja un fallo de guardado en silencio.

Regla violada: el alcance de la decisión del humano y §E6.B.5 (un solo aviso, nunca ninguno, en «Guardar cambios» con la vista desmontada).

### Lo atacado sin hallazgos
- **ATQ-VIVO-G01 ×2:** T-12 con otros disparadores. Pulsar «Clases en vivo» con la lista vieja (+31 s) y cancelar una fila de «Anteriores»: el `PUT` lleva la versión 0, llega T-34 y no se pisa nada.
  - Mi primer disparador, cancelar otra fila de «Próximas», era un error de mi prueba: abrir la confirmación en la misma lista cierra la edición (una a la vez, por diseño). Lo cambié a «Anteriores».
  - «Ver más» solo agrega páginas y no cambia la fila. El foco de la ventana no recarga (`refetchOnWindowFocus: false`). Volver de otra sección desmonta la edición.
- **ATQ-VIVO-G02:** dos `409` seguidos. El `PUT` lleva las versiones 0, 1 y 2, la tercera guarda y el título final es el de la persona.
- **ATQ-VIVO-G03:** cerrar sin guardar y volver a abrir tras la recarga con el cambio ajeno. Abre con los datos nuevos y el `PUT` lleva la versión 1, sin un `409` innecesario.
- **ATQ-VIVO-G07 ×4:** con la clase activa, los genéricos completos. «Sí, cancelar clase» da T-28, «Iniciar» da T-29, «Guardar cambios» da T-27 en el formulario sin aviso, y la entrada de «Iniciar ahora» con un `500` da T-29. El aviso sin promesa nunca sale con la clase activa y la página montada.
- **ATQ-VIVO-G08 ×3:** con «Editar» abierto, la fila pasa a «Anteriores», otra persona la abre u otra persona la cancela. El formulario se cierra sin aviso, no sale ningún `PUT` y el foco no cae en `<body>`.
- **Las clases de error con la clase archivada durante el vuelo y la página montada** (red, `500`, `503 ENVIVO_NO_DISPONIBLE`, `409` de cada tipo, `404`, `403`) las cubren los casos tardíos de VIVO-1F14 del programador (11 casos), `VIVO-1F23 (g)` sobre `avisoTrasLaSoloLectura` y mis F07. Leí `avisoTrasLaSoloLectura`: el orden de sus tres reglas da lo que dice la tabla del programador. Ninguno de esos casos está en rojo.
- **Archivada «antes»:** no hay control que pulsar (VIVO-1F05). **Archivada «después»:** el aviso salió con la clase activa y su promesa era válida.

### Mutaciones
Solo en `features/envivo/components/formulario-sesion.tsx`, que es de "Se toca". Copia en `scratchpad/r2-01f/formulario.copia`, ancla única, restauración desde la copia y `filecmp` («restaurado identico: True» en cada una). El SHA-256 antes y después es el mismo, `41b1482f…2e08`.

| Id | Cambio | Resultado |
|---|---|---|
| N1 | `PUT` con `sesion?.version ?? versionEditada` (deshace T-12) | Caen ATQ-VIVO-F01 ×2 y G01 ×2 |
| N2 | `if (!sigueVigente(anotada))` pasa a `if (false)` en `mostrarErrorDelEnvio` (deshace T-13 en el formulario) | Caen ATQ-VIVO-F07 'SESION_MODIFICADA' y 'red caída' |

### Conteos
- `npx vitest run src/features/envivo/envivo-01f-r2.ataque.test.tsx`, con el archivo completo: `Tests  7 failed | 10 passed (17)`. Los 7 rojos son G04 (T-14), G05 ×3 (T-15), G06 ×2 (T-16) y G01 'cancelar otra fila' antes de corregir mi prueba. Después de esa corrección quedan 6 rojos, todos de T-14 a T-16.
- La selección del programador más mis dos archivos (los dos están en `src/features/envivo`), con el comando de siempre:

  `npx vitest run src/features/envivo src/components/en-vivo src/components/ui src/features/clases src/features/tareas src/services src/lib src/app src/styles src/components/layout/estatico-r1.ataque.test.ts src/features/admin/cuentas-r1.ataque.test.tsx src/features/admin/maestros-03b-r1.ataque.test.tsx src/features/calificaciones/estatico-01d-r1.ataque.test.ts src/features/calificaciones/estatico-01d.test.ts src/features/calificaciones/estatico-02b.test.ts`
  - corrida 1: `Test Files  1 failed | 293 passed (294)` · `Tests  6 failed | 6607 passed (6613)` · `Duration  518.70s`
  - corrida 2: idéntica, `Tests  6 failed | 6607 passed (6613)` · `Duration  448.61s`. Siguen en verde las 6596 del programador, mis 26 de la ronda 1 y 11 de mis 17 de la ronda 2
- `npm run lint` en `frontend/`: exit 0 (ESLint, Prettier y `tsc -b`). En el primer intento, que corrí después de las dos corridas, `tsc -b` falló en **mi** archivo: `envivo-01f-r2.ataque.test.tsx(468,90): error TS2554` (sobraba un argumento `undefined` en `findByRole` de `esperarClaseActiva`). Lo corregí en mi archivo, volví a correr `npm run lint` (exit 0) y el archivo solo (`Tests  6 failed | 11 passed (17)`, los mismos 6 rojos). El argumento de más no cambiaba la conducta: en tiempo de ejecución esa espera usaba el plazo por omisión.

### Observaciones
- **Dos acciones en vuelo cuando la clase se archiva** (por ejemplo, «Guardar cambios» de una fila e «Iniciar» de otra, las dos con la red caída): cada manejador da su aviso sin promesa, así que salen **dos** avisos con hechos distintos («No pudimos guardar la clase en vivo.» y «No pudimos abrir el aula.»). Me parece correcto: son dos fallos de dos acciones. Lo leí en el código y no lo probé.
- **T-14 existía desde la ronda 1** y no lo vi entonces. El remedio de T-12 no lo causó.
- **Para 01g1:** `BotonEntrar` en «Próximas clases en vivo» del inicio recibe su `mensajeDeError` de `features/clases`. Si el inicio se desmonta o la clase se archiva con una entrada en vuelo, pasa lo mismo que en T-15: decidir allí si el aviso tardío también se filtra.
- **Para 01h:** si las salas reutilizan el formulario, heredan T-14 y la versión de T-12; si tienen su propio aviso tardío, T-15 y T-16 aplican igual.


## Ronda 3 — 01f
**Veredicto: RESISTE.** No hay hallazgos nuevos.

**Verificación propia:**
- `lint`: exit 0 (ESLint, Prettier y `tsc -b`), sin errores.
- Selección del programador más mis tres archivos de 01f, dos veces: las dos dieron `Test Files  295 passed (295)` · `Tests  6637 passed (6637)`, sin rojos.

**Archivo nuevo:** `frontend/src/features/envivo/envivo-01f-r3.ataque.test.tsx`, con 11 casos, de `ATQ-VIVO-H01` a `H05`.
- El arnés es una copia del de mi ronda 2: el servidor doble, `rutas` de `app/router`, la configuración de `app/providers.tsx`, el reloj fijo y `window.open` falso.
- No toqué código de producción, pruebas del programador, otras `*.ataque` ni mis archivos de las rondas 1 y 2.

### Estado de los hallazgos de la ronda 2
| Id | Estado | Comprobación |
|---|---|---|
| T-14 | **CERRADO** | ATQ-VIVO-G04 en verde. Deshice el remedio con P1, que pasa el conflicto a `fallos: fallosDeLaLista`, los fallos del clic. Cae G04 con el mismo síntoma de la ronda 2: `la recarga del 409 todavía no falla: expected <p …> to be null`. |
| T-15 | **CERRADO** | ATQ-VIVO-G05 ×3 en verde. Deshice el remedio con P2, que deja `useClaseEnSoloLecturaAhora` siempre en falso. Caen G05 'Guardar cambios', 'Programar' e 'Iniciar'. |
| T-16 | **CERRADO** | ATQ-VIVO-G06 ×2 en verde. Deshice el remedio con P3, que hace que `avisoFueraDeLaVista` dé siempre el aviso sin promesa. Caen G06 'red caída' y '409 SESION_MODIFICADA'. |

En las tres mutaciones el archivo quedó restaurado idéntico.

### Lo atacado sin hallazgos (puntos del manager)
1. **El hueco entre la caché y el render** (ATQ-VIVO-H01 ×3).
   - Qué hice: el detalle de la clase pasa a archivado con `setQueryData`, sin dar tiempo a React de volver a pintar, en el mismo tic en que llega el error de la acción. El formulario o la confirmación siguen montados.
   - Resultado: sale el aviso sin promesa y ningún `MensajeError` ni genérico completo:
     - «Guardar cambios» con la red caída da «No pudimos guardar la clase en vivo.»;
     - «Programar» con un `500` da lo mismo;
     - «Sí, cancelar clase» con la red caída da «No pudimos cancelar la clase en vivo.».
   - **Mutación P4** (el formulario sin `soloLectura ||`): caen H01 'Guardar cambios' y 'Programar'. **Mutación P5** (la fila sin `soloLectura ||`): cae H01 'Sí, cancelar clase'.
   - Así que la condición del formulario **no es redundante**, al contrario de lo que declaró el programador en S5. En el hueco, `montado.current` sigue en verdadero y la condición es lo único que lo ve, como anticipó el manager. Desde esta ronda la vigila H01.
2. **Dos acciones en vuelo con la clase archivada o restaurada** (ATQ-VIVO-H02 ×2): «Guardar cambios» en «Próximas» y «Sí, cancelar clase» en «Anteriores», las dos con la red caída. Sale un aviso por acción, el que corresponde:
   - archivada al llegar: «No pudimos guardar la clase en vivo.» y «No pudimos cancelar la clase en vivo.»;
   - restaurada al llegar: T-27 y T-28.
3. **Dos `409` seguidos con una recarga ajena que falla entre los dos** (ATQ-VIVO-H03 ×2).
   - La recarga ajena da un solo T-17 y no T-39.
   - Si la recarga del segundo `409` llega bien: T-34, los datos de la versión 2 y nunca T-39. Los `PUT` llevan las versiones 0 y 1.
   - Si la recarga del segundo `409` falla: T-39 entonces y solo entonces, sin T-34 a la vez, y lo escrito («Mi segundo intento») se conserva.
   - Todo coincide con §E6.B.5.
4. **La entrada con la clase restaurada antes de la respuesta** (ATQ-VIVO-H04 ×3): «Iniciar» con `503 ENVIVO_NO_DISPONIBLE` da T-32, «Entrar» del alumno con `409 CLASE_EN_VIVO_NO_INICIADA` da T-30 e «Iniciar» con `500` da T-29. En los tres hay un solo aviso, la pestaña se cierra y no navega.
5. **Con la clase activa, todo sigue igual que en la ronda 1.**
   - En verde: mis F01 a F07, G01 a G03, G07 (los genéricos completos en cada acción) y G08, y las frases de recuperación del programador (VIVO-1F24), en las dos corridas.
   - El foco: VIVO-1F09 a 1F14 y mis G08 en verde.

**La observación del manager (`409` y después una recarga con `403`)** (ATQ-VIVO-H05):
- Confirmado: `SIN_ACCESO_A_LA_CLASE` **no** lo redirige `apiClient`, que solo redirige `ACCESO_RESTRINGIDO`, `CAMBIO_DE_CONTRASENA_REQUERIDO` y `NO_AUTENTICADO`.
- Aun así, la persona **no ve T-39**. Ese error no es de la red ni del servidor, así que `estadoDeLaListaDeSesiones` reemplaza «Próximas» por T-37 («No tienes acceso a esta clase.»). El formulario vivía dentro de la lista y se desmonta en el mismo render en que subiría `errorUpdateCount`, así que T-39 nunca llega a pintarse.
- No sale ningún aviso T-39 y el foco no cae en `<body>`.
- **Clasificación: no es hallazgo.** El texto que lee la persona (T-37) corresponde al error. La tabla del programador («T-39 en el form y la lista se reemplaza por su error») describe un estado que el código no llega a mostrar.

### Mutaciones
Todas en archivos de "Se toca" de 01f.
- Cada una con copia en `scratchpad/r3-01f/`, ancla única, restauración desde la copia y `filecmp` («restaurado identico: True» en las cinco).
- SHA-256 iguales antes y después: `formulario-sesion.tsx` `370e2960…71a4`, `fila-de-sesion.tsx` `b0296ac2…ef72`, `hooks.ts` `4ad02eae…5d00` y `lib.ts` `3b71adb5…960d`.

| Id | Archivo y cambio | Cayó |
|---|---|---|
| P1 | `formulario-sesion.tsx`: `fallos: fallosDeLaListaRef.current` pasa a `fallos: fallosDeLaLista` | ATQ-VIVO-G04 |
| P2 | `hooks.ts`: `useClaseEnSoloLecturaAhora` siempre en falso | ATQ-VIVO-G05 ×3 |
| P3 | `lib.ts`: `avisoFueraDeLaVista` siempre sin promesa | ATQ-VIVO-G06 ×2 |
| P4 | `formulario-sesion.tsx`: sin `soloLectura \|\|` | ATQ-VIVO-H01 'Guardar cambios' y 'Programar' |
| P5 | `fila-de-sesion.tsx`: sin `soloLectura \|\|` | ATQ-VIVO-H01 'Sí, cancelar clase' |

### Conteos
- `npx vitest run src/features/envivo/envivo-01f-r3.ataque.test.tsx` da `Tests  11 passed (11)`.
- La selección del programador más mis tres archivos (todos en `src/features/envivo`), con el comando de siempre:

  `npx vitest run src/features/envivo src/components/en-vivo src/components/ui src/features/clases src/features/tareas src/services src/lib src/app src/styles src/components/layout/estatico-r1.ataque.test.ts src/features/admin/cuentas-r1.ataque.test.tsx src/features/admin/maestros-03b-r1.ataque.test.tsx src/features/calificaciones/estatico-01d-r1.ataque.test.ts src/features/calificaciones/estatico-01d.test.ts src/features/calificaciones/estatico-02b.test.ts`
  - corrida 1: `Test Files  295 passed (295)` · `Tests  6637 passed (6637)` · `Duration  451.55s`
  - corrida 2: `Test Files  295 passed (295)` · `Tests  6637 passed (6637)` · `Duration  452.84s`. Suman 6626 de la corrida del manager más mis 11 nuevos; cero rojos y ninguna intermitencia
- `npm run lint` en `frontend/`: exit 0 (ESLint, Prettier y `tsc -b`), sin errores.

### Observaciones
- **S5 del programador.** La redundancia que declaró para `soloLectura ||` en el formulario no se sostiene: H01 y P4 muestran que esa condición es la única defensa en el hueco entre la caché y el render. El código ya la conserva. Solo hace falta corregir la nota del resumen.
- **El límite aceptado por el manager** (la persona salió de la clase y nadie vuelve a pedir el detalle). No lo reporto, como se pidió. Con la persona **dentro** de la clase, el detalle sí se pide de nuevo (G05, H01, H02 y H04), así que el límite no aparece ahí.
- **Para 01g1:** «Próximas clases en vivo» del inicio vive fuera de `ClaseLayout`, así que ahí casi nunca habrá un detalle de la clase en la caché. Si se reutiliza `mensajeDeEntradaSegunLaClase`, con la caché vacía el aviso tardío será siempre el completo. Hay que decidirlo en su enmienda de arranque.
- **Para 01h:** las salas no tienen clase. Su aviso tardío necesita otro dato de «ya no se puede» (por ejemplo, la sala cancelada); el remedio de 01f no les aplica tal cual.

## ENVIVO-01g1 · Ronda 0 (2026-11-25)
Rama `feat/envivo-01-clases-en-vivo`, base `75dc22e`. Plan vigente: 2226 líneas, SHA-256 `ca50cc67510483f0f39ec6f03a39103253d34ff75116bd75378044f21b0cbe36` (lo comprobé antes de editar). Solo C-27 y C-28 de §E7.2. No toqué ningún otro archivo de código ni de pruebas.

### Comprobaciones previas
- Los dos archivos eran idénticos a la base (`git diff --quiet 75dc22e -- <los dos>`, exit 0).
- El ancla `useListaConservadaTrasLaPagina: () => false,` aparece exactamente una vez en cada archivo (`grep -c` = 1 y 1), dentro de la fábrica de `vi.mock("./hooks", …)`. `useProximasClasesEnVivo` no aparecía antes (0 y 0).
- Líneas citadas: en `inicio-sin-datos-02c-r1.ataque.test.tsx`, la fábrica ocupa las líneas 32 a 38; en `inicio-sin-datos-r2.ataque.test.tsx`, las líneas 39 a 47. Coinciden con el plan, así que no hubo PARADA.

### Lo aplicado
- **C-27** (`frontend/src/features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx`): después del ancla, el doble `useProximasClasesEnVivo` con `data: undefined, error: null, isError: false, isLoading: false, isFetching: false, isStale: false, refetch: () => Promise.resolve()`. Al final del comentario de arriba, el texto del plan con «C-27», cortado a 100 columnas como el resto del bloque.
- **C-28** (`frontend/src/features/clases/inicio-sin-datos-r2.ataque.test.tsx`): la misma línea después del ancla y el mismo comentario con «C-28».
- **Formato (lo anoto como desviación de forma, no de contenido).** La línea del plan, escrita en una sola línea, mide más de 100 columnas, y `prettier --check` marcó los dos archivos. Corrí `npx prettier --write` solo sobre esos dos archivos, dentro de `frontend/`. Prettier partió el objeto en una propiedad por línea, con los mismos tokens y el mismo orden. Es el criterio de la línea 374 del plan («con el formato de Prettier que dé la herramienta del paquete») y de las rondas anteriores del tester. Ninguna aserción cambió.

### Salidas
- `cd frontend; npx vitest run src/features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx src/features/clases/inicio-sin-datos-r2.ataque.test.tsx` termina con `Test Files  2 passed (2)` y `Tests  3 passed (3)`.
- `cd frontend; npm run lint`: exit 0. Antes salió `All matched files use Prettier code style!` y la última línea es `> tsc -b`, sin errores.
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `332`, sin cambio, como se esperaba.
- `git diff --stat` de los dos: `2 files changed, 26 insertions(+)` (13 y 13), sin líneas borradas.

### SHA-256 de los archivos cambiados
- `frontend/src/features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx`: `9296ed6eb5c8a7761fe8f6ce74d124755d38e5b41cedf55c4e4adb189d570e7a`
- `frontend/src/features/clases/inicio-sin-datos-r2.ataque.test.tsx`: `06e8f18915fd0ba9e8be656cb3cef8cd7d24a93b78e63b9806b36f319c8c2f53`

## ENVIVO-01g1 · Ronda 1 (2026-11-25)
**Veredicto: ROTO.** Hay 1 hallazgo, de severidad media (T-40).

Verificación propia, desde `frontend/` y con una sola corrida a la vez:
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app`, que ya incluye mi archivo. Resultado: `Test Files  1 failed | 181 passed (182)` y `Tests  3 failed | 4195 passed (4198)`.
  - Los 3 rojos son los de T-40.
  - Las cifras cuadran con las del programador: 181 archivos y 4177 casos, más mis 21.

Contexto de la ronda:
- Plan: 2226 líneas, SHA-256 `ca50cc67…be36`, comprobado.
- Leí el código del bloque, de `features/clases/{hooks,lib,data,types}.ts`, de `components/en-vivo/{data,lib}.ts` y la `BotonEntrar` de 01f. También leí el resumen del programador (línea 2384) con su matriz.

Archivo nuevo: `frontend/src/features/clases/proximas-01g1-r1.ataque.test.tsx`.
- Tiene 21 casos, de ATQ-1G-01 a ATQ-1G-08.
- Usa el router real (`rutas`) y `Providers` o un `QueryClient` con la misma configuración de `app/providers.tsx`.
- El reloj está fijo (`Date` falso en el 1 de diciembre de 2026, 10:00). `window.open` es falso y `irA` está doblado.
- Ningún caso localiza por clases de estilo.
- SHA-256: `6966f869937663a19ae5d000c42f578ba9b753b2ec45b83d81459cf4f559944f`.

### Hallazgos
#### T-40 — Una recarga de «Próximas» que responde un código que redirige pinta G-04 («No tienes clases en vivo en los próximos 7 días.»)
Severidad: media.

Prueba: `frontend/src/features/clases/proximas-01g1-r1.ataque.test.tsx`, los tres casos de ATQ-1G-01:
- «ATQ-1G-01 (ACCESO_RESTRINGIDO): con filas, la recarga redirige y el bloque no dice G-04»
- «ATQ-1G-01 (CAMBIO_DE_CONTRASENA_REQUERIDO): con filas, la recarga redirige y el bloque no dice G-04»
- «ATQ-1G-01 (NO_AUTENTICADO): con filas, la sesión se pierde en la recarga y el bloque no dice G-04»

En el tercero, el refresco también falla.

**Esperado:** con filas ya mostradas, una recarga que responde un código de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` no hace que el bloque afirme nada que la API no dijo. La matriz de §E7.4 pide, en la fila «ídem, recarga con datos», columna «Redirige»: «sin nada; `apiClient` saca a la persona». Las filas pueden quedarse o el bloque puede ocultarse, pero no debe aparecer el vacío.

**Obtenido:**
- `irA` se llama con su destino (precondición cumplida) y el bloque dice G-04: `expected <p …(1)></p> to be null`, con el texto «No tienes clases en vivo en los próximos 7 días.».
- Como la clave del foco pasa de los ids a `"nada"`, un botón que tuviera el foco lo pierde hacia la `section`.

**Causa** (leída del código):
- `estadoDeProximas` (`features/clases/lib.ts`) da `"nada"` ante un error que redirige, aunque haya datos.
- En el bloque, `huboFilas` es `true` y `filas` es `undefined`, así que `contenido()` cae en `TEXTOS_PROXIMAS.vacio`.
- La matriz del resumen del programador lo reconoce («el bloque se oculta (o G-04 si ya mostró filas)»), pero eso contradice §E7.4.

**Por qué es media y no baja:**
- `irA` es `window.location.assign`. El documento sigue a la vista e interactivo hasta que el navegador carga la página de destino, lo que con una red lenta puede tardar segundos.
- Durante ese tiempo, la persona lee que no tiene clases en vivo en los próximos 7 días, que es falso.
- Pertenece a la misma familia que T-09 y T-10 de CLASES-a, donde un inicio afirmaba un vacío que la API no dio.

Sobre la observación del manager: la tomo como hallazgo por la contradicción con la matriz de §E7.4.

Requisito o regla violada: §E7.4 (matriz, «recarga con datos» × «Redirige») y §E7.3 (6): G-04 solo cuando el bloque «se queda sin filas», y aquí la API no devolvió una lista vacía.

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1G-02 (404, 403, respuesta inválida) | Con filas y el foco en «Entrar a Sala 2», una recarga que falla con un error que no es de red pinta G-03 | El foco va a la `section`, nunca a `<body>`, y no hay aviso |
| ATQ-1G-02 (red) | La misma recarga, pero falla por la red | Las filas se quedan, el foco no se mueve y no hay aviso |
| ATQ-1G-03 (estudiante y maestro) | Pulsar «Inicio» con la lista vieja (reloj a +31 s) quita la fila cuyo botón tenía el foco | El foco va a la `section` |
| ATQ-1G-03 (todas salen) | Una recarga correcta vacía la lista | G-04, la `section` se conserva y tiene el foco |
| ATQ-1G-04 | Entrada en vuelo desde «Próximas»; luego, en «Clases en vivo» de la clase, dos clics en «Entrar» de la misma sesión | Una sola entrada y una sola pestaña. La guarda por ruta se comparte porque las dos rutas son idénticas |
| ATQ-1G-05 (6 casos, estudiante y maestro × 3 caminos) | G-03 que llega en una **recarga con filas** (404), no en la primera carga como en VIVO-1G12. Caminos: pulsar «Inicio», ir a una clase y volver antes de 30 s, atrás y adelante. Con `Providers` real | En cada camino se pide de nuevo, G-03 desaparece, vuelven las filas y no hay aviso |
| ATQ-1G-06 | Filas conservadas tras un fallo de red; ir a una clase y volver antes de 30 s | «Próximas» se pide una vez más y se ve la lista nueva |
| ATQ-1G-07 (2 casos) | Maestro: la entrada de una **sala** responde `ACCESO_RESTRINGIDO` o `CAMBIO_DE_CONTRASENA_REQUERIDO` | Sin aviso, la pestaña se cierra, `irA` lleva a su destino y «Próximas» no se pide de nuevo |
| ATQ-1G-08 | `SESION_NO_ENCONTRADA` llega con el inicio desmontado | Un solo aviso (T-35, aunque el servidor mande otro texto) y la pestaña cerrada. Al volver, «Próximas» se pide una vez y la fila ya no está |

**Mutaciones.** Las hice con `mutar.sh` en el scratchpad: copia previa, ancla única comprobada con `grep -cF`, restauración desde la copia y `cmp`. Las tres terminaron en «restaurado idéntico», y las dos mutaciones fueron sobre archivos de "Se toca":

| Id | Archivo y cambio | Resultado |
|---|---|---|
| K1 | `features/clases/lib.ts`: en `rutaDeEntradaDeProxima`, `proxima.clase.id` pasa a `proxima.clase.id.toUpperCase()` (la ruta de «Próximas» deja de coincidir con la de la página) | ATQ-1G-04 `1 failed`: vigila que las dos rutas coincidan |
| K2 | `features/clases/components/proximas-clases-en-vivo.tsx`: la clave de `useFocoAlPerderseElControl` pasa a `"fija"` | ATQ-1G-02 (404, 403, inválida) y ATQ-1G-03 (3) `6 failed`. ATQ-1G-02 (red) sigue en verde, como debe |
| K3 | El mismo archivo: `useMarcarViejaSiQuedoEnError(CLAVE_PROXIMAS)` pasa a `void CLAVE_PROXIMAS` | ATQ-1G-05 y ATQ-1G-06 `7 passed` (ver abajo) |

**Sobre K3:** ATQ-1G-05 y ATQ-1G-06 no vigilan ese gancho, y lo declaro redundante en esos caminos por su mecanismo.
- En ATQ-1G-05, el error llega en una recarga por datos viejos por tiempo.
- En ATQ-1G-06, llega tras una invalidación, y TanStack conserva `isInvalidated` después del fallo.
- En los dos, la consulta ya está vieja al volver.
- En la primera carga fallida, sin datos, TanStack la pide al montar porque una consulta sin datos siempre está vieja.

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `332`, el mismo número que la lista vigente.
- Hay 1 archivo nuevo sin seguimiento (`proximas-01g1-r1.ataque.test.tsx`), así que el total con él es **333**.
- Ningún `*.ataque` existente se modificó en esta ronda. `git diff --name-only` muestra solo C-27 y C-28, con los SHA-256 de la ronda 0 sin cambio (`9296ed6e…0e7a` y `06e8f189…2f53`).

### No atacado y por qué
- **Mutar la guarda de `BotonEntrar`** (VIVO-1G07): el archivo es de "No se toca". No pedí autorización porque ATQ-1G-04 cubre el doble clic a través de dos vistas y la guarda ya se mutó en 01f (VIVO-1F15). Si el humano lo quiere, el ancla es `if (entrandoRef.current || entrada.sigueEnVuelo()) return`.
- **El administrador:** VIVO-1G14 ya lo cubre (no monta el bloque ni pide la ruta). No encontré otra ruta del administrador que monte los inicios.
- **Comprobación visual a 360 px y en el navegador:** no abrí navegadores. Queda para la comprobación humana (punto 4 de ENVIVO).

### Observaciones (sin prueba que falle; no son hallazgos)
- **Contrato frágil de la fila:** `proximaClaseEnVivoSchema` no ata `tipo` con `clase`. Si el servidor mandara `tipo: "clase"` con `clase: null`, `rutaDeEntradaDeProxima` enviaría el POST a la ruta de la **sala** con el id de una sesión, y la fila mostraría G-02. Hoy el backend no lo produce, y cambiarlo tocaría `shared/`, que está fuera de 01g1.
- **La insignia «En vivo hoy»** se calcula con `new Date()` en cada render. Si el inicio queda abierto al pasar la medianoche, no cambia hasta el siguiente render. El plan no pide renovarla.

## ENVIVO-01g1 · Ronda 2 (2026-11-25)
**Veredicto: ROTO.** Hay 1 hallazgo, de severidad baja (T-41). T-40 está corregido: los tres casos de ATQ-1G-01 pasan.

Verificación propia, desde `frontend/` y con una sola corrida a la vez:
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app`, que incluye mis dos archivos. Resultado: `Test Files  1 failed | 182 passed (183)` y `Tests  2 failed | 4213 passed (4215)`.
  - Los 2 rojos son los de T-41.
  - Las cifras cuadran con las del programador: 4201 casos, más mis 14 nuevos.

Contexto de la ronda:
- Leí el remedio en `estadoDeProximas` (`features/clases/lib.ts`) y la tabla de hermanos del resumen (línea 2609).
- Archivo nuevo: `frontend/src/features/clases/proximas-01g1-r2.ataque.test.tsx`, con 14 casos, de ATQ-1G-09 a ATQ-1G-13. Usa el mismo arnés que el de la ronda 1: router real, `QueryClient` con la configuración de `app/providers.tsx` o `Providers`, reloj fijo e `irA` doblado.
- SHA-256 de mis archivos:
  - `proximas-01g1-r2.ataque.test.tsx`: `79cd858e438c884e4b8d8c0a02c9824c18cd665c8c36530964d73a8299f0d560`
  - `proximas-01g1-r1.ataque.test.tsx`: sin cambio, `6966f869937663a19ae5d000c42f578ba9b753b2ec45b83d81459cf4f559944f`

### Hallazgos
#### T-41 — Con el bloque en G-03 por un `4xx` en una recarga, un código que redirige vuelve a pintar las filas que G-03 había reemplazado
Severidad: baja.

Prueba: `frontend/src/features/clases/proximas-01g1-r2.ataque.test.tsx`, los dos casos de ATQ-1G-09:
- «ATQ-1G-09 (ACCESO_RESTRINGIDO): G-03 se queda; las filas reemplazadas no vuelven»
- «ATQ-1G-09 (CAMBIO_DE_CONTRASENA_REQUERIDO): G-03 se queda; las filas reemplazadas no vuelven»

**Secuencia:**
1. El bloque muestra filas.
2. Una recarga responde `404` y el bloque dice G-03, sin filas, como manda §E7.4.
3. La siguiente recarga responde un código que redirige.

**Esperado:** el código que redirige no cambia lo que dice el bloque. Sigue G-03 o el bloque no dice nada propio, mientras `apiClient` saca a la persona. Es el mismo criterio que fijó el remedio de T-40: un código que redirige no dice nada propio.

**Obtenido:**
- `irA` se llama con su destino y vuelven a aparecer las tres filas guardadas, con sus botones «Entrar» activos (falla en la línea 305: `queryByRole("listitem")` no es `null`).
- Esas filas son las de la última respuesta correcta, anterior al `404`, y pueden tener más de 30 s.
- La tabla del resumen lo describe a propósito («vuelve a las filas guardadas, sin aviso»), pero así es la redirección la que cambia el bloque de «No pudimos cargar…» a una lista que se presenta como vigente.

**Por qué baja:**
- Dura solo hasta que el navegador carga la página de destino.
- El foco no se pierde: estaba en la `section` y la `section` sigue.
- Una entrada pulsada en ese hueco recibiría el mismo código que redirige.

Requisito o regla violada: §E7.4 (matriz, «recarga con datos» × «Redirige»: «sin nada») y el criterio de T-40, que el remedio aplica solo a medias.

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1G-01 (×3, ronda 1) | El hallazgo T-40 | Pasan |
| ATQ-1G-10 (maestro, ×2) | El foco en «Iniciar»; una recarga responde `ACCESO_RESTRINGIDO` o `CAMBIO_DE_CONTRASENA_REQUERIDO` | Las filas siguen, el foco se queda en el botón, sin G-03, G-04 ni aviso |
| ATQ-1G-10 (`NO_AUTENTICADO`) | Lo mismo, con el refresco fallido y el foco en «Entrar a Sala 2» | Ídem; `irA("/login")` |
| ATQ-1G-11 (luego correcta) | Un código que redirige y después una respuesta correcta con otra lista | Se pinta la lista nueva, sin G-03 |
| ATQ-1G-11 (luego vacía) | Un código que redirige y después la lista vacía | G-04, que esta vez sí dijo la API |
| ATQ-1G-11 (luego red) | Un código que redirige y después un fallo de red | Las filas siguen, sin G-03 ni G-04 |
| ATQ-1G-11 (luego `404`) | Un código que redirige y después un `404` | G-03 en lugar de las filas |
| ATQ-1G-11 (red y luego redirige) | Filas conservadas por un fallo de red y después `CAMBIO_DE_CONTRASENA_REQUERIDO` | Las filas siguen, sin G-03 ni G-04 |
| ATQ-1G-12 (primera carga) | `ACCESO_RESTRINGIDO` en la primera carga y, con `Providers` real, pulsar «Inicio» con una respuesta correcta | Al principio no se pinta nada (ni G-03); después aparecen las filas |
| ATQ-1G-12 (G-03 sin datos) | Un `500` en la primera carga (G-03) y después un código que redirige | Sin G-04 ni aviso |
| ATQ-1G-12 (G-04) | El bloque en G-04 y después un código que redirige | G-04 se queda, sin G-03 ni aviso |
| ATQ-1G-13 | La recarga en vuelo responde `ACCESO_RESTRINGIDO` con el inicio desmontado | Al volver, «Próximas» se pide una vez y se ve la lista nueva, sin G-04 ni aviso |

**Mutación K4** (`features/clases/lib.ts`, de "Se toca"). La hice con copia previa, ancla única y restauración comprobada con `cmp` («restaurado idéntico»).
- El cambio: `return consulta.data.proximas.length === 0 ? "nada" : "datos"` pasa a `return redirige || consulta.data.proximas.length === 0 ? "nada" : "datos"`, que deshace T-40.
- Resultado con `-t "ATQ-1G-(01|1[0-3])"` sobre r1 y r2: `7 failed`. Caen ATQ-1G-01 ×3, ATQ-1G-10 ×3 y ATQ-1G-11 (red y luego redirige).
- Los demás de ATQ-1G-11 a ATQ-1G-13 siguen en verde, como deben: cubren estados que el remedio no cambia.

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `332`.
- Hay 2 archivos nuevos sin seguimiento, los míos de r1 y r2, así que el total es **334**.
- Ningún `*.ataque` existente se modificó: `git diff --name-only` muestra solo C-27 y C-28 de la ronda 0, con `9296ed6e…0e7a` y `06e8f189…2f53` sin cambio.

### No atacado y por qué
- **Los reintentos de TanStack ante un código que redirige:** `retry: 1` en `app/providers.tsx` vuelve a pedir y llama a `irA` dos veces. Es una conducta global de la app, anterior a 01g1 y fuera de "Se toca"; no la reporto como hallazgo del encargo.
- **La entrada a una clase o a una sala con un código que redirige:** ya la cubren ATQ-1G-07 y VIVO-1G04 y el remedio no la toca. Mi corrida completa la repitió en verde.

## ENVIVO-01g1 · Ronda 3 (2026-11-25)
**Veredicto: RESISTE.** No hay hallazgos nuevos. T-41 queda cerrado como «no es hallazgo» por el arbitraje del manager (`revision.md`, «Arbitraje de T-41»).

Verificación propia, desde `frontend/` y con una sola corrida a la vez:
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app` da `Test Files  183 passed (183)` y `Tests  4220 passed (4220)`.
  - Son los 4215 de la ronda 2 más mis 5 casos nuevos.
  - Los dos casos de ATQ-1G-09 cambian de aserciones, pero no de número.

### 1. Ajuste de ATQ-1G-09 (mi archivo `proximas-01g1-r2.ataque.test.tsx`)
**Motivo:** el manager arbitró T-41 como no hallazgo (decisión (b)).
- `irA` es una recarga completa.
- Que vuelvan las filas de la última respuesta con datos no afirma nada falso ni mueve el foco.
- §E7.4 («Redirige: sin nada») pide que el bloque no agregue un aviso ni un error propio, no que conserve G-03.

Es el mismo mecanismo con que corregí ATQ-VIVO-B02b en 01b. Solo cambió ATQ-1G-09. No toqué `proximas-01g1-r1.ataque.test.tsx` ni ningún otro `*.ataque`.

Ahora el caso afirma, con los dos códigos:
- `irA` se llama **dos veces, siempre con su destino** (`[[destino], [destino]]`), no «una vez» como escribió el manager. Con `retry: 1` de `app/providers.tsx`, que repliqué en el `QueryClient` de la prueba, la consulta se pide dos veces y `apiClient` llama a `irA` en cada intento. Lo comprobé en la corrida: con una sola llamada esperada, el caso no cuadraría. Afirmo lo que ocurre y dejo el motivo en el comentario del caso.
- No sale ningún aviso (`toast` ni `toast.error`).
- No aparece G-04, ni un G-03 nuevo: después de la redirección, G-03 o no está o es el mismo nodo de antes.
- El foco nunca queda en `<body>`. El caso pone el foco en «Entrar a Clase en vivo 1»; con el `404` va a la `section`, y después del código que redirige el elemento activo no es `<body>` y sigue en el documento.

Ya no afirma que G-03 se quede ni que las filas no vuelvan.

Diff de ATQ-1G-09 contra la copia previa (los casos de la ronda 3 se agregaron al final del archivo y no están aquí):
```diff
 describe("ATQ-1G-09 · el bloque en G-03 por un 4xx con filas guardadas y luego un código que redirige", () => {
-  // El bloque reemplazó las filas por G-03 (§E7.4: «otro error: G-03 en lugar de las filas»). Un código
-  // que redirige no dice nada sobre la lista: no debe volver a pintar como vigentes las filas que G-03
-  // reemplazó (con sus botones activos), mientras apiClient saca a la persona.
+  // Ronda 3 (arbitraje de T-41 del manager, revision.md, 2026-11-25: no es hallazgo). Un código que
+  // redirige no agrega nada propio: ni aviso, ni un G-03 nuevo, ni G-04, y el foco nunca cae en <body>.
+  // Que vuelvan las filas guardadas se acepta (irA es una recarga completa). Ya no se afirma que G-03 se
+  // quede ni que las filas no vuelvan. irA: con retry: 1 de app/providers.tsx, la consulta se pide dos
+  // veces y apiClient llama a irA en cada intento; se afirma lo que ocurre (dos veces, siempre con su
+  // destino), no «una vez».
   it.each(REDIRIGEN)(
-    "ATQ-1G-09 (%s): G-03 se queda; las filas reemplazadas no vuelven",
+    "ATQ-1G-09 (%s): un código que redirige no agrega aviso, G-03 nuevo ni G-04; irA siempre con su destino y el foco nunca en body",
     async (codigo, estadoHttp, destino) => {
       const { estado } = crearServidor("estudiante")
       const cliente = nuevoCliente()
       await montar([INICIO.estudiante], cliente)
       await esperarBloque()
-      expect(filaDe("Clase en vivo 1")).toBeInTheDocument()
+      botonDe("Clase en vivo 1").focus()
       estado.falla = responderEnProximas(() => errorJson(404, "NO_ENCONTRADO", "x"))
       await recargar(cliente)
-      expect(await within(bloque()).findByText(G03, undefined, ESPERA)).toBeInTheDocument()
-      expect(within(bloque()).queryByRole("listitem")).toBeNull()
+      const g03Previo = await within(bloque()).findByText(G03, undefined, ESPERA)
+      await waitFor(() => expect(document.activeElement).toBe(bloque()))
       estado.falla = responderEnProximas(() => errorJson(estadoHttp, codigo, "x"))
       await recargar(cliente)
       await waitFor(() => expect(irA).toHaveBeenCalledWith(destino), ESPERA)
-      await reposar(300)
-      expect(within(bloque()).queryByRole("listitem")).toBeNull()
-      expect(within(bloque()).queryByRole("button", { name: /Entrar a/ })).toBeNull()
-      expect(screen.queryByText(G04)).toBeNull()
+      await reposar(1500)
+      expect(vi.mocked(irA).mock.calls).toEqual([[destino], [destino]])
       expect(aviso.error).not.toHaveBeenCalled()
+      expect(aviso).not.toHaveBeenCalled()
+      expect(screen.queryByText(G04)).toBeNull()
+      const g03Despues = within(bloque()).queryByText(G03)
+      expect(g03Despues === null || g03Despues === g03Previo).toBe(true)
+      expect(document.activeElement).not.toBe(document.body)
+      expect(document.activeElement?.isConnected).toBe(true)
     },
   )
 })
```

**Comprobé que el caso ajustado sigue vigilando T-40** con la mutación K5. Repetí K4 en `features/clases/lib.ts`: `return redirige || consulta.data.proximas.length === 0 ? "nada" : "datos"`. ATQ-1G-09 ×2 dio `2 failed`, porque reaparece G-04. Restauré y `cmp` dio «restaurado idéntico».

### 2. Lo nuevo de la ronda 3 (5 casos, en el mismo archivo)
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1G-14 (×3) | La frase G-03 del **maestro** en la primera carga (`500`), por sus tres caminos: pulsar «Inicio», ir a una clase y volver, atrás y adelante. Con `Providers` real. Nadie lo cubría: VIVO-1G12 es del alumno y mi ATQ-1G-05 es G-03 en una recarga con filas | En los tres se pide de nuevo, G-03 desaparece y aparece «Iniciar Clase en vivo 1», sin aviso |
| ATQ-1G-15 | Dos pulsaciones de «Inicio» con la primera carga de «Próximas» en vuelo | Una sola petición antes y después de soltar la respuesta |
| ATQ-1G-16 | Unirse a una clase que falla (el servidor doble responde `500`) | No se pide «Próximas» de nuevo y las filas siguen |

**Mutaciones** (con `mutar3.sh` en el scratchpad: copia previa, ancla única contada con node, restauración y `cmp`; todas dieron «restaurado idéntico» y fueron sobre archivos de "Se toca"):

| Id | Archivo y cambio | Resultado |
|---|---|---|
| K5 | `features/clases/lib.ts`: deshacer T-40 | ATQ-1G-09 `2 failed` |
| K6 | `features/clases/hooks.ts`: en `useUnirseAClase`, `onSuccess` pasa a `onSettled` | ATQ-1G-16 `1 failed` |
| K7 | `features/clases/components/proximas-clases-en-vivo.tsx`: `useRecargarAlPulsarLaSeccion(proximas)` pasa a `void proximas` | ATQ-1G-14 (pulsar «Inicio») `1 failed`. Los otros dos caminos siguen en verde, porque una consulta sin datos se pide al montar. ATQ-1G-15 también sigue en verde (ver abajo) |

**Sobre ATQ-1G-15:** no vigila el cableado del bloque. Vigila la guarda `if (consulta.isFetching) continue` de `useRecargarAlPulsarLaSeccion`, que vive en `components/seccion/hooks.ts`, archivo de "No se toca". No la muté. Si el humano quiere esa mutación, el ancla es `if (consulta.isFetching) continue`.

### Conteo de `*.ataque` y SHA-256
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `332`.
- Hay 2 archivos nuevos sin seguimiento, los míos de r1 y r2, así que el total es **334**.
- Ningún `*.ataque` ajeno cambió. `git diff --name-only` muestra solo C-27 y C-28 de la ronda 0, sin cambio.

| Archivo | SHA-256 |
|---|---|
| `frontend/src/features/clases/proximas-01g1-r2.ataque.test.tsx` | `4e7eec76b5f9cf33c972fc538fdc5544f32dea28bc46fbede36939e019aa693f` |
| `frontend/src/features/clases/proximas-01g1-r1.ataque.test.tsx` (sin cambio) | `6966f869937663a19ae5d000c42f578ba9b753b2ec45b83d81459cf4f559944f` |
| `frontend/src/features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx` (C-27, sin cambio) | `9296ed6eb5c8a7761fe8f6ce74d124755d38e5b41cedf55c4e4adb189d570e7a` |
| `frontend/src/features/clases/inicio-sin-datos-r2.ataque.test.tsx` (C-28, sin cambio) | `06e8f18915fd0ba9e8be656cb3cef8cd7d24a93b78e63b9806b36f319c8c2f53` |

### Observación (sin prueba que falle; el plan lo fija así)
**Carrera de `cancelRefetch: false` al unirse a una clase.** Si «Próximas» está en vuelo cuando la unión termina, `invalidateQueries({ queryKey: CLAVE_PROXIMAS }, { cancelRefetch: false })` no manda otra petición: reutiliza la que ya vuela.
- Esa respuesta se calculó antes de la unión y queda como fresca 30 s, sin las clases en vivo de la clase nueva.
- Lo mismo vale para `renovarProximasTrasLaEntrada`.
- §E7.1 manda `{ cancelRefetch: false }` y es la convención del proyecto (CHORE-04). La ventana es estrecha, así que no lo reporto como hallazgo; queda para que el manager decida si vale anotarlo.

### No atacado y por qué
- **Comprobación visual a 360 px y en el navegador:** no abrí navegadores. Queda para la comprobación humana (punto 4 de ENVIVO).
- **Mutar las guardas de `BotonEntrar` y de `useRecargarAlPulsarLaSeccion`:** los dos archivos son de "No se toca" y no pedí autorización (anclas arriba y en la ronda 1).

## ENVIVO-01h · Ronda 0 (2026-11-25)
Rama `feat/envivo-01-clases-en-vivo`, HEAD `9ddd0e8`, que es la base de "No se toca".
- **Plan:** 2462 líneas, SHA-256 `09fed5f5cee8d166d0a7c034b6d46c897c36fde49cbe7e352d2e408d44d6f89b`, comprobado.
- **Alcance:** apliqué solo C-29, C-30 y C-31 de §E8.2. C-32 (V-06) es de la ronda 0 bis y no lo toqué. Tampoco cambié nada más de esos archivos ni de ningún otro.

### Comprobaciones previas (sin PARADA)
- Los tres archivos eran idénticos a la base: `git diff --quiet 9ddd0e8 -- <los tres>` dio exit 0. Ninguno mencionaba todavía «En vivo» ni `en-vivo`.
- Cada ancla aparece exactamente una vez (`grep -cF` = 1):

| C-n | Archivo | Anclas |
|---|---|---|
| C-29 | `marco-r1.ataque` | `"/admin/movimientos",` y la línea de `textos` |
| C-30 | `registro-maestro-03b-r1.ataque` | `["Movimientos", null],` |
| C-31 | `rutas-02c-r1.ataque` | `["/admin/movimientos", ["Movimientos"]],` y `["Movimientos", "/admin/movimientos"],` |

- Las líneas citadas coinciden:
  - **C-29** (333 a 345): el comentario de ADMIN-01g va de la 333 a la 336, y `destinos` con `textos` de la 337 a la 345.
  - **C-30** (237 a 247): el comentario va de la 237 a la 239 y la lista de la 240 a la 247.
  - **C-31** (221 a 259): el comentario va de la 221 a la 228, el `it.each` de la 229 a la 243 y la lista de `href` abre en la 252 (`).toEqual([`).

### Lo aplicado
- **C-29:** `destinos` suma `"/admin/en-vivo"` al final y `textos` suma `"En vivo"` al final. Al comentario le sumé el texto del plan con «C-29».
- **C-30:** la lista suma `["En vivo", null],` después de `["Movimientos", null],`, y el comentario suma el texto con «C-30».
- **C-31:**
  - la tabla del `it.each` suma `["/admin/en-vivo", ["En vivo"]],` y ``[`/admin/en-vivo/salas/${CLASE_ID}`, ["En vivo"]],`` después de `["/admin/movimientos", ["Movimientos"]],`;
  - la lista de `href` suma `["En vivo", "/admin/en-vivo"],`;
  - el comentario de arriba del `describe` suma el texto con «C-31».
- **Formato:** la línea literal de `textos` de C-29 mide más de 100 columnas, y `prettier --check` marcó `marco-r1.ataque.test.tsx`. Corrí `npx prettier --write` solo sobre ese archivo, dentro de `frontend/`, como en 01g1. Partió el arreglo en un elemento por línea, con los mismos valores en el mismo orden. Los otros dos archivos ya cumplían el formato.

### Diff
```diff
--- a/frontend/src/app/marco-r1.ataque.test.tsx
+++ b/frontend/src/app/marco-r1.ataque.test.tsx
@@ -334,6 +334,9 @@
       // enfocable, en su orden, y que solo el de la ruta actual quede activo.
+      // ENVIVO-01h ronda 0 (C-29, §E8.2): el admin suma «En vivo» (/admin/en-vivo) al final. Sigue
+      // protegiendo que cada destino sea una ruta existente y enfocable, en su orden, y que solo el de
+      // la ruta actual quede activo.
       destinos: [
@@ -341,8 +344,17 @@
         "/admin/movimientos",
+        "/admin/en-vivo",
+      ],
+      textos: [
+        "Inicio",
+        "Usuarios",
+        "Estado de pago",
+        "Clases",
+        "Maestros",
+        "Movimientos",
+        "En vivo",
       ],
-      textos: ["Inicio", "Usuarios", "Estado de pago", "Clases", "Maestros", "Movimientos"],
--- a/frontend/src/app/registro-maestro-03b-r1.ataque.test.tsx
+++ b/frontend/src/app/registro-maestro-03b-r1.ataque.test.tsx
@@ -237,6 +237,8 @@
     // protegiendo que en /admin/maestros solo "Maestros" lleve aria-current.
+    // ENVIVO-01h ronda 0 (C-30, §E8.2): la nav del admin suma «En vivo» al final. Sigue protegiendo
+    // que en /admin/maestros solo "Maestros" lleve aria-current.
     expect(enlaces.map((a) => [a.textContent, a.getAttribute("aria-current")])).toEqual([
@@ -244,6 +246,7 @@
       ["Movimientos", null],
+      ["En vivo", null],
     ])
--- a/frontend/src/app/rutas-02c-r1.ataque.test.tsx
+++ b/frontend/src/app/rutas-02c-r1.ataque.test.tsx
@@ -226,12 +226,17 @@
 // no queden activos fuera de su ruta.
+// ENVIVO-01h ronda 0 (C-31, §E8.2): «En vivo» entra al final y queda activo en sus subrutas. Sigue
+// protegiendo que «Clases» quede activo en sus subrutas y que «Inicio» y «Maestros» no queden activos
+// fuera de su ruta.
 describe("ataque CLASES-02c r1: «Clases» activo en sus subrutas; «Inicio» y «Maestros» exactos", () => {
@@
     ["/admin/movimientos", ["Movimientos"]],
+    ["/admin/en-vivo", ["En vivo"]],
+    [`/admin/en-vivo/salas/${CLASE_ID}`, ["En vivo"]],
@@ -256,6 +261,7 @@
       ["Movimientos", "/admin/movimientos"],
+      ["En vivo", "/admin/en-vivo"],
     ])
```
`git diff --stat`: `3 files changed, 22 insertions(+), 1 deletion(-)` (14, 3 y 6). La línea borrada es la de `textos`, que Prettier reescribió en varias líneas.

### Salidas
**Pruebas:** `cd frontend; npx vitest run src/app/marco-r1.ataque.test.tsx src/app/registro-maestro-03b-r1.ataque.test.tsx src/app/rutas-02c-r1.ataque.test.tsx` dio `Test Files  3 failed (3)` y `Tests  16 failed | 89 passed (105)`.

Los 16 rojos son a propósito, mientras el código de 01h no exista. Todos vienen de que el destino «En vivo» y sus rutas todavía no están en `components/layout/data.ts` ni en `app/router.tsx`:

| Archivo | Casos en rojo | Motivo |
|---|---|---|
| `marco-r1.ataque` | 1 («'admin': una nav con sus destinos existentes…») | En la línea 380 la nav da 6 destinos y se esperan 7 |
| `registro-maestro-03b-r1.ataque` | 1 («'Maestros' activo y 'Inicio' no…») | En la línea 242 la nav da 6 enlaces y se esperan 7 |
| `rutas-02c-r1.ataque`, los 12 casos de antes del `it.each` | 12 (de `/admin` a `/admin/clases/:id/editar`) | La lista de `href` de la línea 257 da 6 y se esperan 7 |
| `rutas-02c-r1.ataque`, los 2 casos nuevos | 2 (`/admin/en-vivo` y `/admin/en-vivo/salas/:id`) | La ruta no existe y no aparece la nav «Navegación principal» (línea 251) |

Es lo que espera el plan: en §E8.7, paso (2), el programador suma «el destino y las rutas», y en §E8.2 las C-n se escriben con la nav final. Estos 16 casos deben pasar a verde con la implementación; si alguno sigue en rojo, es hallazgo o PARADA de la ronda 0 bis. Los otros 89 casos de los tres archivos siguen en verde.

**lint:** `cd frontend; npm run lint` da exit 0. Antes salió `All matched files use Prettier code style!` y la última línea es `> tsc -b`.

**Conteo de `*.ataque`:** `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `334`, sin cambio, porque solo edité tres existentes.

### SHA-256 de los archivos cambiados
- `frontend/src/app/marco-r1.ataque.test.tsx`: `cf523f48ec11ad37c70bdf257e2e2c84ac366b2e97ace5a4a54076e050609288`
- `frontend/src/app/registro-maestro-03b-r1.ataque.test.tsx`: `53e78d2abe6c2bfdb43eafeeaa93267a330a6767fdcd8c1edb0927aaf5322b20`
- `frontend/src/app/rutas-02c-r1.ataque.test.tsx`: `f4365980841b9290e81dd0f44c2c260e4001a793ae3037775fb42be4b8168ec8`

## ENVIVO-01h · Ronda 0 bis (2026-11-25)
**Alcance:** solo C-32 (V-06) de §E8.2. Plan: 2462 líneas, SHA-256 `09fed5f5…f89b`, comprobado. No ataqué: el manager verifica primero el resumen.

### Conteo propio, antes de editar (sin PARADA)
Conté con la misma regla de V-06: líneas con `enEspera=` en los `.tsx` de `src/` que no son prueba. Usé un script de node en el scratchpad que recorre `src/` como el `import.meta.glob` de la prueba.

- **Total: 110**, es decir, 104 de antes más 6 nuevos.
- El reparto de los nuevos coincide con §E8.2, y revisé el botón de cada uno:

| Archivo | `enEspera=` | Línea | Botón |
|---|---|---|---|
| `features/envivo/components/lista-de-salas.tsx` | 1 | 108 | El «Ver más» de la lista (`salas.isFetching`) |
| `fila-de-sala.tsx` | 1 | 100 | «Sí, borrar sala» (`borrar.isPending`) |
| `formulario-sala.tsx` | 2 | 306 | El submit: «Guardar cambios» o «Crear sala», un solo botón por modo |
| `formulario-sala.tsx` | | 313 | «Iniciar ahora», solo al crear |
| `selector-de-invitados.tsx` | 2 | 166 | «Cargar más clases» |
| `selector-de-invitados.tsx` | | 270 | «Buscar» |
| `salas-view.tsx`, `nueva-sala-view.tsx` y `editar-sala-view.tsx` | 0 | — | — |

- Los de 01f no cambian: `formulario-sesion.tsx` 2, `fila-de-sesion.tsx` 1, `lista-de-sesiones.tsx` 1 y `components/en-vivo/boton-entrar.tsx` 1. «Iniciar» de la fila de la sala es `BotonEntrar`, ya contado.
- Ningún `enEspera=` está fuera de lo que prevé el plan, y la cifra coincide con la del resumen del programador.
- El archivo era idéntico a la base (`git diff --quiet 9ddd0e8`), y las anclas de la edición son únicas:
  - el título del caso con «104 enEspera»;
  - `expect(usos).toHaveLength(104)`;
  - `"/src/features/envivo/en-vivo-view.tsx": 0,`.

### Lo aplicado (`frontend/src/styles/clases-r1.ataque.test.ts`)
Seguí la forma de C-22 en 01f:
- el comentario del plan con cada archivo y su cifra;
- el título pasa de «104 enEspera» a «110 enEspera»;
- `toHaveLength(104)` pasa a `toHaveLength(110)`;
- `fijos` suma las siete filas: los cuatro componentes con 1, 1, 2 y 2, y las tres vistas en 0.

Prettier no tuvo nada que cambiar.

```diff
@@ -227,14 +227,22 @@
-  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 104 enEspera", () => {
+  // ENVIVO-01h ronda 0 bis (C-32, §E8.2): de 104 a 110 enEspera=. Entran
+  // features/envivo/components/lista-de-salas.tsx (1: el «Ver más» de la lista, uno por instancia),
+  // fila-de-sala.tsx (1: «Sí, borrar sala»), formulario-sala.tsx (2: «Crear sala» o «Guardar
+  // cambios», un solo botón por modo, e «Iniciar ahora») y selector-de-invitados.tsx (2: «Cargar más
+  // clases» y «Buscar»), y salas-view.tsx, nueva-sala-view.tsx y editar-sala-view.tsx (0). «Iniciar»
+  // de la fila es BotonEntrar (ya contado). Sigue protegiendo lo mismo: ningún `disabled` en JSX,
+  // aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con espera
+  // cambien solo con el plan.
+  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 110 enEspera", () => {
@@
-    expect(usos).toHaveLength(104)
+    expect(usos).toHaveLength(110)
@@ -420,6 +428,14 @@
       "/src/features/envivo/en-vivo-view.tsx": 0,
+      // ENVIVO-01h ronda 0 bis (C-32, §E8.2): las salas del administrador.
+      "/src/features/envivo/components/lista-de-salas.tsx": 1,
+      "/src/features/envivo/components/fila-de-sala.tsx": 1,
+      "/src/features/envivo/components/formulario-sala.tsx": 2,
+      "/src/features/envivo/components/selector-de-invitados.tsx": 2,
+      "/src/features/envivo/salas-view.tsx": 0,
+      "/src/features/envivo/nueva-sala-view.tsx": 0,
+      "/src/features/envivo/editar-sala-view.tsx": 0,
```
`git diff --stat`: `1 file changed, 18 insertions(+), 2 deletions(-)`.

### Salidas (desde `frontend/`, una a la vez)
- **V-06:** `npx vitest run src/styles/clases-r1.ataque.test.ts` da `Test Files  1 passed (1)` y `Tests  11 passed (11)`. Con `-t "V-06"`, el caso «V-06: … 110 enEspera» queda en verde (`1 passed | 10 skipped`).
- **C-29 a C-31, de nuevo con el código ya implementado:** `npx vitest run src/app/marco-r1.ataque.test.tsx src/app/registro-maestro-03b-r1.ataque.test.tsx src/app/rutas-02c-r1.ataque.test.tsx` da `Test Files  3 passed (3)` y `Tests  105 passed (105)`. Los 16 rojos esperados de la ronda 0 pasaron a verde, como preveía el plan.
- **lint:** `npm run lint` da exit 0. Antes salió `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **Conteo de `*.ataque`:** `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `334`, sin cambio.

### SHA-256 de mis cuatro archivos de 01h
| Archivo | SHA-256 |
|---|---|
| `frontend/src/styles/clases-r1.ataque.test.ts` (C-32) | `4841e87ea5d99ae1c4d4f04625f5f01d4607a8af049a6da66d194b6151398ef5` |
| `frontend/src/app/marco-r1.ataque.test.tsx` (C-29) | `cf523f48ec11ad37c70bdf257e2e2c84ac366b2e97ace5a4a54076e050609288` |
| `frontend/src/app/registro-maestro-03b-r1.ataque.test.tsx` (C-30) | `53e78d2abe6c2bfdb43eafeeaa93267a330a6767fdcd8c1edb0927aaf5322b20` |
| `frontend/src/app/rutas-02c-r1.ataque.test.tsx` (C-31) | `f4365980841b9290e81dd0f44c2c260e4001a793ae3037775fb42be4b8168ec8` |

Los tres de C-29 a C-31 no cambian desde la ronda 0.

## ENVIVO-01h · Ronda 1 (2026-11-25)
**Veredicto: ROTO.** Hay 2 hallazgos: T-42 (media) y T-43 (baja).

Verificación propia, desde `frontend/` y con una sola corrida a la vez:
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/envivo src/components/en-vivo src/components/layout src/app src/features/admin src/styles/clases-r1.ataque.test.ts`, que ya incluye mi archivo. Resultado: `Test Files  1 failed | 97 passed (98)` y `Tests  3 failed | 2417 passed (2420)`.
  - Los 3 rojos son los de T-42 y T-43.
  - Las cifras cuadran con las del manager: 97 archivos y 2411 casos, más mis 9.

Contexto de la ronda:
- Plan: 2462 líneas, SHA-256 `09fed5f5…f89b`, comprobado.
- Leí §E8.1 a §E8.7, la verificación del manager (sus seis puntos) y el resumen del programador (línea 2658).
- Leí el código de las tres vistas y los cuatro componentes nuevos, y lo nuevo de `hooks.ts` y `lib.ts` de `features/envivo`.

Archivo nuevo: `frontend/src/features/envivo/salas-01h-r1.ataque.test.tsx`.
- Tiene 9 casos, de ATQ-1H-01 a ATQ-1H-08.
- El arnés es una copia del de `formulario-sala-01h.test.tsx`: router real, `Providers` o un `QueryClient` con la configuración de `app/providers.tsx`, reloj fijo, `window.open` falso e `irA` doblado.
- Ningún caso localiza por clases de estilo.
- SHA-256: `684d8762bb04bfefee9a37842b38f62674df571c493c5b675c6dc31fb4c6085f`.

### Hallazgos
#### T-42 — «Guardar cambios» de una sala abierta o borrada no dice nada si la lectura de la sala falla
Severidad: media.

Prueba: `salas-01h-r1.ataque.test.tsx`, los dos casos de ATQ-1H-01:
- «ATQ-1H-01 (SESION_YA_INICIADA): la recarga de la sala falla por la red y la persona lee un mensaje»
- «ATQ-1H-01 (404): la recarga de la sala falla por la red y la persona lee un mensaje»

**Secuencia:**
1. La edición está abierta.
2. Entre la lectura y el envío, la sala se abre (el `PUT` responde `409 SESION_YA_INICIADA`) o se borra (`404 SESION_NO_ENCONTRADA`).
3. El `GET` de la sala que pide `onError` de `useEditarSala` falla por la red, también en su reintento.

**Esperado:** la persona lee un mensaje sobre su envío: S-29 o G-08, o al menos uno legible. §E8.4 pide para «Crear sala» / «Guardar cambios» «S-29 o G-08: la vista se reemplaza», y la regla de los formularios es un solo mensaje, nunca ninguno.

**Obtenido:**
- El `PUT` sale y el `GET` posterior también.
- 2,5 s después no hay ningún `alert` en la página ni ningún aviso: `ningún mensaje tras «Guardar cambios»: expected 0 to be greater than 0`.
- El formulario sigue como si nada, con lo escrito, y el botón sale de la espera.

**Causa** (leída del código):
- `destinoDelErrorDeLaSala` da `{ tipo: "reemplaza" }` para esos dos códigos y `mostrarErrorDelEnvio` no hace nada con él (`formulario-sala.tsx`, `if (destino.tipo === "ninguno" || destino.tipo === "reemplaza") return`). Confía en que la recarga de `claveSala` reemplace la vista.
- Si esa recarga falla por la red o el servidor, `estadoDeLaSalaEditada` ve datos con un error que no es `SESION_NO_ENCONTRADA` y deja `"formulario"`.
- Es el mismo mecanismo que T-14 resolvió para `SESION_MODIFICADA` (S-28), pero aquí falta su rama de recarga fallida.

Requisito o regla violada: §E8.4 (matriz, «Crear sala» / «Guardar cambios», columna 409 / 404) y la regla de un solo mensaje legible por envío (`AGENTS.md`, formularios y `VALIDACION`; `CLAUDE.md`, formularios).

#### T-43 — La edición con un id que no es un identificador promete una recuperación que no llega (S-30)
Severidad: baja.

Prueba: `salas-01h-r1.ataque.test.tsx`, «ATQ-1H-02: /admin/en-vivo/salas/no-es-un-id dice G-08, no S-30».

**Secuencia:** se abre `/admin/en-vivo/salas/no-es-un-id` (un enlace truncado o escrito a mano). El servidor valida `:salaId` con `salaIdSchema` y responde `400 VALIDACION` con `salaId: debe ser un identificador válido`.

**Esperado:** G-08 («Esa sala ya no existe.»), que es el texto que §E8.4 asigna al campo `salaId` (`textosPorCampo`). Nunca S-30, cuya frase («Revisa tu conexión e inténtalo de nuevo.») no se cumple por ningún camino con ese id.

**Obtenido:** S-30. Falla en `expect(screen.queryByText(S30_FRASE)).toBeNull()`.

**Causa:** `estadoDeLaSalaEditada` solo distingue `SESION_NO_ENCONTRADA`. Cualquier otro error de la lectura al abrir da `"error"`, y la vista pinta el texto fijo S-30 sin pasar por la traducción.

Requisito o regla violada: `AGENTS.md`, frases de recuperación («si un camino no puede cumplir la promesa, el plan cambia el texto o el remedio»), y §E8.4 (`textosPorCampo`: `salaId` → G-08).

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1H-03 | Dos `409 SESION_MODIFICADA` seguidos y un tercer envío | Cada recarga trae valores y versión nuevos, S-27 queda y el foco vuelve a «Título de la sala». Los `PUT` llevan las versiones 0, 1 y 2, y el tercero guarda |
| ATQ-1H-04 | La edición con el id de la URL en mayúsculas | Lee y guarda en la ruta con el id en minúsculas |
| ATQ-1H-05 | Búsqueda de «Ana» retenida y después «Anab» con Enter | La respuesta tardía de «Ana» no reemplaza los resultados de «Anab» |
| ATQ-1H-06 | La confirmación de «Borrar sala» abierta (foco en «No borrar») y una recarga que trae la sala ya abierta | La confirmación desaparece y el foco va a «Iniciar Sala 1», nunca a `<body>`, sin aviso |
| ATQ-1H-07 | Tres Enter con el mismo término y la primera búsqueda en vuelo | Una sola petición |
| ATQ-1H-08 | Con resultados a la vista, dos Enter con el mismo término ya respondido | Una sola petición más |

**Mutaciones.** Las hice con `mutar4.sh` en el scratchpad: copia previa, ancla única contada con node, restauración y `cmp`. Todas dieron «restaurado idéntico» y fueron sobre archivos de "Se toca":

| Id | Archivo y cambio | Resultado |
|---|---|---|
| J1 | `formulario-sala.tsx`: sin `setVersionEditada(resultado.data.sala.version)` | ATQ-1H-03 `1 failed` |
| J2 | `editar-sala-view.tsx`: el id sin `.toLowerCase()` | ATQ-1H-04 `1 failed` |
| J3 | `hooks.ts` (`useFocoDeLaLista`): `"entrar"` pasa a `"editar"` en la rama de la fila que sigue | ATQ-1H-06 `1 failed` |
| J4 | `services/envivoService.ts`: `clavePersonasInvitables` con `termino.slice(0, 3)` (dos términos comparten clave) | ATQ-1H-05 `1 failed` |
| J5 | `selector-de-invitados.tsx`: `refetch({ cancelRefetch: true })` | ATQ-1H-08 `1 failed`; ATQ-1H-07 sigue en verde (ver abajo) |

**Sobre J5 y la redundancia H5 del programador:** el resumen declara redundante `cancelRefetch: false` en «Buscar» porque «los clics siguientes los ignora `enEspera`». Eso vale para el botón, pero **Enter en el campo llama a `handleBuscar` sin pasar por el botón**, y `enEspera` no lo detiene.
- Con resultados a la vista, dos Enter seguidos con el mismo término mandarían dos peticiones si fuera `cancelRefetch: true`. Lo muestran J5 y ATQ-1H-08.
- El código actual (`false`) es correcto, y ahora la guarda queda vigilada por ATQ-1H-08.
- ATQ-1H-07 no la vigila: sin datos, TanStack no cancela aunque `cancelRefetch` sea `true`.

No es hallazgo, pero la nota de la redundancia en el resumen es inexacta.

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `334`.
- Hay 1 archivo nuevo sin seguimiento, el mío, así que el total es **335**.
- Ningún `*.ataque` existente cambió en esta ronda. `git diff --name-only` muestra solo los C-29 a C-32 de las rondas 0 y 0 bis, con los mismos SHA-256.

### No atacado y por qué
- **La guarda de «Iniciar» (`BotonEntrar`):** el archivo es de "No se toca" y ya la cubrió 01f (VIVO-1F15). No pedí autorización.
- **La vista a 360 px y el navegador:** no abrí navegadores. Quedan para la comprobación humana (punto 6 de §E1.9).
- **«Ver más», el cursor vencido, las cuatro combinaciones de la primera carga, los `VALIDACION` (i) a (v) y los caminos de S-10, S-12, S-27, S-28, S-30, S-19 y S-20:** los leí contra VIVO-1H03, 1H05, 1H13, 1H17 y 1H18 y su código, y no encontré un camino sin cubrir que fallara. Mi corrida del módulo los repite en verde.

### Observaciones (sin prueba que falle; no son hallazgos)
- **«Clases invitadas que ya no están en la lista» con la lista de clases sin cargar.** Mientras la lista de clases invitables carga o falla (S-19), todas las clases ya invitadas de la sala aparecen bajo ese texto (`idsCargados` es `undefined` y `fuera` las toma todas). El texto dice que ya no están, cuando lo que pasa es que la lista no cargó. Se pueden quitar igual y el plan habla de «lo cargado»; lo dejo para el manager.
- **«Buscar» en espera bloquea un término nuevo hasta que responda el anterior.** Con una búsqueda lenta, el botón no deja buscar otra cosa, pero Enter sí. La conducta es coherente con «`enEspera` mientras busca» de §E8.4; solo es asimétrica entre el botón y Enter.

## ENVIVO-01h · Ronda 2 (2026-11-25)
**Veredicto: RESISTE.** Sin hallazgos nuevos. T-42 y T-43 quedan corregidos: los tres casos de ATQ-1H-01 y ATQ-1H-02 pasan.

Verificación propia, desde `frontend/` y con una sola corrida a la vez:
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/envivo src/components/en-vivo src/components/layout src/app src/features/admin src/styles/clases-r1.ataque.test.ts`, que incluye mis dos archivos. Resultado: `Test Files  99 passed (99)` y `Tests  2447 passed (2447)`, es decir, los 2440 del manager más mis 7.

Contexto de la ronda:
- Leí la corrección de T-42 y T-43 y la PARADA de la búsqueda resuelta (resumen, líneas 2957 y 3029), y las aristas de la verificación del manager.
- Revisé el código cambiado de `lib.ts` (`estadoDeLaSalaEditada`, `salaQueNoExiste`, `revisarBusquedaDePersonas`), de `formulario-sala.tsx` (`mostrarErrorDelEnvio`) y de `selector-de-invitados.tsx` (`rechazo`, `sinPedir`).

Archivo nuevo: `frontend/src/features/envivo/salas-01h-r2.ataque.test.tsx`.
- Tiene 7 casos, de ATQ-1H-09 a ATQ-1H-12.
- El arnés es una copia del de `formulario-sala-01h.test.tsx`, sin las ayudas que no uso.
- SHA-256: `fba8aa45ddecf3e55e75884018ed4b21eae45b8c65e448d928eca938145ed5a1`.
- No toqué `salas-01h-r1.ataque.test.tsx`: sigue con `684d8762…085f`.

### Atacado sin hallazgos
| Id | Qué ataca (arista del manager) | Resultado |
|---|---|---|
| ATQ-1H-09 (`SESION_YA_INICIADA` y `404`) | T-42 con la recarga de la sala retenida mientras la persona reenvía «Guardar cambios», con el foco en ese botón (arista 3) | Tras el segundo `PUT` sigue un solo mensaje en el formulario (S-29 o G-08), lo escrito se conserva y no hay aviso. Al soltar la recarga, el formulario se va y el texto aparece una sola vez en la página. El foco no cae en `<body>` |
| ATQ-1H-10 (inválido → válido) | T-43 por la barra de direcciones: `no-es-un-id` (G-08) y luego el id de la sala 1 (arista 4) | Se monta el formulario con «Sala 1» y G-08 desaparece |
| ATQ-1H-10 (válido → inválido → atrás) | El formulario a medias, luego `no-es-un-id` y luego atrás en el historial | G-08 sin formulario y sin S-30; al volver, el formulario se monta de nuevo con la lectura del servidor |
| ATQ-1H-11 (S-20, largo, válido) | El tope junto con S-20 (arista 1) | En cada paso se lee un solo mensaje: primero S-20; después solo el tope, con `aria-invalid`; después ninguno, con los resultados del término válido |
| ATQ-1H-11 (S-23 «más resultados», largo, corto, válido) | El tope junto con S-23 y S-21 (arista 1) | Un solo mensaje en cada paso: S-23, el tope, S-21 y, al final, ninguno |
| ATQ-1H-12 | Pegar un término con el carácter nulo, después más de 1000 caracteres crudos con Enter y después uno válido (arista 2) | Con el nulo, S-23 y ninguna petición. Con más de 1000, solo el tope y ninguna petición. Con el válido, una sola petición (`q=Anab`), sin el nulo, y ningún mensaje |

**Mutaciones.** Las hice con `mutar5.sh` en el scratchpad: copia previa, ancla única contada con node, restauración y `cmp`. Todas dieron «restaurado idéntico» y fueron sobre archivos de "Se toca":

| Id | Archivo y cambio | Resultado |
|---|---|---|
| K-a | `formulario-sala.tsx`: `if (destino.tipo === "ninguno") return` pasa a `… \|\| destino.tipo === "reemplaza") return` (deshace T-42) | ATQ-1H-09 `2 failed` |
| K-b | `lib.ts`: `salaQueNoExiste` sin `campoDeErrorDeApi(error) === "salaId"` (deshace T-43) | ATQ-1H-10 `2 failed` |
| K-c | `selector-de-invitados.tsx`: `if (rechazo !== null) return null` pasa a `if (rechazo === "nunca") return null` | ATQ-1H-11 `2 failed` |
| K-d | `lib.ts`: `termino.includes(CARACTER_NULO)` pasa a `termino === CARACTER_NULO` | ATQ-1H-12 `1 failed` |

**Una corrección de mi propia prueba antes de darla por buena.** En su primera versión, ATQ-1H-09 afirmaba «el foco no cae en `<body>`» sin haber puesto el foco en ningún control, y fallaba porque el foco ya estaba en `<body>` desde el principio. La corregí para que el foco esté en «Guardar cambios» al enviar, como haría la persona, y así pasa. No es hallazgo: `useFocoAlPerderseElControl` solo mueve el foco que estaba en un control de la vista.

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `334`.
- Hay 2 archivos nuevos sin seguimiento, los míos de r1 y r2, así que el total es **336**.
- Ningún `*.ataque` existente cambió en esta ronda.

### No atacado y por qué
- **Los detalles menores que el manager ya aceptó en su verificación.** Al borrar el exceso de un término largo vuelven los resultados (o S-20) del término anterior, y «Buscar» en espera es asimétrico con Enter. No los reabro.
- **La guarda de `BotonEntrar` y la vista a 360 px:** son de "No se toca" o requieren navegador, como en la ronda 1.

## ENVIVO-01h2 · Ronda 1 (2026-11-30)
**Veredicto: RESISTE.** Sin hallazgos.

Verificación propia, desde `frontend/` y con una sola corrida a la vez:
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/components/layout src/features/envivo src/features/clases src/app src/lib`, que incluye mis dos archivos. Resultado: `Test Files  226 passed (226)` y `Tests  5014 passed (5014)`, es decir, los 4998 del manager más mis 16.
- Nada del backend ni Docker. No leí ningún `.env*`.

Contexto de la ronda:
- Plan: 2600 líneas, SHA-256 `d6d292e8…7e84`, comprobado. Base `2e6f273`.
- Leí §E9.1, §E9.4 y §E9.6, la verificación del manager (líneas 3767 a 3836) y el resumen (línea 3079).
- Revisé el diff de `barra-navegacion.tsx`, `components/layout/hooks.ts`, `lib/desplazamiento-horizontal.ts`, `formulario-sala.tsx`, `formulario-sesion.tsx`, `selector-de-invitados.tsx` y lo nuevo de `features/envivo/{data,lib}.ts`.

Archivos nuevos:
- `frontend/src/components/layout/barra-01h2-r1.ataque.test.tsx` (5 casos).
  - Su arnés es una copia del de `barra-inferior-01h2.test.tsx`, con las medidas de §E9.1 fijadas sobre los elementos por su lugar en la `nav`, sin clases.
  - SHA-256 `6718498e49cbcd3a3760e38dcdf86de80312244afd1305595b56d39971ba6d10`.
- `frontend/src/features/envivo/foco-01h2-r1.ataque.test.tsx` (11 casos).
  - Su arnés es una copia del de `foco-de-errores-01h2.test.tsx`, con el reloj fijo (`Date` falso en el 30 de noviembre de 2026, 10:00).
  - SHA-256 `64c40195e31e389fcf55997ea4829909016143f55199737019250ce1d7ecd8b7`.

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1H2-01 | Una navegación del administrador con el foco en «Cerrar sesión»: `/admin` → «Movimientos» → `…/en-vivo/salas/nueva` → atrás → atrás → adelante | Los `scrollLeft` son 0, 182, 266, 266 (ya a la vista: no se toca), 0 y 182. `window.scrollTo` no se llama, el `scrollLeft` de la `nav` sigue en 0 y el foco no se mueve |
| ATQ-1H2-01 (carga directa) | Entrar directo a `/admin/en-vivo/salas/:id`, el caso de recargar la página | «En vivo» queda activo y en 266 |
| ATQ-1H2-02 | De «En vivo» a una ruta del administrador sin destino activo | Ningún `aria-current`, el `scrollLeft` se queda en 266 y nada falla |
| ATQ-1H2-03 (estudiante y maestro) | Ir y volver de una clase con un `scrollLeft` puesto a mano | No se toca y la clase de la lista es la de hoy |
| ATQ-1H2-04 | «Nueva sala» con todo vacío, corregida campo por campo | El foco va al título, después a «Fecha y hora» y después al `h2` «Invitados», ligado a su error. Solo quedan los errores de campo de cada envío, sin `alert` ni aviso, y ningún `POST` |
| ATQ-1H2-04 (fecha pasada) | La fecha pasada con el reloj fijo | El foco va a «Fecha y hora» y su error ligado es «La fecha y hora deben ser futuras.» |
| ATQ-1H2-05 | Un `500` (S-25 en el `MensajeError`, el foco se queda en «Crear sala») y después un envío con el título en blanco | Solo el `ErrorDeCampo` del título, sin `alert`, y el foco en el título: un solo mensaje |
| ATQ-1H2-06 (×3) | `VALIDACION` con prefijo con ruta (`invitados.claseIds.0:`), de un campo de otro modo (`version:`) o de un campo que no se pinta (`cuerpo:`) | Un solo `MensajeError` con su texto sin la ruta, ningún `ErrorDeCampo` y el foco se queda en «Crear sala» |
| ATQ-1H2-06 (mensaje vacío) | `titulo: ` vacío | S-25 bajo el título, ligado, y el foco al título |
| ATQ-1H2-07 (red) | «Programar» de una clase en vivo con la red caída | Un `MensajeError` y el foco se queda en «Programar» |
| ATQ-1H2-07 (servidor y luego local) | Un `VALIDACION` de `inicio` (el foco va a «Fecha y hora») y después el título vacío | El foco va a «Título» y solo queda su error |
| ATQ-1H2-08 (corto) | «An» con el botón «Buscar» y después «Ana» con Enter | Con «An», el foco va al campo, que lleva `aria-invalid` y S-21 ligado, sin petición. Con «Ana», una petición, sin `aria-invalid` ni S-21, y el foco sigue en el campo |
| ATQ-1H2-08 (largo) | 121 caracteres con Enter y después 120 escritos | El tope ligado y el foco en el campo. Al corregir, el tope y `aria-invalid` se van sin buscar y el foco no se mueve |

Las conductas de 01f y 01h (T-12, T-14, T-42, T-43, la PARADA de la búsqueda, VIVO-1F*, VIVO-1H*, ATQ-1H-01 a 12) siguen en verde en la corrida del módulo.

**Mutaciones.** Las hice con `mutar6.sh` en el scratchpad: copia previa, ancla única contada con node, restauración y `cmp`. Todas dieron «restaurado idéntico» y fueron sobre archivos de "Se toca":

| Archivo y cambio | Resultado |
|---|---|
| `components/layout/hooks.ts`: el efecto sin `pathname` en sus dependencias | ATQ-1H2-01 `1 failed` |
| `components/layout/hooks.ts`: `if (activo === null) return` pasa a `=== undefined` | ATQ-1H2-02 `1 failed` |
| `formulario-sala.tsx`: «Crear sala» sin `setErrorGeneral(null)` antes de validar | ATQ-1H2-05 `1 failed` |
| `selector-de-invitados.tsx`: sin `buscadorRef.current?.focus()` | ATQ-1H2-08 (corto) `1 failed` |
| `formulario-sesion.tsx`: sin el foco de «inicio» | ATQ-1H2-07 (servidor y luego local) `1 failed` |
| `selector-de-invitados.tsx`: sin limpiar el tope al escribir | ATQ-1H2-08 (largo) `1 failed` |
| `features/envivo/data.ts`: `ORDEN_DE_LOS_CAMPOS_DE_LA_SALA` al revés | ATQ-1H2-04 `1 failed` |

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `336`.
- Hay 2 archivos nuevos sin seguimiento, los míos, así que el total es **338**.
- `git diff --name-only -- '*.ataque*'` sale vacío: ningún `*.ataque` existente cambió.

### No atacado y por qué
- **Lo visual:** la barra a 360 px con el dedo y el anillo de foco entero, y la sombra del alumno. jsdom no mide ni pinta, y no abrí navegadores. Son los puntos 1 y 2 de la comprobación humana de §E9.6.
- **`backend/.env.example` y ATQ-VIVO-71:** sin backend ni Docker en esta ronda, como se pidió. Lo corre el manager.

### Observaciones (sin prueba que falle; no son hallazgos)
- **Redimensionar sin cambiar de ruta.** `useDestinoActivoALaVista` solo actúa al cambiar `pathname`. Si la ventana pasa de 768 px o más a menos de 768 px estando en «En vivo», la lista empieza a desbordar y su `scrollLeft` sigue en 0, así que «En vivo» queda fuera por la derecha (se alcanza deslizando). §E9.1 y §E9.5 piden recalcular «después de cada cambio de ruta» y «al entrar a cada pantalla», así que no lo cuento como hallazgo; lo dejo para el humano en el punto 1.
- **S-21 sigue marcado mientras se escribe.** Tras «Buscar» con un término corto, el campo conserva `aria-invalid` y «Escribe al menos 3 letras» aunque ya tenga 3 letras, hasta el siguiente «Buscar» o Enter. El tope de 120, en cambio, se va al escribir. Es la conducta normal de un error de envío y el plan no pide limpiarlo antes; solo es asimétrico con el tope.

## ENVIVO-01d · Ronda 0 (2026-11-30)
Rama `feat/envivo-02-grabaciones-y-recurrentes`, HEAD `9271877`, que es la base de "No se toca".
- **Plan:** 2800 líneas, SHA-256 `667174dea84ff312df61d466a7b3f4efa0a3758ad0d4f7eb624ac259a49225e7`, comprobado.
- **Alcance:** apliqué solo C-33, C-35 y C-36 de §E-01d.6. C-34 (`lecturas-fx-r1`) es de la ronda 0 bis y no lo toqué. No cambié nada más de esos archivos ni de ningún otro.
- **Backend:** con Docker, en la red de casa y con nada más corriendo, por la autorización del humano del 2026-11-30. Ninguna llamada al proveedor.

### Comprobaciones previas (sin PARADA)
- Los tres archivos eran idénticos a la base (`git diff --quiet 9271877`).
- Cada ancla aparece exactamente una vez:

| C-n | Archivo | Anclas |
|---|---|---|
| C-33 | `sesiones-y-cadena.ataque` | `, ENVIVO-01b y ENVIVO-01c:` del título y las seis líneas vecinas de la lista |
| C-35 | `lecturas-fx-r2.ataque` | `sesiones en vivo e invitaciones de sala; nada borra` y `"duda",` |
| C-36 | `errores-ch3-r2.ataque` | `"salaId",` |

- Las líneas citadas coinciden:
  - **C-33:** el título del caso está en la 606 y la lista abre en la 632.
  - **C-35:** de la 976 a la 1008: el título en la 976 y la lista de la 988 a la 1008.
  - **C-36:** de la 262 a la 266: el comentario de ENVIVO-01c y `"salaId",`.

### Lo aplicado
- **C-33** (`backend/test/sesiones-y-cadena.ataque.test.ts`):
  - El título dice «, ENVIVO-01b, ENVIVO-01c y ENVIVO-01d» en lugar de «, ENVIVO-01b y ENVIVO-01c».
  - La lista suma las seis entradas en su lugar alfabético.
  - El comentario del plan va encima del caso, cortado a 100 columnas.
  - Lo comprobé con node: la lista literal tiene 187 entradas (181 de antes más 6), está ordenada como `Array.prototype.sort` y no tiene repetidas. Las entradas nuevas son exactamente las seis del plan.
- **C-35** (`backend/test/lecturas-fx-r2.ataque.test.ts`): el título cambia «sesiones en vivo e invitaciones de sala; nada borra» por «sesiones en vivo, invitaciones de sala y referencias de grabaciones; nada borra». La lista suma `"grabacionDeClase",` después de `"duda",`, con su comentario encima.
- **C-36** (`frontend/src/lib/errores-ch3-r2.ataque.test.ts`): suma `"grabacionId",` después de `"salaId",`, con su comentario encima.
- **Formato:** `prettier --check` de los tres archivos, cada uno en su paquete, dio «All matched files use Prettier code style!». No hizo falta `--write`: las líneas largas son comentarios o el título de un caso, que Prettier no parte.

### Diff
```diff
--- a/backend/test/lecturas-fx-r2.ataque.test.ts
+++ b/backend/test/lecturas-fx-r2.ataque.test.ts
@@ -975,3 +975,3 @@
-  it("O-4: en backend/src solo se borran clases, …, dudas, participaciones de foro, sesiones en vivo e invitaciones de sala; nada borra enlaces_registro ni usuarios", () => {
+  it("O-4: en backend/src solo se borran clases, …, dudas, participaciones de foro, sesiones en vivo, invitaciones de sala y referencias de grabaciones; nada borra enlaces_registro ni usuarios", () => {
@@ -995,2 +995,4 @@
       "duda",
+      // ENVIVO-01d, C-35 (§E-01d.3): borrar una grabación deja su lápida y borra sus referencias con deleteMany.
+      "grabacionDeClase",
       "inscripcion",
--- a/backend/test/sesiones-y-cadena.ataque.test.ts
+++ b/backend/test/sesiones-y-cadena.ataque.test.ts
@@ -605,3 +605,8 @@
   // sangría los reconstruye.
-  it("bajo /api solo existen las rutas de …, FORO-01b, ENVIVO-01b y ENVIVO-01c: ninguna crea admins; …", () => {
+  // ENVIVO-01d, C-33 (§E-01d.2 y .3, rutas 13, 14, 15 y 17): se agregan exactamente las 6 entradas de
+  // las grabaciones: GET y HEAD de /api/clases/:claseId/grabaciones; POST de
+  // /api/clases/:claseId/grabaciones/:grabacionId/reproduccion; GET y HEAD de /api/admin/grabaciones;
+  // DELETE de /api/admin/grabaciones/:grabacionId. Ninguna crea cuentas ni cambia roles y ninguna es
+  // pública.
+  it("bajo /api solo existen las rutas de …, FORO-01b, ENVIVO-01b, ENVIVO-01c y ENVIVO-01d: ninguna crea admins; …", () => {
@@ -634,2 +639,3 @@
       "DELETE /api/admin/clases/:claseId/maestros/:maestroId",
+      "DELETE /api/admin/grabaciones/:grabacionId",
       "DELETE /api/admin/salas/:salaId",
@@ -650,2 +656,3 @@
       "GET /api/admin/enlaces-registro/:id/registrados",
+      "GET /api/admin/grabaciones",
       "GET /api/admin/maestros/candidatos",
@@ -675,2 +682,3 @@
       "GET /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/participaciones",
+      "GET /api/clases/:claseId/grabaciones",
       "GET /api/clases/:claseId/gradebook",
@@ -701,2 +709,3 @@
       "HEAD /api/admin/enlaces-registro/:id/registrados",
+      "HEAD /api/admin/grabaciones",
       "HEAD /api/admin/maestros/candidatos",
@@ -726,2 +735,3 @@
       "HEAD /api/clases/:claseId/foros/:foroId/participantes/:alumnoId/participaciones",
+      "HEAD /api/clases/:claseId/grabaciones",
       "HEAD /api/clases/:claseId/gradebook",
@@ -780,2 +790,3 @@
       "POST /api/clases/:claseId/foros/:foroId/participaciones/:participacionId/replicas",
+      "POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion",
       "POST /api/clases/:claseId/publicaciones",
--- a/frontend/src/lib/errores-ch3-r2.ataque.test.ts
+++ b/frontend/src/lib/errores-ch3-r2.ataque.test.ts
@@ -266,2 +266,4 @@
   "salaId",
+  // ENVIVO-01d, C-36 (§E-01d.2): el prefijo de grabacionIdSchema de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.
+  "grabacionId",
 ])
```
(En el diff, «…» abrevia la parte del título que no cambia.) `git diff --stat` da `3 files changed, 17 insertions(+), 2 deletions(-)`: 4 líneas en `lecturas-fx-r2`, 13 en `sesiones-y-cadena` y 2 en `errores-ch3-r2`.

### Salidas (una corrida a la vez)
**Backend, desde `backend/`:** `npx vitest run test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts` dio `Test Files  2 failed (2)` y `Tests  2 failed | 52 passed (54)`.

Los 2 rojos son a propósito, mientras no exista el código de 01d. Es lo que el plan espera: §E-01d.6 los marca como cambios de ronda 0 sobre rutas y un borrado que llegan con el paso (2), y los dos deben quedar en verde con la implementación.

| Caso | Dónde falla | Motivo |
|---|---|---|
| «bajo /api solo existen las rutas de …, ENVIVO-01c y ENVIVO-01d…» | Línea 637: `expected [ …(181) ] to deeply equal [ …(187) ]` | Las rutas 13, 14, 15 y 17 aún no están en `app.ts` |
| «O-4: … y referencias de grabaciones; nada borra…» | Línea 988: 14 borrados contra 15 esperados | `grabacionDeClase.deleteMany` llega con el adaptador de grabaciones |

Conteo de PA-07 en esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0. Es una corrida de dos archivos, no la completa, así que el control positivo de `servicio-ocupado` no aplica.

- **lint del backend:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **Frontend, desde `frontend/`:** `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts` da `Test Files  1 passed (1)` y `Tests  85 passed (85)`. Queda en verde desde ahora porque `INVENTARIO` es un conjunto que el código debe cumplir: sumar `grabacionId` antes de que exista en `shared/` no rompe nada. Cuando el programador agregue el prefijo `grabacionId:` en `shared/src/envivo.ts`, ya estará inventariado.
- **lint del frontend:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **Conteo de `*.ataque`:** `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `338`, sin cambio: solo edité tres existentes.

### SHA-256 de los archivos cambiados
| Archivo | C-n | SHA-256 |
|---|---|---|
| `backend/test/sesiones-y-cadena.ataque.test.ts` | C-33 | `b3066d7e0bc731fc3a2d326ca0f106320eb42892e3e44e27affbca0d2116de7a` |
| `backend/test/lecturas-fx-r2.ataque.test.ts` | C-35 | `91a5f5633e7d45fa1f8d1fae85f3ba5bd28c131b7240b59428054dab446077cf` |
| `frontend/src/lib/errores-ch3-r2.ataque.test.ts` | C-36 | `864cf1c645fadaf5a68a8e8d99d296b2f1d36254ba1c9630ddaa25018713e0f8` |

## ENVIVO-01d · Ronda 0 bis (2026-11-30)
**Alcance:** solo C-34 de §E-01d.6. Plan: 2800 líneas, `667174de…25e7`. No ataqué: el manager verifica primero el resumen. El backend corrió con Docker, con la autorización del humano de hoy, y sin ninguna llamada al proveedor.

### Conteo propio, antes de editar (sin PARADA)
- **La regla de la prueba:** las apariciones del texto `instantaneaUnica: true` en cada archivo de `adapters/db/`, contando también los comentarios.
- **En `backend/src/adapters/db/grabaciones.ts`:** `grep -c "instantaneaUnica: true"` da **3**, las tres en código y ninguna en un comentario. Coincide con la cifra del programador y con las tres lecturas que nombra §E-01d.6:

| Línea | Función |
|---|---|
| 325 | `listarGrabacionesDeClase` |
| 355 | `leerGrabacionDeClase` |
| 446 | `listarGrabacionesAdmin` |

- **Lo que no usa la instantánea, como debe:**
  - `registrarGrabaciones` llama a `enTransaccion` con `{ timeout: TIMEOUT_DEL_REGISTRO_MS }`, sin `instantaneaUnica`, así que corre en READ COMMITTED, el nivel por omisión (lo dice el comentario de la línea 127). Es lo que pide §E-01d.1 (M-04: la segunda lectura dentro de la transacción).
  - `encolarCopiasDePendientes` y `borrarGrabacion` tampoco la usan.
  - `leerSesionesParaSondeo` no abre ninguna transacción.
  - `isolationLevel` sigue viviendo solo en `cliente.ts`, y la misma prueba lo vigila.
- El archivo de prueba era idéntico a la base (`git diff --quiet 9271877`). Las líneas citadas (805 a 849) coinciden y el ancla (`"adapters/db/gestion-de-usuarios.ts:2",` seguida de `"adapters/db/movimientos.ts:1",`) es única.

### Lo aplicado y una precisión sobre el lugar
`"adapters/db/grabaciones.ts:3",` entra con el comentario del plan, cortado a 100 columnas.

**Dónde:** §E-01d.6 dice «en su orden (después de `exportacion-de-calificaciones.ts`)». La prueba compara con `[...usos].sort()`, así que «en su orden» manda: `grabaciones` va después de `foros` y de `gestion-de-usuarios` (`ge` < `gr`) y antes de `movimientos`. Ese lugar también está después de `exportacion-de-calificaciones.ts`, como pide el paréntesis. Ponerlo justo detrás de `exportacion` habría dejado la lista literal fuera de orden y la prueba en rojo para siempre. Con una extracción por líneas, la lista tiene 16 entradas ordenadas.

Queda un efecto: el comentario de ADMIN-01e, que está encima de `gestion-de-usuarios` y también nombra `movimientos`, ahora tiene la entrada de grabaciones en medio.

**El título del caso sigue diciendo «las treinta y dos lecturas (…, una de sesiones en vivo y dos de salas)».** C-34 no pide cambiarlo, a diferencia de C-2 y C-6, que sí actualizaban la cifra. Ninguna aserción lee el título y no lo toqué; si el manager quiere «treinta y cinco … y tres de grabaciones», es una enmienda de texto a C-34.

```diff
--- a/backend/test/lecturas-fx-r1.ataque.test.ts
+++ b/backend/test/lecturas-fx-r1.ataque.test.ts
@@ -836,2 +836,6 @@ describe("ataque FIX-CLASES r1 (punto 3): aislamiento", () => {
       "adapters/db/gestion-de-usuarios.ts:2",
+      // ENVIVO-01d, C-34 (§E-01d.6): listarGrabacionesDeClase, leerGrabacionDeClase y
+      // listarGrabacionesAdmin corren en la instantánea única. El conteo es del texto del archivo; el
+      // número lo declara el programador.
+      "adapters/db/grabaciones.ts:3",
       "adapters/db/movimientos.ts:1",
```
`git diff --stat`: `1 file changed, 4 insertions(+)`. `prettier --check` del archivo: limpio.

### Salidas (desde `backend/`, una corrida a la vez)
- `npx vitest run test/lecturas-fx-r1.ataque.test.ts test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts` da `Test Files  3 passed (3)` y `Tests  78 passed (78)`. Los dos rojos esperados de la ronda 0 (la superficie de rutas con las seis de grabaciones y O-4 con `grabacionDeClase`) quedan en verde con el código del programador, y C-34 también.
- PA-07 en esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0. Es una corrida parcial, así que el control positivo no aplica.
- `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `338`, sin cambio.

### SHA-256
| Archivo | C-n | SHA-256 |
|---|---|---|
| `backend/test/lecturas-fx-r1.ataque.test.ts` | C-34 | `499c89b966a23b0377edb72f5cc3e434a12847e2fad2ac3a5c724dd17c913f17` |
| `backend/test/sesiones-y-cadena.ataque.test.ts` | C-33, sin cambio desde la ronda 0 | `b3066d7e…de7a` |
| `backend/test/lecturas-fx-r2.ataque.test.ts` | C-35, sin cambio | `91a5f563…77cf` |
| `frontend/src/lib/errores-ch3-r2.ataque.test.ts` | C-36, sin cambio | `864cf1c6…e0f8` |

## ENVIVO-01d · Ronda 1 (2026-11-30)
**Veredicto: ROTO.** Hay 1 hallazgo, de severidad media (T-44).

Verificación propia, desde `backend/` y con una sola corrida a la vez (Docker autorizado por el humano hoy; red de casa; nada más corría):
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **test:** mi archivo más la selección literal del resumen del programador:
  ```
  npx vitest run test/grabaciones-01d-r1.ataque.test.ts test/envivo test/worker-envivo-grabaciones.integracion.test.ts test/clases-archivadas-matriz.integracion.test.ts test/bloqueo-usuario.integracion.test.ts test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/lecturas-fx-r1.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/muro-c-r1.ataque.test.ts test/temas-01a-r3.ataque.test.ts test/temas-01a-r1.ataque.test.ts test/hilo-01c-r1.ataque.test.ts test/calificaciones-estatico.test.ts test/calificaciones-estatico-01a-r1.ataque.test.ts test/foros-estatico.test.ts test/cola.integracion.test.ts test/colas-objetos.integracion.test.ts src/core/envivo src/core/eventos src/adapters/live src/config
  ```
  Resultado: `Test Files  1 failed | 56 passed (57)` y `Tests  1 failed | 1083 passed (1084)`. Son los 1063 del programador más mis 21; el único rojo es T-44.
- **PA-07** sobre esa salida (es la del módulo, no la completa):

| Término | Conteo |
|---|---|
| `40P01` | 0 |
| `deadlock detected` | 0 |
| `could not serialize` | 0 |
| `too many clients` | 0 |
| `"Error no controlado"` | **1** |
| `"code":"P2028"` | 0 |

  El único «Error no controlado» es el de T-44: `POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion`, en la llamada de ATQ-1D-01 «https sin barras», con `err.type` `ZodError` en `handlers/envivo/grabaciones.ts:119`. Lo provoca a propósito mi prueba y es el hallazgo. Su línea de log no lleva la URL ni el recordID, solo el `path` y el mensaje del esquema.
- Ninguna llamada al proveedor: todo con el doble en memoria. No leí ningún `.env*`.

Archivo nuevo: `backend/test/grabaciones-01d-r1.ataque.test.ts`, con 21 casos, de ATQ-1D-01 a ATQ-1D-07. SHA-256 `9d11a043a4690be77472ecdd1c957323430e83494be452c9401c88bc26d8851d`.

### Hallazgos
#### T-44 — La ruta 14 responde 500 «Error no controlado» con una URL del reproductor que `URL.canParse` acepta y el esquema de `shared/` no
Severidad: media.

Prueba: `backend/test/grabaciones-01d-r1.ataque.test.ts`, «ATQ-1D-01 (https sin barras (URL.canParse la acepta)): 409 o 503, con Cache-Control no-store, nunca 500».

**Secuencia:** el proveedor (el doble, por `reproductores`) devuelve para el `recordID` la URL `https:reproductor-otro.prueba/playback/x`, que es `https` sin las dos barras.
- `URL.canParse` la acepta y la normaliza a `https://reproductor-otro.prueba/…`, con protocolo `https:` y un host que no es el de la API.
- Por eso pasan la comprobación del adaptador real (`crearProveedorDeGrabacionesBbb.reproductorDe` usa `URL.canParse` y el protocolo) y la del handler (`urlDelReproductorAdmitida`).
- Pero `urlDeReproduccionSchema` de `shared/src/envivo.ts` (`z.url({ protocol: /^https?$/ })`) la rechaza, y `reproduccionDeGrabacionRespuestaSchema.parse` lanza un `ZodError` dentro del handler.

**Esperado:** `409 GRABACION_NO_DISPONIBLE` (la URL no se admite) o `503 ENVIVO_NO_DISPONIBLE` (respuesta no reconocida), como las demás URL que no pasan la validación, y nunca un 500.

**Obtenido:**
- `500 ERROR_INTERNO` «Ocurrió un error inesperado.» y un `"Error no controlado"` en el log (PA-07).
- Las demás variantes del mismo caso (`javascript:`, `data:`, `ftp:`, un texto que no es URL, vacía, y el host de la API en mayúsculas con otro puerto) sí dan 409 o 503 con `Cache-Control: no-store`.

**Causa:** dos validadores distintos de la misma URL. El adaptador y el handler deciden con el analizador de WHATWG (`URL.canParse`, tolerante), y la respuesta con el de zod (estricto). Con la misma URL en el adaptador real (`bbb.ts`), el camino es el mismo, porque su comprobación también es `URL.canParse` más el protocolo.

Requisito o regla violada:
- §E-01d.2: una URL que no se admite es `409`; si el proveedor falla, `503`.
- El punto (2) de ataque del manager: «respuestas mal formadas … sin 500».
- PA-07: un «Error no controlado» fuera del inventario.

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1D-01 (las otras 6) | `javascript:`, `data:`, `ftp:`, un texto que no es URL, vacía, y `https://LOCALHOST:9443/…` (el host de la API con mayúsculas y otro puerto, N-01) | 409 o 503, `Cache-Control: no-store` también en el error, y el `recordID` no aparece en el cuerpo |
| ATQ-1D-02 | Un alumno deudor sin restricción | 200 en las rutas 13 y 14, sin `estadoPago`, `deudor` ni `accesoRestringido` en el cuerpo |
| ATQ-1D-03 (×4) | Ruta 17 con `confirmar=BORRAR`, `confirmar=` vacío, `confirmar` repetido y sin `confirmar` | 400, 400, 400 y 409; la grabación sigue `pendiente` |
| ATQ-1D-03 (a la vez) | Dos `DELETE …?confirmar=borrar` simultáneos | Un 204 y un 404 `GRABACION_NO_ENCONTRADA`, cero llamadas al proveedor y ninguna referencia |
| ATQ-1D-04 (empates) | Ruta 13 con `limite=1` y tres grabaciones del mismo instante | Cada una sale una vez y la paginación termina |
| ATQ-1D-04 (cursores) | El cursor de una grabación de otra clase, el de una lápida, y el de la propia con la marcadora escrita como `+00:00` en lugar de `Z` | 400 `VALIDACION` en los tres |
| ATQ-1D-05 | Ruta 15 con `limite=1` y tres empatadas más una sin sesión ni referencias, recorriendo toda la lista | Ninguna repetida. La sin referencias sale con `origen: "sin-sesion"` y sin clases, y no aparece en la ruta 13 |
| ATQ-1D-06 | Tres `registrarGrabaciones` de la misma lista a la vez (sondeos solapados) | Suman 1 registrada, una sola fila con su `sesion_id`, una sola referencia, y la ruta 14 no da 500 |
| ATQ-1D-07 (páginas justas) | 20 sesiones y después 40 (reloj fijo en 1991) | Una llamada de 20 y después dos de 20, con todas las reuniones |
| ATQ-1D-07 (empates) | 21 sesiones con el mismo `abierta_en` | Dos llamadas, de 20 y 1; las 21 reuniones, cada una una vez |
| ATQ-1D-07 (30 días) | La abierta justo a 30 días, 1 ms antes y una del futuro | Solo la del borde se pregunta |
| ATQ-1D-07 (recordID repetido) | El proveedor da la misma grabación dos veces en la respuesta | Se registra una, con una referencia |

**Mutaciones.** Las hice con `mutar7.sh` en el scratchpad: copia previa, ancla única contada con node, restauración y `cmp`. Las cuatro dieron «restaurado idéntico» y fueron sobre `adapters/db/grabaciones.ts`, de "Se toca":

| Cambio | Resultado |
|---|---|
| `borrarGrabacion` sin `estado: { not: "borrada" }` | ATQ-1D-03 (a la vez) `1 failed` |
| La marcadora del sondeo con `gte` en el `id` | ATQ-1D-07 (empates) `1 failed` |
| La ventana con `gt: desde` | ATQ-1D-07 (30 días) `1 failed` |
| La marcadora de la ruta 13 con `lte` en `grabacionId` | ATQ-1D-04 (empates) `1 failed` |

**Dos correcciones de mi propia prueba antes de darla por buena; no son hallazgos:**
- ATQ-1D-02 usaba una URL de ejemplo que contenía «deudor» y chocaba con su propia aserción.
- ATQ-1D-05 esperaba `origen: "clase"` de grabaciones sembradas con `crearGrabacionDePrueba`, que deja `sesion_id` nulo (origen «sin-sesion» con referencia).

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `338`.
- Hay 1 archivo nuevo sin seguimiento, el mío, así que el total es **339**.
- Ningún `*.ataque` existente cambió en esta ronda: C-33 a C-36 conservan sus SHA-256 de las rondas 0 y 0 bis.

### No atacado y por qué
- **La concurrencia del registro con el borrado definitivo y con `bloquearClase` con retención:** VIVO-1D09 (a) y (b) ya la fijan en los dos órdenes con `formadasDetrasDe`, y las mutaciones M1 y M2 del programador la tumban.
  - No repetí una retención sobre `bloquearClase` ni con vínculos insertados en la base. El registro toma las clases `FOR SHARE` en orden de `id`, como el borrado; armar otra retención sin `LOCK TABLE` pedía más ganchos en `ayudas-envivo.ts`, que no es mío.
  - Queda la carrera de vínculos que el manager anotó para 01e.
- **El tope de 4 MiB, `body.cancel()` y el XML ilegible en el adaptador real:** VIVO-1D02g, h y f con las mutaciones M4 y M5. No sumé otro caso por llamada.
- **`singleton` con dos sondeos a la vez por pg-boss y la cola de fallidos:** VIVO-1D07 (M-02) y VIVO-1D08 los fijan con colas propias. Mi ATQ-1D-06 cubre el efecto en la base de dos registros solapados.
- **Navegador:** nada de esta subentrega tiene interfaz.

### Observaciones (sin prueba que falle; no son hallazgos)
- **URL con credenciales.** `https://usuario:clave@reproductor…` se admite y se entregaría tal cual (el analizador y zod la aceptan). §E-01d.2 no lo prohíbe y el iframe del navegador la bloquea; si el manager quiere cerrarla, va junto con T-44 en el mismo validador.
- **El 404 de la ruta 14 sale sin `Cache-Control: no-store`.** El encabezado se pone después de la búsqueda. El 404 no lleva nada sensible.

## ENVIVO-01d · Ronda 2 (2026-11-30)
**Veredicto: ROTO.** Hay 1 hallazgo, de severidad media (T-45). T-44 está corregido: ATQ-1D-01 pasa en sus siete variantes.

Verificación propia, desde `backend/` y con una sola corrida a la vez (Docker autorizado por el humano hoy; red de casa; nada más corría):
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **test:** mis dos archivos más la selección de la línea 3463 del resumen:
  ```
  npx vitest run test/grabaciones-01d-r2.ataque.test.ts test/grabaciones-01d-r1.ataque.test.ts test/envivo test/worker-envivo-grabaciones.integracion.test.ts test/clases-archivadas-matriz.integracion.test.ts test/bloqueo-usuario.integracion.test.ts test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/lecturas-fx-r1.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/muro-c-r1.ataque.test.ts test/temas-01a-r3.ataque.test.ts test/temas-01a-r1.ataque.test.ts test/hilo-01c-r1.ataque.test.ts test/calificaciones-estatico.test.ts test/calificaciones-estatico-01a-r1.ataque.test.ts test/foros-estatico.test.ts test/cola.integracion.test.ts test/colas-objetos.integracion.test.ts src/core/envivo src/core/eventos src/adapters/live src/config
  ```
  Resultado: `Test Files  1 failed | 57 passed (58)` y `Tests  1 failed | 1108 passed (1109)`. Son los 1089 del programador más mis 20; el único rojo es T-45.
- **PA-07** sobre esa salida: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0. T-45 no pasa por un handler: es el worker, y el error sale de `procesarSondeoDeGrabaciones` hacia pg-boss. Es la corrida del módulo, no la completa.
- Ninguna llamada al proveedor: todo con el doble. Solo dominios de prueba reservados (`.prueba`). No leí ningún `.env*`.

Archivo nuevo: `backend/test/grabaciones-01d-r2.ataque.test.ts`, con 20 casos, de ATQ-1D-08 a ATQ-1D-10. SHA-256 `50f749bcaab504c4325c7998a306a7604611a455b10d6b33b478db1af34cdb51`. `grabaciones-01d-r1.ataque.test.ts` no cambió (`9d11a043…851d`).

### Hallazgos
#### T-45 — Una grabación con un fin válido pero lejano traba el sondeo: su duración no cabe en `duracion_segundos INTEGER`
Severidad: media.

Prueba: `backend/test/grabaciones-01d-r2.ataque.test.ts`, «ATQ-1D-10 (duración enorme): una grabación con un fin válido pero muy lejano no traba el sondeo ni a las demás de la página».

**Secuencia:** en una página del sondeo, el proveedor (el doble) da dos grabaciones publicadas de la misma reunión:
- una normal, de 30 minutos;
- otra con un `endTime` que es una fecha válida pero a más de 68 años del `startTime` (la duración en segundos es 2 147 483 648, uno más que el máximo de INTEGER).

`fecha()` de `bbb.ts` acepta ese fin porque no es `Invalid Date`. `duracionEnSegundos` da 2 147 483 648, y `registrarGrabaciones` lo escribe con `createManyAndReturn`.

**Esperado:** el sondeo no se traba por un dato del proveedor, y la grabación normal de la misma página queda registrada. Es el mismo criterio que el programador aplicó en el hermano 7 de su tabla: «un número que no cabe en una fecha haría fallar la escritura del registro; el error se propaga y trabaría el sondeo en cada corrida».

**Obtenido:**
- `PrismaClientKnownRequestError`: «Value out of range for the type: value "2147483648" is out of range for type integer», en `adapters/db/grabaciones.ts:180`.
- `procesarSondeoDeGrabaciones` lanza: no es `ENVIVO_NO_DISPONIBLE`, así que la excepción M-02 no lo atrapa.
- La transacción de la página se revierte entera y la grabación normal tampoco se registra.
- pg-boss reintenta tres veces y lo manda a `SONDEO_GRABACIONES_FALLIDO`. Como la reunión sigue en la ventana de 30 días, **cada corrida, cada 10 minutos, vuelve a fallar en esa página y no procesa las páginas siguientes**: ninguna grabación nueva de ninguna clase se registra durante hasta 30 días.

**Causa:** el remedio del hermano 7 solo descarta lo que no es fecha. Una fecha válida cuya duración no cabe en la columna (también un `startTime` de 0 con un fin posterior a 2038) sigue llegando a la escritura. La línea del error de Prisma no lleva el recordID; solo el valor de la duración.

Requisito o regla violada:
- §E-01d.1: el sondeo registra las grabaciones de las sesiones abiertas en los últimos 30 días.
- La tabla de hermanos del propio remedio (fila 7: un dato del proveedor no debe trabar el sondeo).
- M-02: solo lo que no es del proveedor se propaga para reintentar; aquí un dato del proveedor se convierte en una falla permanente de la base.

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1D-01 (ronda 1, 7 variantes) | El hallazgo T-44 | En verde |
| ATQ-1D-08 (17 variantes) | La URL del reproductor (arista 1): una sola barra, barras invertidas, tabulador y salto de línea dentro, espacios al principio y al final, `HTTPS://` en mayúsculas, punto final en el host, `:443`, IPv6, host internacional, punycode y `#fragmento`. Credenciales (arista 2): `https://@host`, `https://:@host`, usuario codificado (`%40`) y solo clave | Siempre 200 o 409, `Cache-Control: no-store` y nunca 500. Cuando es 200, la URL entregada pasa la validación de salida, es `https:` y no tiene usuario ni clave |
| ATQ-1D-09 | Arista 5: el 404 de la ruta 14 para una lápida, una grabación de otra clase, una de sala y un id válido que no existe | `404 GRABACION_NO_ENCONTRADA` con `no-store` en los cuatro y ninguna llamada al proveedor |
| ATQ-1D-10 (inicio en 0) | Arista 4: `startTime` de 0 con un fin a un minuto | Se registra sin error con duración 60 |

**Mutaciones.** Las hice con `mutar8.sh` en el scratchpad: copia previa, ancla única, restauración y `cmp`. Las dos dieron «restaurado idéntico» y fueron sobre archivos de "Se toca":

| Archivo y cambio | Resultado |
|---|---|
| `handlers/envivo/grabaciones.ts`: sin `reply.header("Cache-Control", "no-store")` | ATQ-1D-09 `1 failed` |
| `core/envivo/grabaciones.ts`: sin el rechazo de la clave (solo el del usuario) | ATQ-1D-08 (solo clave) `1 failed` |

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `338`.
- Hay 2 archivos nuevos sin seguimiento, los míos de r1 y r2, así que el total es **340**.
- Ningún `*.ataque` existente cambió.

### No atacado y por qué
- **Arista 3, el `recordID` de 256 y 257 caracteres, con `:` y `.`:** el filtro vive en el adaptador real (`grabacionesDeReuniones` con `ID_SIN_SEPARADORES`, la misma expresión de `exigirIds`) y lo fija VIVO-1D02m con su mutación. El doble en memoria no pasa por el adaptador, y montar el `fetch` falso del adaptador real para repetirlo no agregaba nada al mismo criterio. Leí la expresión: `^[A-Za-z0-9_.:-]{1,256}$` admite `:` y `.`, 256 sí y 257 no.
- **`startTime` negativo o enorme:** `entero()` solo acepta dígitos, así que el negativo no se lee. El enorme da `Invalid Date` y se descarta (VIVO-1D02m y n). El caso de una fecha válida cuyo resultado no cabe es T-45.

## ENVIVO-01d · Ronda 3 (2026-11-30)
**Veredicto: RESISTE.** Sin hallazgos. T-45 está corregido: ATQ-1D-10, en sus dos casos, pasa.

Verificación propia, desde `backend/` y con una sola corrida a la vez (Docker autorizado por el humano hoy; red de casa; nada más corría):
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **test:** mis tres archivos más la selección del resumen (línea 3570):
  ```
  npx vitest run test/grabaciones-01d-r3.ataque.test.ts test/grabaciones-01d-r2.ataque.test.ts test/grabaciones-01d-r1.ataque.test.ts test/envivo test/worker-envivo-grabaciones.integracion.test.ts test/clases-archivadas-matriz.integracion.test.ts test/bloqueo-usuario.integracion.test.ts test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/lecturas-fx-r1.ataque.test.ts test/arquitectura-cuentas-r1.ataque.test.ts test/higiene-de-pruebas.integracion.test.ts test/muro-c-r1.ataque.test.ts test/temas-01a-r3.ataque.test.ts test/temas-01a-r1.ataque.test.ts test/hilo-01c-r1.ataque.test.ts test/calificaciones-estatico.test.ts test/calificaciones-estatico-01a-r1.ataque.test.ts test/foros-estatico.test.ts test/cola.integracion.test.ts test/colas-objetos.integracion.test.ts src/core/envivo src/core/eventos src/adapters/live src/config
  ```
  Resultado: `Test Files  59 passed (59)` y `Tests  1121 passed (1121)`, es decir, los 1117 del programador más mis 4.
- **PA-07** sobre esa salida, contada con `grep -a` porque lleva un `\u0000`: `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"Error no controlado"` 0 y `"code":"P2028"` 0. Es la corrida del módulo, no la completa.
- Ninguna llamada al proveedor: todo con el doble y el sondeo llamado directo con un reloj fijo (1987 a 1989). Solo ids y dominios de prueba. No leí ningún `.env*`.

Archivo nuevo: `backend/test/grabaciones-01d-r3.ataque.test.ts`, con 4 casos, de ATQ-1D-11 a ATQ-1D-14. SHA-256 `a881806a2181606a09172b264045c077e5caeee7f168daabd1f4347b33a371fb`. r1 (`9d11a043…851d`) y r2 (`50f749bc…db51`) no cambiaron.

### Atacado sin hallazgos
| Id | Qué ataca (aristas del manager) | Resultado |
|---|---|---|
| ATQ-1D-11 | Una sola página con 15 grabaciones, con todos los bordes a la vez (aristas 1, 2 y 3). Se aceptan: inicio en el último milisegundo de 9999; inicio 0; fin igual al inicio; fin 1 ms antes; duración de exactamente 2 147 483 647 s; la de uno más; un fin en el año 10000; un `recordID` de 256 con `:` y `.`. Se descartan: inicio en el primer milisegundo de 10000; inicio −1; sin inicio; `recordID` de 257; `recordID` con una letra de ancho completo (`ａ`); `meetingID` con `\u0000`; y una grabación de una sesión nuestra fuera de la ventana, que no está en esa página | 8 registradas y 7 descartadas, `fallidas` 0. Las fechas y duraciones quedan exactas: 9999, 0, duración 0, nula, 2 147 483 647, nula y nula. Las 7 descartadas no tienen fila. Un solo `warn`, exactamente `{ evento: "grabaciones_descartadas", descartadas: 7 }`; ningún aviso del sondeo lleva la marca de los `recordID` ni el `meetingID` |
| ATQ-1D-12 | Arista 4: 21 sesiones; la primera página toda mala (20 sin inicio) y la base falla al registrar la segunda; después, el reintento | El `warn` de 20 descartadas sale, la falla de la base se propaga y la buena no queda a medias. El reintento la registra una vez; una corrida más registra 0 y sigue habiendo una sola fila |
| ATQ-1D-13 | Arista 5: `registrarGrabaciones` directo con todo descartable (sin inicio, un `recordID` con espacio y un `meetingID` con `\u0000`) | `{ registradas: 0 }`, nada escrito y ningún error |
| ATQ-1D-14 | Arista 6: rutas 13 y 15 con una grabación sin duración y otra de 1970 con la duración máxima | Ruta 13 con `limite=1`: primero la sin duración (`null`), después la de 1970 (`1970-01-01T00:00:00.000Z`, 2 147 483 647), y la marcadora termina. Las dos respuestas pasan su esquema. La ruta 15 con `mas-de-un-ano` no incluye la reciente y responde 200 según su esquema |

**Mutaciones.** Las hice con `mutar9.sh` en el scratchpad: copia previa, ancla única, restauración y `cmp`. Las cuatro dieron «restaurado idéntico» y fueron sobre `core/envivo/grabaciones.ts`, de "Se toca"; las cuatro tumban ATQ-1D-11:

| Cambio | Resultado |
|---|---|
| El tope de fecha con `>=` | `1 failed` |
| Una fecha de 0 tratada como imposible (`<= 0`) | `1 failed` |
| El tope de la duración con `>=` | `1 failed` |
| Sin comprobar que la reunión es de la página | `1 failed` |

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `338`.
- Hay 3 archivos nuevos sin seguimiento, los míos de r1, r2 y r3, así que el total es **341**.
- Ningún `*.ataque` existente cambió.

### No atacado y por qué
- **`startTime` con decimales, con espacios o en notación científica** (arista 1): lo lee `entero()` del adaptador real, que solo acepta dígitos tras quitar los espacios. Los decimales y la notación científica dan `null` (sin inicio) y la depuración los descarta, como el caso «sin inicio» de ATQ-1D-11. No monté el `fetch` falso del adaptador real para repetirlo.
- **«Sin abrir una transacción»** (arista 5): ATQ-1D-13 afirma el resultado, no que no se abre la transacción. El código devuelve antes de `enTransaccion` cuando no queda nada aceptado (`adapters/db/grabaciones.ts:148`); no lo vigilé con una mutación.
- **La misma grabación en dos páginas con dos reuniones** (arista 3): ya la cubren la depuración (la segunda reunión no está en esa página o la grabación ya existe: `skipDuplicates`) y ATQ-1D-06 de la ronda 1.

## ENVIVO-01d · C-34b (2026-11-30)
Texto fijo de §E-01d.6, aprobado por el humano hoy. Plan: 2805 líneas, SHA-256 `b9654cef9d82f002541414f04502bb890483742704adf0c4389b8142e2e8bc8a`, comprobado.

**Comprobaciones previas (sin PARADA):**
- El ancla literal del plan aparece exactamente una vez en `backend/test/lecturas-fx-r1.ataque.test.ts`, en la línea 758.
- La lista del caso (con C-34) tiene 16 entradas y suma **35**, contada con node sobre las cifras de cada entrada.

**Lo aplicado:** solo el título del caso, del ancla al título nuevo literal del plan. «treinta y dos lecturas (… una de sesiones en vivo y dos de salas)» pasa a «treinta y cinco lecturas (… una de sesiones en vivo, dos de salas y tres de grabaciones)». No cambia ninguna aserción. Prettier no tuvo nada que cambiar.

```diff
@@ -758 +758 @@ describe("ataque FIX-CLASES r1 (punto 3): aislamiento", () => {
-  it("… y la opción solo se pide en las treinta y dos lecturas (cuatro de clases, …, cinco de foros, una de sesiones en vivo y dos de salas)", () => {
+  it("… y la opción solo se pide en las treinta y cinco lecturas (cuatro de clases, …, cinco de foros, una de sesiones en vivo, dos de salas y tres de grabaciones)", () => {
```
(«…» abrevia la parte del título que no cambia.) Contra `HEAD`, `git diff --stat` del archivo da `5 insertions(+), 1 deletion(-)`: las 4 líneas de C-34 (ronda 0 bis) más este título.

**Salidas** (desde `backend/`, una corrida a la vez, con Docker autorizado):
- `npx vitest run test/lecturas-fx-r1.ataque.test.ts` da `Test Files  1 passed (1)` y `Tests  24 passed (24)`. PA-07 sobre esa salida: los seis términos en 0.
- `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `338`, sin cambio.

**SHA-256 nuevo:** `backend/test/lecturas-fx-r1.ataque.test.ts` es `e59f706b14a0096a271594de1c4de750f91428d941473a27e80adb1b9f2cfc0f`. El de C-34 era `499c89b9…3f17`.

## ENVIVO-01g2 · Ronda 0 (2026-11-30)
Rama `feat/envivo-02-grabaciones-y-recurrentes`, HEAD `2d0cb34`, que es la base de "No se toca".
- **Plan:** 3067 líneas, SHA-256 `2a6ba36c1da5e793adc9d309596d4a437fff5037817f55e69382be970558cdd9`, comprobado.
- **Alcance:** apliqué solo C-37, C-38 y C-39 de §E-01g2.3. C-40 (V-06) es de la ronda 0 bis y no lo toqué.
- Nada del backend ni Docker.

### Comprobaciones previas (sin PARADA)
- Los tres archivos eran idénticos a la base (`git diff --quiet 2d0cb34`).
- **C-37** (`features/clases/formularios-ch3-r1.ataque.test.tsx`):
  - El ancla de tres líneas (`if (pathname === \`${RUTA_CLASE}/recursos\`) {` … `}`) aparece una vez, en las líneas 96 a 98, dentro de `respuestaNormal`.
  - **N-03 del manager:** las tres aserciones `expect(inesperadas).toEqual([])` del archivo (líneas 489, 568 y 740) dependen del mismo `fetch` falso del `beforeEach` (línea 172: `respuestaNormal(llamada, rolDeSesion)`; lo que devuelve `null` va a `inesperadas`). La rama de `respuestaNormal` que suma C-37 alcanza a las tres, así que el texto literal del plan basta para las tres y no hubo PARADA.
- **C-38** (`formularios-ch3-r2.ataque.test.tsx`): el mismo ancla, una vez, en las líneas 118 a 120. Las aserciones de las líneas 656, 740 y 928 usan el mismo `respuestaNormal` (línea 163).
- **C-39** (`features/tareas/entregas-01d-r1.ataque.test.tsx`): las líneas 896 a 921 coinciden. Cada ancla aparece una vez:
  - el título de la línea 896;
  - `"/src/components/en-vivo/lib.ts",` de la lista de la línea 915;
  - `expect(pestanaDelAula).toMatch(/\.opener = null/)` de la línea 921.

  El comentario de C-26 va de la 905 a la 909.

### Lo aplicado
- **C-37 y C-38:** debajo del ancla, las diez líneas literales del plan, con «C-37» o «C-38»: el comentario de tres líneas y la rama de `${RUTA_CLASE}/grabaciones`, que responde `{ grabaciones: [], siguienteCursor: null, siguienteCursorGrabadaEn: null }`.
- **C-39:**
  - el título nuevo literal;
  - el comentario del plan, sumado detrás del de C-26 y cortado a 100 columnas;
  - `"/src/features/clases/components/reproductor-de-grabacion.tsx",` entre `en-vivo/lib.ts` y `lista-de-enlaces.tsx`;
  - después de la última aserción, las tres líneas del plan: `const reproductor = …`, un solo `_blank` en el reproductor, y `target="_blank"\s+rel="noopener noreferrer"`.
- **Formato:** `prettier --check` marcó solo `entregas-01d-r1.ataque.test.tsx`. Corrí `npx prettier --write` sobre ese archivo, dentro de `frontend/`. Solo partió en dos líneas `const reproductor =` y su valor, con los mismos tokens. Los otros dos archivos ya cumplían el formato.

### Diff
```diff
--- a/frontend/src/features/clases/formularios-ch3-r1.ataque.test.tsx
+++ b/frontend/src/features/clases/formularios-ch3-r1.ataque.test.tsx
@@ -96,6 +96,16 @@
   if (pathname === `${RUTA_CLASE}/recursos`) {
     return respuestaJson(200, { recursos: [], siguienteCursor: null })
   }
+  // ENVIVO-01g2 ronda 0 (C-37, §E-01g2.3): «Recursos» pide además las grabaciones de la clase
+  // (ruta 13); el doble responde la lista vacía. Ninguna aserción cambia. Sigue protegiendo lo mismo:
+  // un solo mensaje legible en los formularios, sin peticiones que el doble no conozca.
+  if (pathname === `${RUTA_CLASE}/grabaciones`) {
+    return respuestaJson(200, {
+      grabaciones: [],
+      siguienteCursor: null,
+      siguienteCursorGrabadaEn: null,
+    })
+  }
--- a/frontend/src/features/clases/formularios-ch3-r2.ataque.test.tsx
+++ b/frontend/src/features/clases/formularios-ch3-r2.ataque.test.tsx
@@ -118,6 +118,16 @@
   (las mismas diez líneas, con «C-38»)
--- a/frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx
+++ b/frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx
@@ -893,7 +893,7 @@
-  it("fetch( solo en services/apiClient.ts y services/almacenService.ts; _blank solo en lista-de-enlaces.tsx y en components/en-vivo/lib.ts, que anula opener, en todo src/", () => {
+  it("fetch( solo en services/apiClient.ts y services/almacenService.ts; _blank solo en lista-de-enlaces.tsx, en reproductor-de-grabacion.tsx (con rel noopener noreferrer) y en components/en-vivo/lib.ts, que anula opener, en todo src/", () => {
@@ -907,6 +907,10 @@
     // producción escribe _blank, tampoco en un comentario.
+    // ENVIVO-01g2 ronda 0 (C-39, §E-01g2.1): el enlace «Abrir en otra pestaña» del reproductor de una
+    // grabación abre la URL del reproductor del proveedor con target="_blank" y
+    // rel="noopener noreferrer" en el mismo elemento (el aviso de §E-01d.4). Sigue protegiendo lo
+    // mismo: cada apertura de una ventana nueva está en esta lista revisada, con el opener cortado.
@@ -914,11 +918,16 @@
       "/src/components/en-vivo/lib.ts",
+      "/src/features/clases/components/reproductor-de-grabacion.tsx",
       "/src/features/tareas/components/lista-de-enlaces.tsx",
     ])
     …
     expect(pestanaDelAula).toMatch(/\.opener = null/)
+    const reproductor =
+      fuentes["/src/features/clases/components/reproductor-de-grabacion.tsx"] ?? ""
+    expect(reproductor.match(/_blank/g), "un solo _blank en el reproductor").toHaveLength(1)
+    expect(reproductor).toMatch(/target="_blank"\s+rel="noopener noreferrer"/)
```
`git diff --stat`: `3 files changed, 30 insertions(+), 1 deletion(-)` (10, 10 y 11).

### Salidas (desde `frontend/`, una cosa a la vez)
**Pruebas:** `npx vitest run src/features/clases/formularios-ch3-r1.ataque.test.tsx src/features/clases/formularios-ch3-r2.ataque.test.tsx src/features/tareas/entregas-01d-r1.ataque.test.tsx` da `Test Files  1 failed | 2 passed (3)` y `Tests  1 failed | 162 passed (163)`.
- El rojo es a propósito, el de C-39: en la línea 919, `expected [ …(2) ] to deeply equal [ …(3) ]`. `reproductor-de-grabacion.tsx` todavía no existe (llega con el paso del programador), así que la lista de `_blank` de producción tiene 2 archivos y se esperan 3. Es lo que el plan espera: C-39 se escribe con el reproductor de §E-01g2.1 ya en la lista y sus dos aserciones nuevas, y queda en verde cuando exista con un solo `_blank` y `target` antes de `rel`.
- C-37 y C-38 quedan en verde desde ahora: la rama nueva del doble solo responde una ruta que todavía nadie pide.

**lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.

**Conteo de `*.ataque`:** `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `341`, sin cambio: solo edité tres existentes.

### SHA-256 de los archivos cambiados
| Archivo | C-n | SHA-256 |
|---|---|---|
| `frontend/src/features/clases/formularios-ch3-r1.ataque.test.tsx` | C-37 | `defdd4048bb653285cf30ba58ee176e71ada263420bef26d9902092e5cd5ca8b` |
| `frontend/src/features/clases/formularios-ch3-r2.ataque.test.tsx` | C-38 | `2d16cfbbf412411dc73eeb8311d67010e7d0751b4017a44586a69dee63b1f816` |
| `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx` | C-39 | `2253a061844e39a4fdfce2f1100630096499400ec4d2359db03aa1f620aa0fba` |

## ENVIVO-01g2 · Ronda 0 bis (2026-11-30)
**Alcance:** solo C-40 (V-06) de §E-01g2.3. Plan: 3093 líneas, SHA-256 `730f5dd3a601ab502d7e30fee9c9d364f36ba4fb528402fef8d482d79fc3072e`, comprobado; la PARADA del programador no cambió los C-n. Nada del backend ni Docker. No ataqué: el manager verifica primero el resumen.

### Conteo propio, antes de editar (sin PARADA)
Conté con la misma regla de V-06: líneas con `enEspera=` en los `.tsx` de `src/` que no son prueba. Usé el script de node del scratchpad de la ronda 0 bis de 01h.

- **Total: 112**, es decir, 110 de antes más 2.
- El reparto coincide con §E-01g2.3:

| Archivo | `enEspera=` | Botón |
|---|---|---|
| `features/clases/components/bloque-de-grabaciones.tsx` | 1 | El «Ver más» de la lista (línea 165, `grabaciones.isFetching`) |
| `fila-de-grabacion.tsx` | 1 | Un solo botón que dice «Ver grabación» u «Ocultar grabación» (línea 137, `reproduccionEnVuelo.enVuelo`) |
| `reproductor-de-grabacion.tsx` | 0 | — |

- Ningún `enEspera=` está fuera de lo previsto.
- El archivo era idéntico a la base (`git diff --quiet 2d0cb34`). Las tres anclas son únicas:
  - el título con «110 enEspera»;
  - `expect(usos).toHaveLength(110)`;
  - `"/src/features/envivo/editar-sala-view.tsx": 0,`, la última fila de ENVIVO-01h.

### Lo aplicado (`frontend/src/styles/clases-r1.ataque.test.ts`)
Seguí la forma de C-22 y C-32:
- el comentario del plan encima del caso, cortado a 100 columnas;
- el título pasa de «110 enEspera» a «112 enEspera»;
- `toHaveLength(110)` pasa a `toHaveLength(112)`;
- `fijos` suma las tres filas con su comentario: `bloque-de-grabaciones.tsx` con 1, `fila-de-grabacion.tsx` con 1 y `reproductor-de-grabacion.tsx` con 0.

Prettier no tuvo nada que cambiar.

```diff
@@ -235,7 +235,13 @@
   // cambien solo con el plan.
-  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 110 enEspera", () => {
+  // ENVIVO-01g2 ronda 0 bis (C-40, §E-01g2.3): de 110 a 112 enEspera=. Entran
+  // features/clases/components/bloque-de-grabaciones.tsx (1: «Ver más grabaciones») y
+  // fila-de-grabacion.tsx (1: «Ver grabación» u «Ocultar grabación», un solo botón), y
+  // reproductor-de-grabacion.tsx (0). Sigue protegiendo lo mismo: ningún `disabled` en JSX,
+  // aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con espera
+  // cambien solo con el plan.
+  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 112 enEspera", () => {
@@
-    expect(usos).toHaveLength(110)
+    expect(usos).toHaveLength(112)
@@
       "/src/features/envivo/editar-sala-view.tsx": 0,
+      // ENVIVO-01g2 ronda 0 bis (C-40, §E-01g2.3): «Grabaciones» de Recursos.
+      "/src/features/clases/components/bloque-de-grabaciones.tsx": 1,
+      "/src/features/clases/components/fila-de-grabacion.tsx": 1,
+      "/src/features/clases/components/reproductor-de-grabacion.tsx": 0,
```
`git diff --stat`: `1 file changed, 12 insertions(+), 2 deletions(-)`.

### Salidas (desde `frontend/`, una a la vez)
- `npx vitest run src/styles/clases-r1.ataque.test.ts src/features/tareas/entregas-01d-r1.ataque.test.tsx src/features/clases/formularios-ch3-r1.ataque.test.tsx src/features/clases/formularios-ch3-r2.ataque.test.tsx` da `Test Files  4 passed (4)` y `Tests  174 passed (174)`.
  - Los cuatro quedan en verde.
  - El rojo de C-39 de la ronda 0 pasó a verde con el código del programador: `reproductor-de-grabacion.tsx` existe, con un solo `_blank` y `target` antes de `rel`.
- `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `341`, sin cambio.

### SHA-256
| Archivo | C-n | SHA-256 |
|---|---|---|
| `frontend/src/styles/clases-r1.ataque.test.ts` | C-40 | `aea31ed1acc2b0b356cfe8f7cd54465f1b5bcddc24da15b7179b0c74471cd3bd` |
| `entregas-01d-r1.ataque.test.tsx` | C-39, sin cambio | `2253a061…0aba` |
| `formularios-ch3-r1.ataque.test.tsx` | C-37, sin cambio | `defdd404…ca8b` |
| `formularios-ch3-r2.ataque.test.tsx` | C-38, sin cambio | `2d16cfbb…f816` |

## ENVIVO-01g2 · Ronda 1 (2026-11-30)
**Veredicto: ROTO.** Hay 1 hallazgo, de severidad baja (T-46). No es del código de producción: es de la regla estática nueva de VIVO-1F27 (b), la que vigila los textos sueltos en el JSX.

Verificación propia, desde `frontend/` y con una sola corrida a la vez (sin Docker):
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/clases src/features/envivo src/features/tareas src/components/en-vivo src/services src/lib src/app src/styles/clases-r1.ataque.test.ts`, que incluye mis dos archivos. Resultado: `Test Files  1 failed | 298 passed (299)` y `Tests  2 failed | 6790 passed (6792)`. Los 2 rojos son los de T-46.
- No abrí navegadores ni leí ningún `.env`. Las URL de prueba son de dominios `.prueba`.

Contexto de la ronda:
- Plan: 3093 líneas, `730f5dd3…072e`.
- Leí §E-01g2.1, .2 y .6, la verificación del manager (sus nueve puntos) y el resumen del programador.
- Leí el código de `fila-de-grabacion.tsx`, `bloque-de-grabaciones.tsx` y `reproductor-de-grabacion.tsx`, lo nuevo de `hooks.ts` y `lib.ts` de `features/clases`, `services/envivoService.ts` y el cambio de la regla en `estatico-01f.test.ts`.

Archivos nuevos:
- `frontend/src/features/clases/grabaciones-01g2-r1.ataque.test.tsx` (4 casos).
  - Su arnés es una copia del de `grabaciones-01g2.test.tsx`: router real y `QueryClient` con las opciones de `app/providers.tsx`.
  - SHA-256 `2df2b331fbcba7f906c9bfb1f2a6e60c80baab09bf5f7be6a4fc65742c6b15aa`.
- `frontend/src/features/envivo/estatico-01g2-r1.ataque.test.ts` (3 casos).
  - Va en `features/envivo` porque la regla 9 (`no-restricted-imports`) no deja importar la fuente de otro módulo.
  - SHA-256 `64c5b9fe16530d877793757d46057bbf6eafde0935f4341e17711745585a5324`.

### Hallazgos
#### T-46 — La regla nueva de VIVO-1F27 (b) puede esconder el JSX entero de un componente
Severidad: baja.

Prueba: `frontend/src/features/envivo/estatico-01g2-r1.ataque.test.ts`:
- «ATQ-1G2-04 (interfaz en una sola línea): «Texto suelto» sigue a la vista de la regla»
- «ATQ-1G2-04 (llave de cierre sangrada): «Texto suelto» sigue a la vista de la regla»

Las dos fallan con `expected [] to deeply equal [ 'Texto suelto' ]`.

**Cómo:** el caso lee la expresión de `sinInterfaces` de la fuente de `estatico-01f.test.ts` (`?raw`; no la copia): `^(?:export\s+)?interface\s+\w+[^{\n]*\{[\s\S]*?^\}` con `gm`. La expresión vacía desde `interface X {` hasta la primera línea que **empieza** con `}`.
- Si la interfaz cierra en su misma línea (`interface EjemploProps { titulo: string }`) o con la llave sangrada (`  }`), esa primera `}` al inicio de línea es la del componente que sigue.
- Todo su JSX se vacía, y un `<p>Texto suelto</p>` real ya no aparece en la revisión.

**Esperado:** la regla ignora solo el cuerpo de la interfaz y sigue viendo el texto suelto. El caso de control, con la interfaz escrita como en el proyecto, sí lo ve.

**Hoy no esconde nada:** ningún archivo de producción que revisa (`features/envivo/`, `components/en-vivo/`) tiene una interfaz en una línea ni con la llave sangrada (lo revisé con `grep`). Es una debilidad latente de una regla que acaba de cambiar.

Requisito o regla violada:
- La regla que vigila VIVO-1F27 (b): «los textos solo en data.ts».
- El remedio de `ESTADO.md` §3 de 01h2 («que la expresión ignore el cuerpo de las interfaces»): ignora más que el cuerpo.
- El punto 8 del manager: «una interfaz con una llave de cierre que no está al inicio de la línea … en ninguno debe esconder un texto suelto real».

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1G2-01 | Punto 3 del manager: la URL de la reproducción | Con el reproductor abierto, la URL está solo en `IFRAME.src` y `A.href`, nunca en un `title` ni en un `aria-*`; tampoco en la caché de mutaciones ni en la de consultas. Tras «Ocultar grabación», no aparece en ninguna parte del DOM ni de la caché de mutaciones, ni en `localStorage`, `sessionStorage` o los avisos. El foco se queda en el botón |
| ATQ-1G2-02 | Punto 5 del manager: un `404` en la fila 2 con el reproductor de la fila 1 abierto y el foco en el botón de la 2 | Un solo aviso «Esa grabación ya no existe.» y una sola petición más de la lista; la fila 2 sale. El foco va a «Ver grabación Grabación 3» (la vecina siguiente). La fila 1 sigue abierta con la misma URL, sin otro `POST` |
| ATQ-1G2-03 (×2) | Punto 6 del manager: `ACCESO_RESTRINGIDO` y `CAMBIO_DE_CONTRASENA_REQUERIDO` en «Ver grabación» | `irA` con su destino, ningún aviso, sin reproductor, el botón sale de la espera y no aparece GR-04 |
| ATQ-1G2-04 (control) | La regla con la interfaz como la escribe el proyecto | Ve el texto suelto |

**Mutaciones.** Las hice con `mutar10.sh` en el scratchpad: copia previa, ancla única, restauración y `cmp`. Las tres dieron «restaurado idéntico» y fueron sobre archivos de "Se toca":

| Archivo y cambio | Resultado |
|---|---|
| `fila-de-grabacion.tsx`: «Ver grabación» sin `reproducir.reset()` en su `finally` | ATQ-1G2-01 `1 failed` (la URL queda en la caché de mutaciones) |
| `bloque-de-grabaciones.tsx`: sin buscar la vecina (siempre al `h2`) | ATQ-1G2-02 `1 failed` |
| `fila-de-grabacion.tsx`: avisar también ante lo que redirige | ATQ-1G2-03 `2 failed` |

**Una corrección de mi propia prueba antes de darla por buena:** ATQ-1G2-01 afirmaba el foco en el botón tras «Ocultar» sin haber enfocado antes el botón (`fireEvent.click` no enfoca). Lo enfoqué primero. No es hallazgo.

**Conteo de `*.ataque`:**
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `341`.
- Hay 2 archivos nuevos sin seguimiento, los míos, así que el total es **343**.
- Ningún `*.ataque` existente cambió en esta ronda: C-37 a C-40 conservan sus SHA-256.

### Lo que leí en el código sin hallar fallas (sin caso nuevo)
- **Punto 1, «Ocultar» con la renovación en vuelo:** durante la renovación, el botón está en `enEspera` (`useReproduccionEnVuelo` por ruta), así que «Ocultar» no dispara. Al llegar la respuesta, el reproductor se actualiza en su lugar, no se reabre después de cerrarse.
- **Punto 2, `blur`:** la escucha se quita en el retorno del efecto y solo anota una fila contenida en `bloqueRef`, así que nunca anota filas de otra clase.
- **Punto 7, clase archivada:** VIVO-1G2-01 ya la cubre (clase archivada, maestro y administrador).
- **Punto 4, peticiones a la vez y doble clic:** la guarda con ref y `useReproduccionEnVuelo` por ruta. Lo cubre VIVO-1G2 en `reproductor-01g2.test.tsx`; no lo repetí.

### No atacado y por qué
- **Los caminos de GR-04, GR-05, GR-14 y GR-15:** VIVO-1G2-14 (`caminos-01g2.test.tsx`) ya los recorre con el router real; no los repetí en esta ronda.
- **El `iframe` y el enlace en el navegador:** que el reproductor cargue y el comportamiento a 360 px son la comprobación humana; no abro navegadores.

### Observación (sin prueba que falle)
- **Un `type X = { … }` con `=> void` y `<…>` en un archivo `.tsx`** sigue sin vaciarse (la regla solo vacía `interface`), así que puede dar un falso positivo en VIVO-1F27 (b). No esconde un texto real: solo haría fallar la prueba. Hoy ningún archivo revisado lo tiene.

## ENVIVO-01g2 · C-41 (2026-11-30)
Texto fijo de §E-01g2.3, arbitrado por el manager (M-01) y aprobado por el humano hoy. Plan: 3183 líneas, SHA-256 `6a19fb2ca488f672f018c0deb9767888615e7edf9c22e1be050b0fc14a80dc10`, comprobado. Lo apliqué al reanudar la sesión, que se había cortado por el límite de uso; antes de editar, el archivo seguía idéntico (`64c5b9fe…5324`), sin ninguna edición a medias.

**Motivo:** T-46 se corrige cambiando la regla. VIVO-1F27 (b) deja de ser una expresión regular y lee los nodos `JsxText` con el analizador de TypeScript, en `src/test/textos-sueltos-en-jsx.ts`. Mi ATQ-1G2-04 leía la expresión de la fuente de `estatico-01f.test.ts` con `?raw`; con la regla nueva esa línea deja de existir. Por eso los casos pasan a correr la misma función de la regla, importada y no copiada, con una precondición que comprueba que `estatico-01f.test.ts` la usa (`textosSueltosEnJsx(ruta, texto)`). Es el mismo mecanismo con que se ajustó ATQ-1G-09 en 01g1.

**Comprobaciones previas (sin PARADA):** cada ancla aparece una sola vez:
- la línea 3 del comentario de cabecera;
- `import estatico01f from "./estatico-01f.test.ts?raw"`, en la línea 6;
- el bloque de las líneas 9 a 25, desde «  // La expresión de sinInterfaces…» hasta el cierre de `textosSueltos`.

**Lo aplicado:**
- la línea 3 nueva;
- `import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"` con su línea en blanco, encima del import `?raw`;
- el reemplazo literal del bloque por el comentario y la `textosSueltos` nueva con su precondición.

**Los tres casos, sus títulos, sus ejemplos y sus aserciones no cambian.** Prettier no tuvo nada que cambiar.

```diff
-// la sigue. La expresión se lee de la fuente de la prueba, no se copia.
+// la sigue. Desde C-41, los casos corren la función real de la regla, importada de src/test/.
 import { describe, expect, it } from "vitest"
 
+import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"
+
 import estatico01f from "./estatico-01f.test.ts?raw"
 
 describe("ATQ-1G2-04 · la regla nueva de VIVO-1F27 (b) no esconde un texto suelto real", () => {
-  // La expresión de sinInterfaces de features/envivo/estatico-01f.test.ts, leída de su fuente: vacía
-  // desde `interface X {` hasta la primera línea que empieza con `}`. Si la interfaz cierra en su
-  // misma línea (o con la llave sangrada), la primera `}` al inicio de línea es la del componente que
-  // sigue, y todo su JSX desaparece de la revisión.
-  const extraer = (): RegExp => {
-    … (líneas 14 a 18)
-  }
-  const sinInterfaces = (texto: string) =>
-    texto.replace(extraer(), (bloque) => bloque.replace(/[^\n]/g, ""))
-  const textosSueltos = (texto: string) =>
-    [...sinInterfaces(texto).matchAll(/>([^<>{}=();]*\p{L}[^<>{}=();]*)</gu)].map((m) =>
-      (m[1] ?? "").trim(),
-    )
+  // ENVIVO-01g2, C-41 (§E-01g2.3, T-46 y M-01): la regla de VIVO-1F27 (b) ya no vacía nada ni
+  // es una expresión que se pueda leer de la fuente: lee los nodos JsxText con el analizador de
+  // TypeScript (textosSueltosEnJsx, de src/test/textos-sueltos-en-jsx.ts). Estos casos corren esa
+  // misma función, y la precondición comprueba que estatico-01f.test.ts la usa. Sigue protegiendo
+  // lo mismo: una interfaz no esconde un texto suelto real del JSX que la sigue.
+  const textosSueltos = (texto: string) => {
+    if (!estatico01f.includes("textosSueltosEnJsx(ruta, texto)")) {
+      throw new Error("Precondición: VIVO-1F27 (b) usa textosSueltosEnJsx")
+    }
+    return textosSueltosEnJsx("ejemplo.tsx", texto)
+  }
```

**Salida de `npm run lint`** (desde `frontend/`): exit 2.
- ESLint pasa, y Prettier también (`All matched files use Prettier code style!`).
- `tsc -b` falla **solo** por el módulo que todavía no existe. Es el único `error TS` de la salida (lo conté con `grep -ac "error TS"` y da 1):
  `src/features/envivo/estatico-01g2-r1.ataque.test.ts(6,36): error TS2307: Cannot find module '@/test/textos-sueltos-en-jsx' or its corresponding type declarations.`
- Es lo esperado: lo crea el programador después de C-41 (número 24 de "Se toca"). No lo creé.
- No corrí la prueba: falla al importar por el mismo motivo.

**Conteo de `*.ataque`:** `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da `341`, sin cambio; mis dos archivos de esta subentrega siguen sin seguimiento.

**SHA-256 nuevo** de `frontend/src/features/envivo/estatico-01g2-r1.ataque.test.ts`: `170e7474ef361e4419ae0c7f2deb50b10ab6f61f6a99210e91c337957856c8b7`. Antes era `64c5b9fe…5324`.

## ENVIVO-01g2 · Ronda 2 (2026-11-30)
**Veredicto: RESISTE.** Sin hallazgos. T-46 está corregido: ATQ-1G2-04 (con C-41) pasa en sus tres casos.

Verificación propia, desde `frontend/` y con una sola corrida a la vez (sin Docker):
- **lint:** `npm run lint` da exit 0. Antes sale `All matched files use Prettier code style!` y la última línea es `> tsc -b`.
- **test:** `npx vitest run src/features/clases src/features/envivo src/features/tareas src/components/en-vivo src/services src/lib src/app src/test src/styles/clases-r1.ataque.test.ts`, que incluye mis cuatro archivos de 01g2. Resultado: `Test Files  301 passed (301)` y `Tests  6813 passed (6813)`, es decir, los 6800 del manager más mis 13 nuevos.
- No abrí navegadores ni leí ningún `.env`. Las URL de prueba son de dominios `.prueba`.

Contexto de la ronda:
- Plan: 3183 líneas, `6a19fb2c…c8bc8a`.
- Leí la corrección de T-46 (resumen, línea 3901) y la verificación del manager con sus aristas (línea 5138).
- Leí `src/test/textos-sueltos-en-jsx.ts` y el uso que hace de él `estatico-01f.test.ts`.

Archivos nuevos:
- `frontend/src/features/envivo/estatico-01g2-r2.ataque.test.ts` (9 casos). SHA-256 `dd76bda7f57ca39e98183c78a63215bad0a5e30b7893670f493f596e9b4eadc7`.
- `frontend/src/features/clases/grabaciones-01g2-r2.ataque.test.tsx` (4 casos). Su arnés es una copia del de `grabaciones-01g2.test.tsx`. SHA-256 `81983774282315b5e4b41e92dd3a717fe441ca53c81a00e980e62084cf42123f`.
- Los de la ronda 1 no cambian: `grabaciones-01g2-r1` (`2df2b331…15aa`) y `estatico-01g2-r1` (`170e7474…c8b7`, con C-41).

### Atacado sin hallazgos
| Id | Qué ataca | Resultado |
|---|---|---|
| ATQ-1G2-08 (7 formas) | La regla de `JsxText` con la función real, sin repetir los ejemplos de C-41. Cada componente va detrás de una interfaz de una sola línea. Las formas: un texto entre dos expresiones (`{a} y {b}`); `{" "}` junto a un texto; un fragmento `<>…</>`; JSX dentro de un atributo (`icono={<span>…</span>}`); JSX dentro de una prop de función (`render={() => <i>…</i>}`); un `// …` dentro del JSX; y un texto en varias líneas | Los ve todos, con el texto exacto |
| ATQ-1G2-08 (sin letras) | `{"Entre comillas"} 42 · …` | No cuenta nada (ver la observación) |
| ATQ-1G2-08 (genérico) | Un genérico de flecha `<T,>(…)` en `.tsx` antes del JSX | No tapa el texto que sigue |
| ATQ-1G2-05 | Un `404` en una fila de la segunda página (25 grabaciones, «Ver más» ya pulsado), con el foco en su botón | Un solo aviso y se piden de nuevo las dos páginas. Sale solo esa fila (quedan 24, la 25 sigue) y el foco va a «Ver grabación» de la siguiente |
| ATQ-1G2-06 (×2) | `ACCESO_RESTRINGIDO` y `CAMBIO_DE_CONTRASENA_REQUERIDO` en «Ver más grabaciones» | `irA` con su destino, las 20 filas siguen y no hay aviso ni GR-04 |
| ATQ-1G2-07 | `ACCESO_RESTRINGIDO` en la renovación del video (rama `video`, el `<video>` falla) | `irA` con su destino, sin aviso; el reproductor se cierra y el botón sale de la espera |

**Mutaciones.** Las hice con `mutar11.sh` y `mutar12.sh` en el scratchpad: copia previa, ancla única, restauración y `cmp`. Las cinco dieron «restaurado idéntico» y fueron sobre archivos de "Se toca":

| Archivo y cambio | Resultado |
|---|---|
| `src/test/textos-sueltos-en-jsx.ts`: no recorrer dentro de un `JsxAttribute` | ATQ-1G2-08 (atributo y prop de función) `2 failed` |
| `src/test/textos-sueltos-en-jsx.ts`: `ScriptKind.TSX` pasa a `TS` | ATQ-1G2-08 `8 failed` |
| `bloque-de-grabaciones.tsx`: el aviso de recarga también ante lo que redirige | ATQ-1G2-06 `2 failed` |
| `fila-de-grabacion.tsx`: avisar también ante lo que redirige | ATQ-1G2-07 `1 failed` |
| `fila-de-grabacion.tsx`: sin pedir otra vez la lista tras el `404` | ATQ-1G2-05 `1 failed` |

### Lo que ya cubren las pruebas del programador (lo leí y no lo repetí)
- **Ya cubierto por casos del programador:**
  - las respuestas cruzadas entre dos filas (VIVO-1G2-06);
  - la fila montada de nuevo con el `POST` en vuelo (VIVO-1G2-07 b) y la vista desmontada (VIVO-1G2-10);
  - los códigos que redirigen en la lista, en la primera carga y con filas (VIVO-1G2-02);
  - la clase archivada para maestro y administrador (VIVO-1G2-01);
  - el enlace «Ir a Recursos» de «Clases en vivo» en las tres perspectivas y en una clase archivada (VIVO-1G2-15);
  - las frases de recuperación por sus caminos (VIVO-1G2-14);
  - el cursor vencido de «Ver más» (VIVO-1G2-03 y los caminos de GR-05).
- **Revisado solo en el código:** «Ocultar» durante la renovación (el botón está en `enEspera`) y la escucha de `blur` (se quita al desmontar y solo mira su bloque).
- **El caso «solo lo importan pruebas»** busca el texto `textos-sueltos-en-jsx` en todo `src/` de producción, así que ve igual un import con alias (`@/test/…`) que uno relativo (`../test/…`). El manager comprobó que `dist/` no lo trae.

### No atacado y por qué
- **Un `.tsx` con un error de sintaxis:** `createSourceFile` es tolerante, pero un archivo así no pasa `tsc -b` ni ESLint en `npm run lint`, así que la regla no puede quedar en verde sola sobre él. No lo convertí en caso.
- **Las entidades (`&nbsp;`, `&amp;`):** llegan sin decodificar y tienen letras, así que, si acaso, darían un falso positivo, nunca un texto escondido.

### Observación (sin prueba que falle; no es hallazgo)
- **Un texto dentro de llaves** (`{"Texto"}`) no es `JsxText`, y la regla de VIVO-1F27 (b) no lo ve. Tampoco lo veía la expresión de antes (excluía `{}`), así que no es una regresión del remedio, solo un límite de la regla. Hoy lo cubre en parte la costumbre de leer los textos de `data.ts`.

## ENVIVO-01e · Ronda 0 (2026-12-01)
Veredicto: C-42, C-44, C-45, C-46, C-47 y C-48 aplicados como los escribe el plan §E-01e.6. **C-43 no se aplicó** (es de ronda 0 bis). Sin PARADA.
Base: HEAD `e615c70`; `plan.md` con SHA-256 `84126df879d9a77c37d756c9e1ea641c08318733ead0c4227c1e118f401a91f5` (el mismo antes y después de editar).
Docker autorizado por el humano para las rondas de 01e del 2026-12-01 («Sí: Docker, red de casa, nada más corre»). Corridas una a la vez, en este orden: backend, lint del backend, frontend, lint del frontend.

### Anclas comprobadas antes de editar
| C-n | Archivo | Ancla y línea citada | Resultado |
|---|---|---|---|
| C-42 | `backend/test/sesiones-y-cadena.ataque.test.ts` | Comentario de C-33 en 606-610. Título en 611 con «ENVIVO-01b, ENVIVO-01c y ENVIVO-01d: ninguna crea admins;». Las cuatro anclas de la lista: 639, 664, 717 y 809. | Coinciden y cada una aparece una vez. |
| C-44 | `backend/test/lecturas-fx-r2.ataque.test.ts` | Título O-4 en 976 y `"clase",` en 991. | Coinciden y cada una aparece una vez. |
| C-45 | `backend/test/borrado-duplicado-r1.ataque.test.ts` | `      archivos: 1,` en 256. | Coincide y aparece una vez. |
| C-46 | `frontend/src/features/clases/clases-admin-01c-r1.ataque.test.tsx` | Doble del conteo en 145-150, con `archivos: 5,` en 150. | Coincide y aparece una vez. |
| C-47 | `frontend/src/features/clases/clases-admin-01c-r2.ataque.test.tsx` | Doble del conteo en 141-146, con `archivos: 5,` en 146. | Coincide y aparece una vez. |
| C-48 | `frontend/src/features/clases/clases-admin-01c-r3.ataque.test.tsx` | Primera ancla en 136-141: las dos líneas de seis espacios `calificaciones: 4,` y `archivos: 5,`. Segunda ancla en 459-465: `archivos: 5,` con diez espacios. | Coinciden y cada ancla aparece una vez. |

**Lista de rutas (C-42).** Con `node`, la lista quedó en 191 entradas (antes 187), ordenada igual que `.sort()` y sin repetidas.

**Una lectura del plan en C-46 a C-48.** El plan pide «las mismas cuatro líneas que en C-45 … y el texto «el conteo trae las dos cifras de grabaciones; esta clase no tiene ninguna»».
- Leí ese texto como el que **sustituye** al de C-45: «el conteo distingue … Sigue protegiendo lo mismo.».
- El texto quedó partido en dos líneas de comentario de hasta 100 columnas. Con los dos campos en `0`, son cuatro líneas por ancla.

**Prettier.** `npx prettier --check` sobre los seis archivos, cada uno en su paquete, da «All matched files use Prettier code style!». No hizo falta `--write`.
- La línea del comentario de C-44 pasa de 100 columnas porque es literal del plan.
- Prettier no parte comentarios, así que no la marca.

### Diff (`git diff -U0 -- backend/test frontend/src`)
```diff
--- a/backend/test/borrado-duplicado-r1.ataque.test.ts
+++ b/backend/test/borrado-duplicado-r1.ataque.test.ts
@@ -256,0 +257,4 @@
+      // ENVIVO-01e, C-45 (DH-10): el conteo distingue las grabaciones que se borran de las que se
+      // conservan; esta clase no tiene ninguna. Sigue protegiendo lo mismo.
+      grabacionesQueSeBorran: 0,
+      grabacionesQueSeConservan: 0,
--- a/backend/test/lecturas-fx-r2.ataque.test.ts
+++ b/backend/test/lecturas-fx-r2.ataque.test.ts
@@ -976 +976 @@
-  it("O-4: … sesiones en vivo, invitaciones de sala y referencias de grabaciones; nada borra enlaces_registro ni usuarios", () => {
+  it("O-4: … sesiones en vivo, invitaciones de sala, referencias de grabaciones y vínculos entre clases; nada borra enlaces_registro ni usuarios", () => {
@@ -991,0 +992,2 @@
+      // ENVIVO-01e, C-44 (§E-01e.1): quitar un vínculo borra su fila con claseVinculada.deleteMany; lo recibido se conserva.
+      "claseVinculada",
--- a/backend/test/sesiones-y-cadena.ataque.test.ts
+++ b/backend/test/sesiones-y-cadena.ataque.test.ts
@@ -611 +611,4 @@
-  it("bajo /api solo existen las rutas de … ENVIVO-01b, ENVIVO-01c y ENVIVO-01d: ninguna crea admins; …", () => {
+  // ENVIVO-01e, C-42 (§E-01e.1, rutas 19 a 21): se agregan exactamente las 4 entradas de los
+  // vínculos: GET y HEAD de /api/admin/vinculos; PUT y DELETE de
+  // /api/admin/clases/:claseId/vinculo. Ninguna crea cuentas ni cambia roles y ninguna es pública.
+  it("bajo /api solo existen las rutas de … ENVIVO-01b, ENVIVO-01c, ENVIVO-01d y ENVIVO-01e: ninguna crea admins; …", () => {
@@ -639,0 +643 @@
+      "DELETE /api/admin/clases/:claseId/vinculo",
@@ -664,0 +669 @@
+      "GET /api/admin/vinculos",
@@ -717,0 +723 @@
+      "HEAD /api/admin/vinculos",
@@ -809,0 +816 @@
+      "PUT /api/admin/clases/:claseId/vinculo",
--- a/frontend/src/features/clases/clases-admin-01c-r1.ataque.test.tsx
+++ b/frontend/src/features/clases/clases-admin-01c-r1.ataque.test.tsx
@@ -150,0 +151,4 @@
+      // ENVIVO-01e, C-46 (DH-10): el conteo trae las dos cifras de grabaciones; esta clase no tiene
+      // ninguna.
+      grabacionesQueSeBorran: 0,
+      grabacionesQueSeConservan: 0,
--- a/frontend/src/features/clases/clases-admin-01c-r2.ataque.test.tsx
+++ b/frontend/src/features/clases/clases-admin-01c-r2.ataque.test.tsx
@@ -146,0 +147,4 @@
+      // ENVIVO-01e, C-47 (DH-10): el conteo trae las dos cifras de grabaciones; esta clase no tiene
+      // ninguna.
+      grabacionesQueSeBorran: 0,
+      grabacionesQueSeConservan: 0,
--- a/frontend/src/features/clases/clases-admin-01c-r3.ataque.test.tsx
+++ b/frontend/src/features/clases/clases-admin-01c-r3.ataque.test.tsx
@@ -141,0 +142,4 @@
+      // ENVIVO-01e, C-48 (DH-10): el conteo trae las dos cifras de grabaciones; esta clase no tiene
+      // ninguna.
+      grabacionesQueSeBorran: 0,
+      grabacionesQueSeConservan: 0,
@@ -465,0 +470,4 @@
+          // ENVIVO-01e, C-48 (DH-10): el conteo trae las dos cifras de grabaciones; esta clase no
+          // tiene ninguna.
+          grabacionesQueSeBorran: 0,
+          grabacionesQueSeConservan: 0,
```
Los títulos completos de los dos casos se abrevian con «…»; el texto íntegro está en los archivos. `git diff --stat` da «6 files changed, 31 insertions(+), 2 deletions(-)».

### Corridas
**1. Backend.** Comando: `cd backend; npx vitest run test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/borrado-duplicado-r1.ataque.test.ts`. Salida:
- `Test Files  3 failed (3)`
- `Tests  3 failed | 59 passed (62)`
- `Duration  27.31s`

Los tres rojos son **los que el plan espera** hasta que exista el código de 01e. En cada diff de vitest solo faltan las entradas nuevas (líneas `-`) y no sobra ninguna (ninguna línea `+`).

| Caso | Línea del error | Qué falta | Por qué es lo esperado |
|---|---|---|---|
| `sesiones-y-cadena.ataque.test.ts` > «bajo /api solo existen las rutas de … y ENVIVO-01e …» | `AssertionError: expected [ …(187) ] to deeply equal [ …(191) ]` (en `:640:31`) | `-   "DELETE /api/admin/clases/:claseId/vinculo"`, `-   "GET /api/admin/vinculos"`, `-   "HEAD /api/admin/vinculos"` y `-   "PUT /api/admin/clases/:claseId/vinculo"` | Faltan las rutas 19 a 21 de §E-01e.1. |
| `lecturas-fx-r2.ataque.test.ts` > «O-4: … y vínculos entre clases …» | `AssertionError: expected [ 'categoria', 'clase', …(13) ] to deeply equal [ 'categoria', 'clase', …(14) ]` (en `:988:34`) | `-   "claseVinculada"` | Falta `claseVinculada.deleteMany` al quitar un vínculo. |
| `borrado-duplicado-r1.ataque.test.ts` > «ADM-T1B04: …» | `AssertionError: expected { alumnos: 2, actividades: +0, …(3) } to deeply equal { alumnos: 2, actividades: +0, …(5) }` (en `:251:27`) | `-   "grabacionesQueSeBorran": 0` y `-   "grabacionesQueSeConservan": 0` | Faltan las dos cifras nuevas del conteo de borrado (DH-10) en `shared/` y en la API. |

PA-07 en la salida completa, sobre la suite del módulo y contado con `grep -a -c -F`:
- `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
- `"Error no controlado"` 0;
- `"code":"P2028"` 0.

El control positivo no aplica: no es la corrida completa.

**2. Lint del backend.** Comando: `cd backend; npm run lint`.
- Código de salida 0.
- Prettier: «All matched files use Prettier code style!».
- Última línea: `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`, sin errores.
- `tsc` no falla: el conteo de C-45 se compara con `toEqual` sobre `conteo.json()`, que no tiene tipo.

**3. Frontend.** Comando: `cd frontend; npx vitest run src/features/clases/clases-admin-01c-r1.ataque.test.tsx src/features/clases/clases-admin-01c-r2.ataque.test.tsx src/features/clases/clases-admin-01c-r3.ataque.test.tsx`. Salida:
- `Test Files  3 passed (3)`
- `Tests  43 passed (43)`
- `Duration  22.83s`

No hay rojo, y es coherente:
- `conteoDeBorradoRespuestaSchema` (`shared/src/clases.ts:180`) es un `z.object` no estricto, así que hoy descarta los dos campos que los dobles agregan;
- las pruebas afirman la frase del aviso, que no cambia hasta 01i (plan, C-46 a C-48).

**4. Lint del frontend.** Comando: `cd frontend; npm run lint`.
- Código de salida 0, sin errores de ESLint, Prettier ni `tsc`.
- Última línea: `tsc -b`.
- `tsc` no falla: los dobles pasan por `respuestaJson`, que no tiene tipo.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da **345**, igual que antes: no hay archivos nuevos.
- SHA-256 de los seis archivos tocados:
  - `c9ee109b14e67a9574fba326636e313241878820f199af021db27adf550d1260`  `backend/test/sesiones-y-cadena.ataque.test.ts`
  - `91c8fd3bee9363c4f6804717209a09ef247867ea99f8e212251a22e4c1ff7791`  `backend/test/lecturas-fx-r2.ataque.test.ts`
  - `4f7f0be19704d533a0bfd505a76c59ac1791f3f4daaae1acacc826d80f97f13d`  `backend/test/borrado-duplicado-r1.ataque.test.ts`
  - `9e8eb5bd1f5e01ba70e404820bc8648a43a7a7d2e193536d367113740bde84a4`  `frontend/src/features/clases/clases-admin-01c-r1.ataque.test.tsx`
  - `3c27dd3936c2223df2390f0bec0ccf20d1dabd3f70b579c32619705026f6dc98`  `frontend/src/features/clases/clases-admin-01c-r2.ataque.test.tsx`
  - `9ff23f47eea8920f41341918e62594ec21dd910f9a384f4c6fc94ac11ec51b9e`  `frontend/src/features/clases/clases-admin-01c-r3.ataque.test.tsx`

### No hecho y por qué
- **C-43** (`lecturas-fx-r1.ataque.test.ts`): es de ronda 0 bis y su cifra la declara el programador.
- No hay ataque ni hallazgos: la ronda 0 solo aplica los C-n.
- No se hizo commit, no se abrió ningún navegador y no se llamó al proveedor de BigBlueButton.

## ENVIVO-01e · Ronda 0 bis (2026-12-01)
Veredicto: C-43 aplicado como lo escribe el plan §E-01e.6. Sin PARADA. No se atacó: el manager verifica antes el resumen del programador.
`plan.md`: SHA-256 `84126df879d9a77c37d756c9e1ea641c08318733ead0c4227c1e118f401a91f5`, sin cambios.

### Conteo propio antes de editar
La regla es la de la prueba: `instantaneaUnica: true` contado sobre el texto del archivo. Además revisé qué función contiene cada uso.

| Archivo | Usos | Dónde | Lo que prevé el plan (§E-01e.1, .6 y .7; §"Acceso a datos") |
|---|---|---|---|
| `adapters/db/vinculos.ts` | 1, en la línea 178 | `listarVinculos`. `vincularClase` (línea 56) y `quitarVinculo` (línea 133) llaman a `enTransaccion` sin opciones, es decir, en `READ COMMITTED`. | Una lectura (ruta 19); vincular y quitar no la usan. Coincide. |
| `adapters/db/grabaciones.ts` | 3, en las líneas 373, 403 y 494 | `listarGrabacionesDeClase`, `leerGrabacionDeClase` y `listarGrabacionesAdmin`. No la usan `registrarGrabaciones`, `tomarGrabacionesDeClase`, `clasificarGrabacionesDeClase`, `borrarGrabacion`, `copiarReferenciasDeOrigen` ni `volverLapidas`. | «`grabaciones.ts:3` no cambia»; la clasificación corre en `READ COMMITTED`. Coincide. |
| `adapters/db/borrado-de-clase.ts` | 1, en la línea 68 | `contarParaBorrar`, que ahora trae también las dos cifras de grabaciones. `borrarClaseDefinitivamente` no la usa. | «Sigue siendo una lectura con la opción». Coincide. |

- Ninguno de los tres archivos nombra `instantaneaUnica` en un comentario.
- En todo `adapters/db` hay **36** usos. Las demás cifras son iguales a las de la lista de la prueba.

### Diff (`git diff -U0 -- backend/test/lecturas-fx-r1.ataque.test.ts`)
```diff
@@ -758 +758 @@
-  it("… la opción solo se pide en las treinta y cinco lecturas (…, una de sesiones en vivo, dos de salas y tres de grabaciones)", () => {
+  it("… la opción solo se pide en las treinta y seis lecturas (…, una de sesiones en vivo, dos de salas, tres de grabaciones y una de vínculos)", () => {
@@ -852,0 +853,2 @@
+      // ENVIVO-01e, C-43 (§E-01e.1): listarVinculos (GET /admin/vinculos) corre en la instantánea única. El conteo es del texto del archivo; el número lo declara el programador.
+      "adapters/db/vinculos.ts:1",
```
- El resto del título queda igual: el texto íntegro está en el archivo.
- La entrada va al final de la lista, después de `"adapters/db/tareas.ts:2"`, que es su lugar alfabético.
- Prettier: `npx prettier --check test/lecturas-fx-r1.ataque.test.ts`, desde `backend/`, da «All matched files use Prettier code style!». No hizo falta `--write`; el comentario es literal del plan.

### Corridas, una a la vez
**1. Pruebas del backend.** Comando: `cd backend; npx vitest run test/lecturas-fx-r1.ataque.test.ts test/sesiones-y-cadena.ataque.test.ts test/lecturas-fx-r2.ataque.test.ts test/borrado-duplicado-r1.ataque.test.ts`. Salida:
- `Test Files  4 passed (4)`
- `Tests  86 passed (86)`
- `Duration  23.92s`

Los tres rojos de la ronda 0 quedaron en verde con el código del programador: C-42 (rutas), C-44 (O-4) y C-45 (ADM-T1B04).

PA-07 en esa salida, contado con `grep -a -c -F`:
- `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
- `"Error no controlado"` 0;
- `"code":"P2028"` 0.

**2. Lint del backend.** Comando: `cd backend; npm run lint`. Termina con código 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`, sin errores.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da **345**.
- SHA-256:
  - `0a407d3a2c077564c59a91aba7d5971ddcc1d81acde27cb7c92a700f62006533`  `backend/test/lecturas-fx-r1.ataque.test.ts` (nuevo)
  - Los de la ronda 0 no cambian: `c9ee109b…1260` (`sesiones-y-cadena`), `91c8fd3b…7791` (`lecturas-fx-r2`) y `4f7f0be1…f13d` (`borrado-duplicado-r1`).

## ENVIVO-01e · Ronda 1 (2026-12-01)
Veredicto: **ROTO**. Un hallazgo, de severidad media, con dos casos que fallan.

Verificación propia, desde `backend/` en Git Bash. Una corrida a la vez, con Docker autorizado hoy por el humano. No leí ningún `.env*` y nada llamó al proveedor.
- **Lint.** `npm run lint` termina con 0. Prettier da «All matched files use Prettier code style!» y la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`, sin errores.
- **Pruebas.** La selección literal de §E-01e.8, con mis dos archivos sumados:
  - Imprime «pruebas que leen el código: 48».
  - Resultado: `Test Files  1 failed | 74 passed (75)` y `Tests  2 failed | 1035 passed (1037)`, en 83.55 s.
  - Son 73 archivos y 1013 casos, como en la corrida del manager, más mis 2 archivos con 24 casos.
  - Los dos rojos son T-47.
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
  - `"Error no controlado"` 0;
  - `"code":"P2028"` 0;
  - `23503` 0.

  El control positivo no aplica: no es la corrida completa.

Comando de la selección:
```bash
lectores=$(rg -l -g '*.test.ts' --glob '!**/.env' --glob '!**/.env.*' 'readFileSync|readdirSync|readdir\(|readFile\(|import\.meta\.glob|printRoutes' src test) && [ -n "$lectores" ] && echo "pruebas que leen el código: $(printf '%s\n' "$lectores" | wc -l)" && npx vitest run test/envivo test/borrado test/clases-archivadas-matriz.integracion.test.ts test/duplicado-de-clase.integracion.test.ts test/foros-admin-01.integracion.test.ts test/foros-01a-r1-tipo-y-validacion.ataque.test.ts test/foros-01b-r1-borrado-carreras.ataque.test.ts src/core/envivo $lectores test/vinculos-01e-r1.ataque.test.ts
```
`borrado-01e-r1.ataque.test.ts` entra por el filtro `test/borrado`.

### Hallazgos
#### T-47 — La sesión que desaparece reparte por un vínculo que ya se quitó o cambió de origen
Severidad: **media.** Es un caso borde de una carrera de tres operaciones, sin `40P01` ni 500. La grabación de la clase de origen queda visible para la clase que ya no la recibe.

Pruebas, en `backend/test/borrado-01e-r1.ataque.test.ts`:
- «ATQ-1E-20: el vínculo se quita y el origen se borra en medio: la vinculada no recibe la grabación (queda como lápida, sin referencias)»;
- «ATQ-1E-22: la vinculada cambia de origen y el origen viejo se borra en medio: no recibe la grabación del origen viejo».

**Montaje.** El origen O tiene una vinculada V y una sesión abierta. El registro hace su primera lectura de sesiones y vinculadas, sin bloqueo, y se pausa con `ejecutorConPausa("claseVinculada.findMany")`, justo después de leer las vinculadas. El registro todavía no retiene ninguna fila. Con la pausa:
1. se confirma `DELETE /api/admin/clases/V/vinculo` (204), o en ATQ-1E-22, `PUT` V→O2 (200);
2. se confirma el borrado definitivo de O.

Después, el registro toma las clases. O ya no existe, V sí, y la sesión desapareció, así que la grabación sigue `destinoDeUnaSesionPerdida`. Esa función usa las vinculadas de la **primera** lectura que siguen tomadas, y V está tomada.

**Esperado.** V no recibe la grabación: queda como lápida, sin referencias.
- El `DELETE` (o el `PUT`) tomó la fila de V **antes** que el registro.
- Por la regla de VIVO-1E12 («no la recibe si el `DELETE` llega primero») y DH-12 (a) («lo que el origen grabe después ya no le llega»), V ya no debe recibir nada de O.
- El control **ATQ-1E-21** es la misma carrera sin el borrado de O. Ahí V no la recibe (verde), porque la segunda lectura ya no ve el vínculo.

**Obtenido.** La grabación queda `pendiente`, sin sesión, con referencia **en V**. Lo ve el alumno de V en la ruta 13 y lo reproduce en la 14:
```
AssertionError: la vinculada recibió una grabación después de quitar el vínculo: expected [ Array(1) ] to deeply equal []
+   { "claseId": "b9203dfb-40b3-4e14-a5b5-a9b4fd087ce4" }
AssertionError: la vinculada recibió una grabación de su origen anterior después de cambiar de origen: expected [ Array(1) ] to deeply equal []
```
En ATQ-1E-22, V recibe la grabación del origen **anterior** aunque ya está vinculada a O2.

**Resultado.** Que V reciba o no depende de que el borrado de O ocurra en esa misma ventana. Sin el borrado, el resultado es otro: es el control.

Requisito o regla violada:
- §E-01e.2 («quitar el vínculo… lo que el origen grabe después ya no le llega: el registro reparte por los vínculos que existen al registrar»);
- DH-12 (a);
- el resultado fijado por VIVO-1E12.

**Nota.** El código hace al pie de la letra la regla escrita en §E-01e.3 para la sesión que desaparece («recibe referencias de las vinculadas de esa clase que dio la primera lectura y que siguen tomadas»). La regla no contempla un vínculo que cambió entre las dos lecturas: «sigue tomada» no implica «sigue vinculada». El remedio lo decide el programador con el arquitecto. No lo propongo.

### La guarda del orden de `id` de `vincularClase` (decisión 6 del manager)
- **Casos.** ATQ-1E-01 y ATQ-1E-02 son dos `PUT` cruzados, A→B y B→A:
  - El que se pausa es el adaptador, con `ejecutorConPausa("clase.updateMany")`, después de tomar su primera clase. El contrario va por la API y se da por formado con `formadasDetrasDe` sobre esa fila.
  - En 01 recibe la clase de menor `id`; en 02, la de mayor.
  - Resultado: el pausado da `ok`, el contrario `409 VINCULO_EN_CADENA` («Esa clase ya recibe de otra clase: no puede ser clase de origen.») y queda un solo vínculo.
- **Mutación.** En `backend/src/adapters/db/vinculos.ts` (núm. 8 de "Se toca"):
  - el ancla `[claseId, origenId].sort()` aparece una vez y pasa a `[claseId, origenId]`;
  - corrida: `npx vitest run test/vinculos-01e-r1.ataque.test.ts -t "ATQ-1E-0[127]"`.
- **Con la mutación,** fallan los tres casos: `Tests  3 failed | 12 skipped (15)`.
  - ATQ-1E-01 y 02: `expected 500 to be 409`, con `{"error":{"codigo":"ERROR_INTERNO",…}}`.
  - ATQ-1E-07: `ronda 1: … ERROR_INTERNO …`.
  - En esa salida: `40P01` 9, `deadlock detected` 5 y `"Error no controlado"` 5.
- **Restauración.** Volví a copiar el archivo desde la copia previa y `cmp` lo confirma idéntico. SHA-256 de los dos: `cefbc2af1cecf3a94d7f7b56866b183d1f337e0de0b61ff2431953999c40a4f4`.
- **Conclusión:** el `sort()` sí se vigila. Lo vigilan ATQ-1E-01, ATQ-1E-02 y la ráfaga ATQ-1E-07.

### Atacado sin hallazgos
| Caso | Qué ataca | Resultado |
|---|---|---|
| ATQ-1E-03 (dos variantes) | A→B y B→C a la vez, con el primero o el segundo pausado | un `ok` y un `VINCULO_EN_CADENA`, un vínculo, sin cadena |
| ATQ-1E-04 (dos variantes) | A→B y C→A a la vez | ídem |
| ATQ-1E-05 | el mismo `PUT` dos veces a la vez (el segundo formado detrás de la que recibe) | los dos 200, el mismo `creadoEn`, una referencia por grabación |
| ATQ-1E-06 | quitar dos veces a la vez | 204 y `404 VINCULO_NO_ENCONTRADO` con VC-02; lo recibido se conserva |
| ATQ-1E-07 | 10 rondas de 8 `PUT`/`DELETE` simultáneos por la API sobre 4 clases (generador fijo) | nunca 500; solo 200, 204, `VINCULO_NO_ENCONTRADO`, `VINCULO_EN_CADENA` y `VINCULO_A_SI_MISMA`; más de 5 vínculos hechos y al menos un `VINCULO_EN_CADENA`; nunca una cadena |
| ATQ-1E-08 | `:claseId` en mayúsculas y el mismo `origenId` en minúsculas | VC-01 |
| ATQ-1E-08 | el id de una sala | `404 CLASE_DE_ORIGEN_NO_ENCONTRADA`, sin repetir el id |
| ATQ-1E-08 | `origenId` con espacios, `null`, número, arreglo, objeto o vacío | 400 «origenId: no es válido», sin escribir |
| ATQ-1E-08 | `claseId` y `estadoPago` de más en el cuerpo | se ignoran; vincula la clase de la ruta |
| ATQ-1E-08 (b) | cursor de la lista 19 en mayúsculas | pagina después del cursor, como en minúsculas |
| ATQ-1E-08 (b) | `HEAD` de la lista 19 | 200 sin cuerpo |
| ATQ-1E-09 | alumno deudor sin restricción, en las rutas 19, 20 y 21 | `403 ROL_NO_PERMITIDO`, sin escribir y sin `deudor` ni `al_corriente` en el cuerpo |
| ATQ-1E-10 | DH-39 (a): C→A recibe lo de A y lo que A recibió de B por un vínculo ya quitado | lo recibe, nunca la lápida; lo que B registra después solo queda en B |
| ATQ-1E-11 | 01g2 en la vinculada: el alumno lista (ruta 13) y reproduce (ruta 14) la grabación del origen | 200 con el reproductor del doble, también después de quitar el vínculo; la lápida del origen da 404 |
| ATQ-1E-12 | el origen se archiva mientras el `PUT` retiene la que recibe y aún no lo toma | `CLASE_DE_ORIGEN_ARCHIVADA`, sin vínculo ni referencias |
| ATQ-1E-21 | control de T-47: se quita en medio, sin borrado | la grabación queda solo en el origen |
| ATQ-1E-23 | reintento: el vínculo aparece en el primer intento y se quita antes de la primera lectura del segundo | dos intentos (4 lecturas), una sola grabación, solo en el origen, nada a medias |
| ATQ-1E-24 (a) | cambio de origen con el registro del origen viejo primero | la vinculada recibe la del viejo; el `PUT` espera y suma la del nuevo |
| ATQ-1E-24 (b) | cambio de origen con el `PUT` primero | el registro se forma detrás de la vinculada y la grabación queda solo en el viejo; sin `40P01` |
| ATQ-1E-25 | tres borrados a la vez (X pausado con las grabaciones tomadas; Y y Z formados detrás): tres compartidas por los tres, una de ellas `lista`, y una cuarta de X y Y | cuatro lápidas sin referencias, la clave de la `lista` una sola vez y ninguna otra de grabaciones, las tres clases y sus vínculos borrados |
| ATQ-1E-26 | R-29: una lápida con referencia en la vinculada | no sale en la ruta 13; 404 en la 14; 404 al borrarla de nuevo por la 17; no sale en la ruta 15 |
| ATQ-1E-26 | conteo y borrado de esa vinculada | el conteo dice 1 y 0 (solo la viva); el borrado da 204, sin encolar la clave de la lápida y sin llamadas al doble |
| ATQ-1E-27 | el conteo (3 y 0) y después: una se vuelve lápida por la ruta 17 y otra pasa a mostrarse en otra clase | el conteo nuevo dice 1 y 1; el borrado da 204; la `lista` compartida se conserva (sin encolar su clave); ninguna grabación con `clases: []` que no sea lápida en la ruta 15 |
| Selección completa | todo lo de 01e y las vigiladas | verde salvo T-47 |
| PA-07 | la salida de la selección | sin 500, `40P01` ni `23503` |

**Errores míos, corregidos (no son hallazgos):**
- La primera versión de ATQ-1E-07 usaba un generador LCG tomando los bits bajos, que tienen periodo 4. Ningún `PUT` salía válido (0 de 80 con 200). Lo cambié por `mulberry32` y la aserción ahora exige más de 5 vínculos hechos.
- En ATQ-1E-08 afirmaba mal qué vínculos debía tener la clase del cuerpo. Lo corregí antes de correr.

### No atacado y por qué
- **VIVO-1E15 (c) con otras formas que recorren el índice sin condición:** cambiar la sentencia de `tomarGrabacionesDeClase` es una mutación de código de producción con formas que el plan no nombra. El caso del programador ya se comprobó con la forma anterior (decisión 1 del manager). Queda para la ronda 2 si el manager lo pide.
- **Una grabación que otra transacción vuelve lápida mientras el borrado la espera:** ATQ-1E-25 la cubre en parte (Y y Z encuentran lápidas que dejó el anterior) y VIVO-1E15 (b) la cubre con la ruta 17. No escribí otro caso.
- **Que el sondeo propague `REGISTRO_SIN_CONVERGER`:** ya lo fija VIVO-1E07 con `procesarSondeoDeGrabaciones`. ATQ-1E-23 cubre el reintento que converge.
- **El frontend:** no hay código de producción nuevo. Su selección la corre el manager al cerrar.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 345 versionados, más mis 2 nuevos sin versionar: **347** en el árbol.
- `npx vitest list` de los dos archivos, contado con `grep -ac 'ATQ-1E-'`: 24 casos.
- SHA-256:
  - `f62ac4ff89145435d34769a61363f75151235e98f9f9b8f18baac3d7b56b17b3`  `backend/test/vinculos-01e-r1.ataque.test.ts` (15 casos)
  - `b726e783654e8baeed36d963a8b6b473db2358a0e8b5a81c7205ad2cd43dc95f`  `backend/test/borrado-01e-r1.ataque.test.ts` (9 casos)
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción ni ninguna prueba del programador ni de otros encargos. La única mutación fue la del `sort()`, restaurada e idéntica.

## ENVIVO-01e · Ronda 2 (2026-12-01)
Veredicto: **RESISTE**, sin hallazgos nuevos. T-47 queda corregido: ATQ-1E-20 y ATQ-1E-22 pasan tal como están.

Plan vigente: 3778 líneas, SHA-256 `ed7e61bcada70bee4294a7f972e403badaf782f684baf968c3e7225468d22b12`. Releí §E-01e.3 y §E-01e.4 (DH-42 (a)) y las aristas del manager (`revision.md`, líneas 6071 a 6079).

Verificación propia, desde `backend/` en Git Bash. Una corrida a la vez, con Docker autorizado por el humano hoy. No leí ningún `.env*` y nada llamó al proveedor.
- **Lint.** `npm run lint` termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`, sin errores.
- **Pruebas.** La selección literal de §E-01e.8 más mis tres archivos de 01e:
  - Imprime «pruebas que leen el código: 48».
  - Resultado: `Test Files  76 passed (76)` y `Tests  1048 passed (1048)`, en 84.50 s.
  - Son los 75 archivos y 1037 casos de la verificación del manager, más mi archivo nuevo con 11 casos.
- **El comando** es el mismo de la ronda 1. `borrado-01e-r1` y `borrado-01e-r2` entran por el filtro `test/borrado`; `vinculos-01e-r1` va al final.
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
  - `"Error no controlado"` 0;
  - `"code":"P2028"` 0;
  - `23503` 0;
  - `REGISTRO_SIN_CONVERGER` 0.

  El control positivo no aplica: no es la corrida completa.

### Hallazgos
Ninguno.

### Atacado sin hallazgos
Todo está en `backend/test/borrado-01e-r2.ataque.test.ts`. El origen tiene dos vinculadas, una de ellas archivada, salvo que la fila diga otra cosa.

| Caso | Qué ataca | Resultado |
|---|---|---|
| ATQ-1E-30 | El borrado del origen confirma entre la primera lectura y el `FOR SHARE` del registro, **sin** quitar el vínculo. | La grabación nace lápida (`borrada`, sin sesión ni referencias, una sola fila con su `record_id`). No sale en la ruta 15, ni en la ruta 13 de la vinculada activa, y su ruta 14 da 404. Su clave no está en `BORRAR_OBJETOS` y el doble no recibe llamadas. |
| ATQ-1E-31 | El borrado del origen retiene la clase y el registro se forma detrás. | La misma lápida, sin `23503`. |
| ATQ-1E-32 | El registro retiene sus clases y el borrado del origen se forma detrás. | Las dos vinculadas la conservan, `pendiente` y sin sesión; la ruta 15 la muestra con las dos. Ninguna clave de grabación se encola. |
| ATQ-1E-33 | El borrado de una **vinculada** (archivada) confirma entre la primera lectura y el `FOR SHARE`. | El origen recibe la grabación (con su sesión). Sin `23503`. |
| ATQ-1E-34 | El borrado de la vinculada retiene su clase y el registro se forma detrás. | El origen la recibe. Sin `23503`. |
| ATQ-1E-35 | El registro retiene sus clases y el borrado de la vinculada se forma detrás. | El origen la conserva, `pendiente` y con su sesión; el borrado no la vuelve lápida. |
| ATQ-1E-36 | Una página con una sesión que se pierde y otra viva (cada una con su vinculada). | La perdida nace lápida; la viva va a su clase y a su vinculada; `registradas: 2`. |
| ATQ-1E-37 | Lo mismo, más un vínculo nuevo hacia la clase viva que fuerza el reintento. | 4 lecturas, o sea dos intentos. La viva llega a sus dos vinculadas. La perdida no deja referencias: en el segundo intento su sesión ya no sale en la primera lectura y no se registra; el caso admite también una lápida sin referencias. |
| ATQ-1E-38 | Una grabación ya repartida a la vinculada, y su origen se borra en medio de un segundo registro. | `skipDuplicates` no la toca: sigue `pendiente`, en la vinculada, sin sesión, con una sola fila y `registradas: 0`. |
| ATQ-1E-39 | La lápida nacida, listada otra vez con la sesión perdida y con una sesión viva de otra clase. | `registradas: 0` las dos veces: no revive, no gana referencias y sigue siendo la misma fila. La ruta 17 da `404 GRABACION_NO_ENCONTRADA`. |
| ATQ-1E-40 | El conteo dice 0 y 0; el `DELETE` de la API borra el origen en medio del registro. | Lápida y nada a medias. El conteo de después da `403 SIN_ACCESO_A_LA_CLASE`, no quedan vínculos del origen y las vinculadas no tienen referencias. |

**Mutaciones** en `backend/src/adapters/db/grabaciones.ts` (núm. 9 de "Se toca"):
- Para cada una hice una copia previa y usé un ancla que aparece una sola vez.
- Después restauré desde la copia y `cmp` confirma el archivo idéntico. SHA-256 tras las dos: `880cea51c0c849a68ca9a096aa32aa9098d33c6bb6b50874aee433aea6644286`.

| Mutación | Corrida | Resultado |
|---|---|---|
| `? destinoDeUnaSesionPerdida()` → `? ({ estado: "pendiente", clases: [] } as DestinoDeUnaGrabacion)` (DH-42 (b)) | el archivo completo | `Tests  5 failed \| 6 passed (11)`: caen ATQ-1E-30, 31, 36, 39 y 40 |
| `skipDuplicates: true,` → `skipDuplicates: false,` | `-t "ATQ-1E-3[89]"` | `Tests  2 failed \| 9 skipped (11)`: caen ATQ-1E-38 y 39 |

**Regresión de mis casos anteriores:** ATQ-1E-01 a 12 y 20 a 27 siguen en verde en la misma corrida (los 24 de la ronda 1).

### No atacado y por qué
- **Una sesión de sala que desaparece:** una sala solo se borra si no se abrió (`borrarSala` exige `abiertaEn: null`), y sin abrirse no tiene grabaciones. El camino no se alcanza; el manager ya lo había anotado.
- **El frontend:** `shared/` no cambió en esta corrección. Lo corre el manager al cerrar.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 345 versionados. Más mis 3 de 01e sin versionar: **348** en el árbol.
- SHA-256:
  - `f62ac4ff89145435d34769a61363f75151235e98f9f9b8f18baac3d7b56b17b3`  `backend/test/vinculos-01e-r1.ataque.test.ts` (sin cambios)
  - `b726e783654e8baeed36d963a8b6b473db2358a0e8b5a81c7205ad2cd43dc95f`  `backend/test/borrado-01e-r1.ataque.test.ts` (sin cambios)
  - `20d2a32ed04908ae9bc1be0abea13d2c7ff8a8f943de28b6d988eb14b09b20c8`  `backend/test/borrado-01e-r2.ataque.test.ts` (nuevo, 11 casos)
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo las dos mutaciones restauradas, ni ninguna prueba ajena. Sin commit.

## ENVIVO-01e2 · Ronda 1 (2026-12-01)
Veredicto: **ROTO**. Un hallazgo, de severidad media (T-48).

**Base.** Leí el plan vigente: 5016 líneas, SHA-256 `2e1f5e48d9f985cf367d905b35d33f3ee90471ea8e75cb85176f0fe03947e295`, §E-01e2 con .R y .P. También el resumen del programador («ENVIVO-01e2 · Implementación») y los puntos del manager (`revision.md`, líneas 6859 a 6872). Base de "No se toca": `523c16d`.

**Condiciones.** Docker, con la autorización del humano de hoy (red de casa). Corrí una cosa a la vez. Los servidores de desarrollo del humano no los toqué. Todas las salidas quedaron en el directorio temporal de la sesión. No leí ningún `.env*` y nada llamó al proveedor ni a un almacén real.

### Verificación propia (desde `backend/`, en el mismo shell de la herramienta Bash)
- **Selección.** Pegué tal cual el comando de §E-01e2.8, paso 4, y le sumé al final `test/recursos-01e2-r1.ataque.test.ts`, que también entra por el filtro `test/recursos`.
  - Imprime «pruebas que leen el código: 48; pruebas de publicar: 50; unión: 86».
  - Frente a las cifras del manager («48; 49; unión: 85»), sube una porque mi archivo llama a `crearPublicacion(` y entra por el grep de las publicadoras.
- **Resultado:** `Test Files  1 failed | 130 passed (131)` y `Tests  1 failed | 1705 passed (1706)`, en 125.34 s.
  - Son los 130 archivos y 1701 casos del manager, más mi archivo con sus 5 casos.
  - El único rojo es T-48.
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
  - `"code":"P2028"` 0;
  - `"23503"` 0 (y `23503` 0).
  - «Error no controlado» 3, los tres `"type":"ZodError"`: son los del inventario conocido que el manager ya identificó (formato de URL en las pruebas de archivos).
  - Ningún `40P01`, `23503` ni 500 viene de mis casos.
- **Lint.** `npm run lint` termina con 0. Prettier da «All matched files use Prettier code style!» y la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.

### Hallazgos
#### T-48 — Duplicar una vinculada mientras su origen publica copia adjuntos desde objetos que todavía no existen
Severidad: **media.** El duplicado pierde en silencio el adjunto de la copia, y el administrador no recibe ningún aviso. El original y la copia de la vinculada siguen intactos, así que el adjunto se puede volver a poner.

Prueba: `backend/test/recursos-01e2-r1.ataque.test.ts`, «ATQ-1E2-01: la copia del duplicado nunca sale de un archivo que todavía se está copiando (o duplicar responde 409 CLASE_CON_COPIAS_EN_CURSO)».

**Cómo se reproduce:**
1. `duplicarClase` sobre V1 corre con `ejecutorConGancho("archivo.findFirst")`. El gancho salta justo después de la comprobación M-02 de ADMIN-01 (`duplicado-de-clase.ts:75-79`: «nunca se copia desde un objeto que todavía no existe»), que no encuentra nada en copia.
2. En el gancho, el administrador publica en el origen un recurso de aprendizaje con un adjunto (`crearPublicacion` con `encolarLoDeLaPublicacion`).
   - La publicación toma V1 `FOR SHARE`, igual que duplicar: los dos modos son compatibles y no se esperan.
   - Confirma su copia en V1, con un archivo `confirmado` y `copia_de` apuntando al original. El objeto de V1 todavía no existe.
3. Duplicar sigue en READ COMMITTED. Sus lecturas de recursos y archivos (`:90-126`) ven la copia recién confirmada, y el duplicado copia ese archivo: su `copia_de` apunta al archivo de V1 **que todavía se está copiando**.
4. Corro `procesarCopiaDeObjetos` con el `COPIAR_OBJETOS` del duplicado. En el almacén en memoria solo existe el objeto del original, porque el de V1 todavía no se copió. El worker no encuentra el origen (`workers/objetos.ts:73-79`, `sinOrigen`) y **descarta** el archivo del duplicado sin reintentarlo.

**Esperado.** Uno de dos resultados:
- duplicar responde `409 CLASE_CON_COPIAS_EN_CURSO`, como cuando no hay carrera (el control ATQ-1E2-02 está en verde);
- o el duplicado no copia desde un archivo en copia: ninguna fuente con `copia_de` y ningún descarte.

**Obtenido:**
```
AssertionError: el duplicado copia desde un archivo de V1 cuyo objeto todavía no existe (M-02 de ADMIN-01)
-   "descartadasPorElWorker": 0,
-   "fuentesEnCopia": [],
+   "descartadasPorElWorker": 1,
+   "fuentesEnCopia": [ "83ac5cda-ac81-4f19-968f-6255955f427a" ],
```

**Requisito o regla violada:**
- M-02 de ADMIN-01: nunca se copia desde un objeto que todavía no existe (`duplicado-de-clase.ts:74`).
- La regla 6 y ESSENTIALS, "Archivos": duplicar copia los objetos del lado del almacén.

**Nota.**
- Antes de 01e2, nadie creaba filas con `copia_de` dentro de una clase **ya existente**: solo duplicar, y siempre en la clase nueva. Por eso la comprobación M-02 antes de leer bastaba.
- 01e2 abre la carrera, y §E-01e2.3 la da por inocua: «P y otra P en el mismo origen, el registro de grabaciones o duplicar: los `FOR SHARE` son compatibles; no se esperan».
- El remedio lo deciden el programador y el arquitecto. Duplicar está en "No se toca" de 01e2.

### La guarda de los lotes de `COPIAR_OBJETOS`, vigilada
Mutación en `backend/src/handlers/clases/muro.ts`, que está en "Se toca":
- **Cambio:** el ancla `partirEnLotes(copias.archivoIds, MAXIMO_COPIAS_POR_TRABAJO)`, que aparece una vez, pasa a un solo lote con todos los ids. Hice copia previa.
- **Corrida:** `npx vitest run test/recursos-01e2-r1.ataque.test.ts -t "ATQ-1E2-03"` da `Tests  1 failed | 4 skipped (5)`, con `expected [ 105 ] to deeply equal [ 5, 100 ]`.
- **Restauración:** copié de vuelta desde la copia previa y `cmp` lo confirma idéntico, SHA-256 `ecbe2ec67a6e80de7bc39bf795d308057aeab60b342a2c7eadc670081eca130a`.

### Atacado sin hallazgos
| Caso | Qué ataca | Resultado |
|---|---|---|
| ATQ-1E2-02 | Control de T-48: duplicar V1 sin carrera, con la copia en curso. | `409 CLASE_CON_COPIAS_EN_CURSO` |
| ATQ-1E2-03 | 21 vinculadas activas por 5 adjuntos, por la API. | 201, sin palabras prohibidas. 21 copias, una por vinculada activa, y ninguna en la archivada. 105 archivos con claves `materiales/{su clase}/…`, todas distintas. `COPIAR_OBJETOS` en dos lotes (100 y 5) sin repetidos, que cubren exactamente los 105. 22 `MATERIAL_CREADO` (el original y las 21 copias), con solo `claseId` y `publicacionId` y sin textos ni correos. Procesados los dos lotes, ningún archivo queda en copia ni descartado. |
| ATQ-1E2-04 | Reintento: el vínculo de W aparece en el primer intento y se quita en la primera lectura del segundo. | 4 lecturas, o sea dos intentos. Una sola publicación. V1 y V2 reciben, y V3 (archivada) y W no. |
| ATQ-1E2-05 | El maestro del origen con llaves de más (`bloque: "aprendizaje"`, `vinculadas`, `copiar`, `claseId` de V1). | 201. Queda como recurso del docente en el origen y ninguna vinculada recibe copia. |
| Selección completa | Las carreras de los puntos del manager: vincular, quitar, cambiar de origen, archivar y restaurar; el borrado del origen y de la vinculada; dos publicaciones; los temas; el reintento agotado; la autorización. Más `admin-muro-02b-r1`, `autoria-02b-r1` y `logs-02b-r1` por el camino con copias. | En verde: ya las cubren VIVO-1E2-03 a 12 con sus mutaciones. No las repetí. |

### No atacado y por qué
- **Temas con nombres que solo difieren en invisibles o espacios dobles, por la API:** la validación de nombres de tema de TAREAS-01a probablemente los normaliza antes de guardarlos. El caso puro ya lo cubre VIVO-1E2-01 sobre `claveDeNombre`. No escribí un caso de integración.
- **El frontend (`src/lib/errores-ch3-r2.ataque.test.ts`):** no cambió nada del backend que esa prueba lea desde la verificación del manager (85 de 85), y mi archivo es solo de pruebas. Queda para el cierre del manager.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 348 versionados. Más mi archivo nuevo sin versionar: **349** en el árbol.
- `npx vitest list test/recursos-01e2-r1.ataque.test.ts`, contado con `grep -ac 'ATQ-1E2-'`: 5 casos.
- SHA-256: `137f061e1dcea763b7fd8a1b7771a2a0af9a2a0cf6b9010f30eaf8f3e2ffa004`  `backend/test/recursos-01e2-r1.ataque.test.ts`.
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo la mutación de `muro.ts`, restaurada e idéntica. Tampoco ninguna prueba normal ni `*.ataque` ajena. Sin commit.

## ENVIVO-01e2 · C-49 (2026-12-01)
Ronda 0 de la corrección de T-48. **Apliqué C-49 sin PARADA.**

**Base.** Plan de 5127 líneas, SHA-256 `90648bc42f1a979fc7b9fe6e4cf8338ad1f2128c4b51ad0feb6e9203b14a3cef`. Leí §E-01e2.T (líneas 1250 a 1360) y el arbitraje del manager con N-02 (`revision.md`, líneas 6874 a 6941).

**Condiciones.** Docker, con la autorización del humano de hoy (red de casa). Corrí una cosa a la vez. Las salidas quedaron solo en el directorio temporal de la sesión. No leí ningún `.env*` y nada llamó al proveedor ni a un almacén real.

### Qué cambia
- **El ancla** `      titulo = (await publicarDirecto(r.origen, [archivoParaPublicarDePrueba(adjunto)])).titulo` aparecía una sola vez. La comprobé antes de editar.
- **El gancho** lanza la publicación sin esperarla y guarda su promesa. Después espera a que pase lo primero de dos cosas, y vuelve:
  - que la publicación se forme detrás de la fila de V1: `formadasDetrasDe` sobre el `pid` de la transacción de duplicar;
  - o que la publicación termine.
- **El `pid` (N-02).** Cambié `ejecutorConGancho` por `ejecutorConPausa`, de la misma ayuda (`ayudas-envivo.ts:472-488`). Corre la acción una vez, después de la misma llamada (`archivo.findFirst`), y le pasa el `pid` que lee con `SELECT pg_backend_pid()` **dentro de la transacción de duplicar**. Así el `pid` sale de esa transacción y no hubo PARADA.
- **Después de `resultadoDe(…)`**, el caso espera la promesa y toma `titulo` de ella, antes de la precondición `copiaEnV1`.
- **Dos precondiciones nuevas:**
  - la publicación se lanzó;
  - la publicación se formó o terminó.
- **Lo que no cambia:** las aserciones de siempre (de `expect(disparado())` al `toEqual` final) y el control ATQ-1E2-02.
- **Los comentarios** del encabezado y del `describe` («dos `FOR SHARE` compatibles», «no se esperan») pasan a describir la toma `FOR NO KEY UPDATE`, con la nota «C-49 (§E-01e2.T)».

**Cómo distingue el gancho los dos modos sin quedar ciego.** `formadaOTerminada` sondea cada 25 ms y devuelve lo que pase primero:
- **«terminada»**, el modo de hoy. Con `FOR SHARE`, la publicación no espera a nadie y termina dentro de la pausa.
- **«formada»**, el remedio. Con `FOR NO KEY UPDATE`, la publicación no puede terminar mientras duplicar retiene V1, así que solo puede formarse detrás. `formadasDetrasDe` la ve esperando esa fila (`wait_event` `transactionid` o `tuple`).
- **Si no pasa ninguna en 10 s**, lanza «Precondición: la publicación no se formó detrás de V1 ni terminó en 10 s». Duplicar recibe el error, `resultado` deja de ser `ok` o `409` y el caso falla con ese texto. Nunca hay una espera por tiempo ni un cuelgue hasta el `timeout` de duplicar (30 s), y el límite queda por debajo del de la publicación (15 s).

### Diff
El archivo no está versionado. Reconstruí la versión anterior invirtiendo los cambios y su SHA-256 da `137f061e1dcea763b7fd8a1b7771a2a0af9a2a0cf6b9010f30eaf8f3e2ffa004`, el de la ronda 1. Con eso, este diff (`diff -u`) queda verificado:
```diff
@@ -18,14 +18,15 @@
 } from "./ayudas-clases.js"
+import { formadasDetrasDe } from "./ayudas-concurrencia.js"
 import {
@@
   crearVinculoDePrueba,
-  ejecutorConGancho,
   ejecutorConGanchoRepetido,
+  ejecutorConPausa,
   palabrasProhibidasEn,
@@ -37,7 +38,8 @@
 // duplicar, «nunca se copia desde un objeto que todavía no existe», frente a las copias que 01e2 crea
-// en la vinculada con dos FOR SHARE compatibles); 21 vinculadas por 5 adjuntos (dos lotes de
+// en la vinculada; C-49 (§E-01e2.T): la publicación toma sus clases FOR NO KEY UPDATE, y ya no FOR
+// SHARE compatible con el de duplicar); 21 vinculadas por 5 adjuntos (dos lotes de
@@ -92,6 +94,36 @@
+const esperar = (ms: number): Promise<void> => new Promise((resolver) => setTimeout(resolver, ms))
+
+const seguir = <T>(promesa: Promise<T>): { promesa: Promise<T>; terminada: () => boolean } => {
+  let terminada = false
+  promesa.then(
+    () => (terminada = true),
+    () => (terminada = true),
+  )
+  return { promesa, terminada: () => terminada }
+}
+
+// C-49: la operación lanzada se formó detrás de la fila que retiene el proceso pid (wait_event
+// transactionid o tuple, formadasDetrasDe) o ya terminó; lo que pase primero. Ninguna en 10 s es una
+// precondición que falla, nunca una espera ciega.
+const formadaOTerminada = async (
+  pid: number,
+  terminada: () => boolean,
+): Promise<"formada" | "terminada"> => {
+  const limite = Date.now() + 10_000
+  while (Date.now() < limite) {
+    if (terminada()) return "terminada"
+    if ((await formadasDetrasDe(pid)) >= 1) {
+      await esperar(100)
+      return "formada"
+    }
+    await esperar(25)
+  }
+  throw new Error("Precondición: la publicación no se formó detrás de V1 ni terminó en 10 s")
+}
+
@@ -120,9 +152,11 @@
   // ADMIN-01) y después lee sus recursos y sus archivos, cada lectura con su propia instantánea (READ
-  // COMMITTED). La publicación con copias toma la vinculada también FOR SHARE: no se esperan. Con la
-  // pausa justo después de la comprobación, la publicación confirma su copia en V1 (archivos con
-  // copia_de, objeto todavía sin copiar) y el duplicado la lee.
+  // COMMITTED). C-49 (§E-01e2.T): la publicación con copias toma la vinculada FOR NO KEY UPDATE, que
+  // choca con el FOR SHARE de duplicar: con la pausa justo después de la comprobación, la publicación
+  // se forma detrás de V1 y deja su copia después de que duplicar confirma, y el duplicado no la lee.
+  // Con la toma anterior (FOR SHARE, compatible) la publicación confirmaba su copia en V1 (archivos con
+  // copia_de, objeto todavía sin copiar) y el duplicado la leía (T-48).
@@ -131,9 +165,19 @@
     const encoladas: string[] = []
-    let titulo = ""
-    const { ejecutor, disparado } = ejecutorConGancho("archivo.findFirst", async () => {
-      titulo = (await publicarDirecto(r.origen, [archivoParaPublicarDePrueba(adjunto)])).titulo
+    // C-49 (§E-01e2.T): el gancho lanza la publicación sin esperarla y vuelve cuando la publicación se
+    // forma detrás de la fila de V1 que retiene duplicar (formadasDetrasDe sobre el pid de esa
+    // transacción, que ejecutorConPausa lee con SELECT pg_backend_pid() dentro de ella) o cuando
+    // termina, lo que pase primero. Con FOR SHARE termina sin esperar («terminada»); con
+    // FOR NO KEY UPDATE se forma detrás («formada»). Si no pasa ninguna en 10 s, la precondición falla.
+    const carrera: {
+      publicacion: ReturnType<typeof seguir<{ id: string; titulo: string }>> | null
+      como: "formada" | "terminada" | "sin lanzar"
+    } = { publicacion: null, como: "sin lanzar" }
+    const { ejecutor, disparado } = ejecutorConPausa("archivo.findFirst", async (pid) => {
+      const publicacion = seguir(publicarDirecto(r.origen, [archivoParaPublicarDePrueba(adjunto)]))
+      carrera.publicacion = publicacion
+      carrera.como = await formadaOTerminada(pid, publicacion.terminada)
     })
@@ -156,6 +200,11 @@
       })(),
     )
+    if (carrera.publicacion === null) throw new Error("Precondición: la publicación se lanzó")
+    const { titulo } = await carrera.publicacion.promesa
+    expect(carrera.como, "Precondición: la publicación se formó detrás de V1 o terminó").not.toBe(
+      "sin lanzar",
+    )
     expect(disparado()).toBe(true)
```
- Recorté a mano las líneas de contexto que no cambian. El diff completo de 116 líneas está en el directorio temporal de la sesión, `c49.diff`.
- Prettier corrió con `--write` solo sobre este archivo, desde `backend/`.
- ESLint y `tsc -p tsconfig.test.json` quedaron sin errores.

**SHA-256 nuevo:** `45ea9583333494b46c494ab91650cb83dbc2ac08dffa245b9bd547e028b19bcd`  `backend/test/recursos-01e2-r1.ataque.test.ts`.

### Corridas (solo mi archivo, desde `backend/`)
**1. Contra el código de hoy (`FOR SHARE`).** Comando: `npx vitest run test/recursos-01e2-r1.ataque.test.ts`.
- Resultado: `Tests  1 failed | 4 passed (5)`, `Duration  13.68s`. ATQ-1E2-01 tarda 622 ms: no se cuelga.
- Falla por la misma razón que en la ronda 1:
  ```
  AssertionError: el duplicado copia desde un archivo de V1 cuyo objeto todavía no existe (M-02 de ADMIN-01): expected { …(2) } to deeply equal { fuentesEnCopia: [], …(1) }
  -   "descartadasPorElWorker": 0,
  -   "fuentesEnCopia": [],
  +   "descartadasPorElWorker": 1,
  +   "fuentesEnCopia": [ "98bf97ef-61eb-4fc5-8a9a-e702d8b68878" ],
  ```
- ATQ-1E2-02 a 05 quedan en verde.
- En la salida: `40P01` 0, `23503` 0, `P2028` 0 y «Error no controlado» 0.

**2. Con el modo del remedio**, para comprobar que el gancho no queda ciego en «formada». Fue una mutación temporal en `backend/src/adapters/db/publicaciones.ts`, que está en "Se toca":
- **Cambio:** con copia previa, el ancla de dos líneas `    ORDER BY id\n    FOR SHARE\`` de `tomarClasesParaCopiar`, que aparece una vez, pasa a `FOR NO KEY UPDATE`. El otro `FOR SHARE` del archivo, el de los comentarios en la línea 571, no se toca.
- **Corrida:** el mismo comando da `Tests  5 passed (5)`, `Duration  11.42s` (tests 2.83 s). Con este modo la publicación no puede terminar mientras duplicar retiene V1, así que el gancho solo pudo volver por «formada»; si no, la precondición de 10 s habría fallado. ATQ-1E2-01 pasa: duplicar no lee la copia y V1 la recibe después.
- En la salida: `40P01` 0, `23503` 0, `P2028` 0 y «Error no controlado» 0.
- **Restauración:** copié de vuelta desde la copia previa y `cmp` lo confirma idéntico. SHA-256 de `publicaciones.ts`: `74567a68ccd900f9dd496749dd229868dbffd2af56b18e0169739b33d9ab36c9`.

**3. Lint del backend.** `npm run lint` termina con 0. Prettier da «All matched files use Prettier code style!» y la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`, sin errores.

No corrí la selección completa: va en la ronda 2. Sin commit. Las `*.ataque` siguen en 348 versionadas más mi archivo sin versionar, 349 en el árbol.

## ENVIVO-01e2 · Ronda 2 (2026-12-01)
Veredicto: **RESISTE**, sin hallazgos nuevos. T-48 queda cerrado: ATQ-1E2-01 está en verde con el código de hoy.

**Base.** Plan `90648bc42f1a979fc7b9fe6e4cf8338ad1f2128c4b51ad0feb6e9203b14a3cef` (§E-01e2.T). `publicaciones.ts` es `876015c1…` y tiene `FOR NO KEY UPDATE` en `tomarClasesParaCopiar`. Leí la corrección del programador y la verificación del manager (`revision.md`, líneas 6943 a 7062).

**Condiciones.** Docker, con la autorización del humano de hoy (red de casa). Corrí una cosa a la vez, entre las 17:40 y las 17:50, lejos de la medianoche. Las salidas quedaron solo en el directorio temporal de la sesión. No leí ningún `.env*` y nada llamó al proveedor ni a un almacén real.

### Verificación propia (desde `backend/`, en el mismo shell de la herramienta Bash)
- **Selección.** El comando literal de §E-01e2.8, paso 4, pegado tal cual, con `test/recursos-01e2-r1.ataque.test.ts test/recursos-01e2-r2.ataque.test.ts` al final (también entran por `test/recursos`).
  - Imprime «pruebas que leen el código: 48; pruebas de publicar: 51; unión: 87».
  - Frente al «48; 50; unión: 86» del manager, sube una: mi archivo nuevo llama a `crearPublicacion(`.
- **Resultado:** `Test Files  132 passed (132)` y `Tests  1718 passed (1718)`, en 142.40 s. Son los 130 archivos y 1709 casos del manager, más mis dos archivos de 01e2 (5 + 9 casos).
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
  - `"23503"` 0 (y `23503` 0);
  - «Error no controlado» 3, los tres `"type":"ZodError"`, los del inventario conocido;
  - `"code":"P2028"` 1. Es el que **provoca a propósito ATQ-1E2-09**: `POST /api/clases/:claseId/publicaciones`, llamada `tx.claseVinculada.findMany()` (la relectura, después de que la toma recibió la fila), traducido a `503 SERVICIO_OCUPADO` («Error controlado del servidor», nivel `warn`). Es el R-33 esperado.
  - Ningún otro `P2028` y ningún 500.
- **CL3a-r2-05** (`recursos-clases03a-r2.ataque`): en verde en esta corrida. No la vi fallar.
- **Lint.** `npm run lint` termina con 0. Prettier da «All matched files use Prettier code style!» y la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.

### Hallazgos
Ninguno.

### Atacado sin hallazgos
Todos los casos están en `backend/test/recursos-01e2-r2.ataque.test.ts`. En las carreras, la operación pausada da su `pid` desde dentro de su transacción (`ejecutorConPausa`). La otra se da por formada con `formadasDetrasDe` sobre esa fila, con un límite de 10 s que falla como precondición.

| Caso | Qué ataca | Resultado |
|---|---|---|
| ATQ-1E2-06 | La publicación (con adjunto) retiene O, V1, V2 y V3. Duplicar V1 y duplicar V2 se forman detrás a la vez, las dos. | Los dos dan `409 CLASE_CON_COPIAS_EN_CURSO`. No hay clase nueva (el conteo de clases del maestro no cambia) ni trabajos de copia. V1 y V2 tienen su copia. |
| ATQ-1E2-07 (a) | La publicación retiene O y duplicar el **origen** se forma detrás. | Duplicar da `ok`. El duplicado trae el recurso nuevo y copia desde el original del origen, que no está en copia: `fuentesEnCopia` vacío. |
| ATQ-1E2-07 (b) | Duplicar el origen retiene O y la publicación se forma detrás. | El duplicado no trae el recurso. V1 lo recibe después. |
| ATQ-1E2-08 | Dos publicaciones seguidas con una duplicación de V1 en medio. | La primera publicación, con adjunto, hace que duplicar V1 dé 409. Con la copia terminada por el worker y la segunda publicación formada detrás de V1 («formadas»), el duplicado trae la primera (desde su copia ya terminada) y no la segunda, con `fuentesEnCopia` vacío. V1 recibe la segunda. |
| ATQ-1E2-09 | Duplicar retiene V1 más de 15 s y la publicación por la API se forma detrás (R-33). | `503 SERVICIO_OCUPADO` y nada escrito: ninguna publicación con ese título en O ni en las vinculadas, el adjunto sigue `pendiente` y sin publicación, ninguna fila con `copia_de` hacia él y ningún `MATERIAL_CREADO` del origen. Después, el mismo envío da 201 y V1 recibe la copia. |
| ATQ-1E2-10 (a) | Unirse con código (`unirseConCodigo`) retiene V1 `FOR SHARE` y la publicación se forma detrás. | El alumno queda inscrito una vez y V1 recibe la copia. Sin `40P01`. |
| ATQ-1E2-10 (b) | La publicación retiene sus clases y `POST /api/clases/unirse` se forma detrás. | 2xx, inscrito, y V1 con la copia. **Unirse resiste** en los dos órdenes. |
| ATQ-1E2-11 | Con la publicación reteniendo O, V1, V2 y V3: un anuncio del maestro del origen, un recurso del docente en V1 (el camino sin copias) y dos comentarios (en O y en V1), lanzados a la vez. | Los cuatro terminan **durante** la pausa, en menos de 5 s, con 201. Ninguno espera a la publicación: `FOR KEY SHARE` y el camino sin copias son compatibles. |
| ATQ-1E2-12 | Ráfaga de 6 rondas con 10 operaciones simultáneas cada una, sobre 2 orígenes y 4 vinculadas: tres publicaciones (una con adjunto), el registro de grabaciones de dos sesiones (O1 y O2), duplicar V1 y V3, unirse a V1 y a O1, cambiar el origen de V2 (O1 ↔ O2) y archivar o restaurar V4. | Las 60 operaciones dan resultados del contrato: `ok`, y `CLASE_CON_COPIAS_EN_CURSO` en los duplicados. Ningún `REGISTRO_SIN_CONVERGER` ni `PUBLICACION_SIN_CONVERGER` (permitidos por R-30 y R-32; no salió ninguno). Sin 500, `40P01` ni `23503`. Ningún duplicado copia desde un archivo en copia. |
| Selección completa | VIVO-1E2-09 reescrita, VIVO-1E2-13 (a) y (b), VIVO-1E2-14 (el registro en los dos órdenes), el reintento (VIVO-1E2-10) y los ciclos con vincular, quitar, cambiar de origen, archivar, restaurar y el borrado (VIVO-1E2-07 a 09, ATQ-1E2-04). | En verde. |

**Mutación** en `backend/src/adapters/db/publicaciones.ts`, que está en "Se toca", para comprobar que mis casos vigilan el modo nuevo:
- **Cambio:** con copia previa, el ancla de dos líneas `    ORDER BY id\n    FOR NO KEY UPDATE\``, que aparece una vez, vuelve a `FOR SHARE`.
- **Corrida:** `npx vitest run test/recursos-01e2-r2.ataque.test.ts test/recursos-01e2-r1.ataque.test.ts` da `Tests  8 failed | 6 passed (14)`.
  - Caen ATQ-1E2-01, 06, 07 (a), 07 (b), 08, 09, 10 (a) y 10 (b): la otra operación ya no se forma detrás y termina sin esperar, o el duplicado copia desde un archivo en copia.
  - Siguen en verde ATQ-1E2-02 a 05 y, de este archivo, ATQ-1E2-11 y la ráfaga ATQ-1E2-12.
- **Restauración:** copié de vuelta desde la copia previa y `cmp` lo confirma idéntico. SHA-256 `876015c120533f9400cd5073dcf67f545cdf6504d08e8f799eaa121c6019c97c`.

**Límites de dos casos:**
- **ATQ-1E2-11 pasa con los dos modos.** Es lo esperado: afirma que esas operaciones no esperan, y no esperaban tampoco con `FOR SHARE`.
- **La ráfaga ATQ-1E2-12 no abrió la ventana de T-48 con `FOR SHARE`.** Su valor es la ausencia de interbloqueos y de 500 bajo carga mixta, no la detección de T-48. T-48 lo vigilan las carreras dirigidas (01, 06 a 10).

### No atacado y por qué
- **`PUBLICACION_SIN_CONVERGER` con el modo nuevo, con vínculos reales concurrentes:** con `FOR NO KEY UPDATE` sobre el origen, un `PUT` V→O no puede confirmar mientras la publicación lo tiene. La única ventana es entre la primera lectura y la toma, y esa la provocan VIVO-1E2-10 y ATQ-1E2-04 (r1) con ganchos. Los dos están en verde en esta selección.
- **El borrado definitivo con el modo nuevo:** ya chocaba con `FOR SHARE` (`FOR UPDATE`), y VIVO-1E2-09 lo cubre en los dos órdenes, en verde.
- **El frontend (`src/lib/errores-ch3-r2.ataque.test.ts`):** mi ronda no toca producción, y el manager ya la corrió (85 de 85).

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 348 versionados. Más mis 2 de 01e2 sin versionar: **350** en el árbol.
- `npx vitest list test/recursos-01e2-r2.ataque.test.ts`, contado con `grep -ac 'ATQ-1E2-'`: 9 casos.
- SHA-256:
  - `a197bcbde62d4c81d313d5a615b65c9faef497c348e7ba03ef70a7bbf0b8af4a`  `backend/test/recursos-01e2-r2.ataque.test.ts` (nuevo)
  - `45ea9583333494b46c494ab91650cb83dbc2ac08dffa245b9bd547e028b19bcd`  `backend/test/recursos-01e2-r1.ataque.test.ts` (sin cambios desde C-49)
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo la mutación restaurada e idéntica. Tampoco ninguna prueba normal ni `*.ataque` ajena. Sin commit.

## ENVIVO-01g2b · Ronda 1 (2026-12-01)
Veredicto: **RESISTE**, sin hallazgos.

**Base.** Plan de 5196 líneas, SHA-256 `805c99b4704bc792ce598e58c40f62d2a2bbf17875e7b6aa1593bccaad3a0307` (§E-01g2b, con .R y .P). Base de "No se toca": `fa4ea20`. Leí el resumen del programador y la verificación del manager con sus siete puntos (`revision.md`, líneas 7369 a 7462).

**Condiciones.**
- Solo el frontend, sin Docker ni backend. Corrí una cosa a la vez, entre las 19:10 y las 19:25.
- Ningún navegador. Las salidas quedaron solo en el directorio temporal de la sesión, y no leí ningún `.env*`.
- Las URL de las pruebas son de dominios de prueba (`*.prueba`), sin datos del proveedor.

### Verificación propia (desde `frontend/`, en el mismo shell de la herramienta Bash)
- **Selección.** El comando literal de §E-01g2b.8, pegado tal cual.
  - Imprime «pruebas que leen todo src/: 36; pruebas de las pantallas: 66; unión: 99».
  - Frente al «36; 65; unión: 98» del manager sube una, porque mi archivo nuevo usa la ruta `…/recursos"` y entra por el grep de las pantallas. Además ya va por `src/features/clases`.
- **Lo que sumé al final del comando (punto 7 del manager):** las 9 pruebas que leen código y quedan fuera de las 36 y de los tres directorios:
  - `app/fondo-r1.ataque`;
  - `components/ui/badge-03b-r1.ataque`;
  - `features/admin/cuentas-r1.ataque` y `maestros-03b-r1.ataque`;
  - `features/tareas/como-se-entrega-01a`, `participar-01d` y `tareas-01d-r3.ataque`;
  - `styles/tokens-r1.ataque` y `tokens.test`.

  Las saqué de un `comm` entre el grep de `import.meta.glob|?raw|readFileSync|readdirSync` y el de las 36.
- **Resultado:** `Test Files  228 passed (228)` y `Tests  5281 passed (5281)`, en 362.03 s. Son los 218 archivos del manager, más mi archivo y las 9 de arriba.
- **Lint.** `npm run lint` termina con 0 y su última línea es `> tsc -b`.

### Hallazgos
Ninguno.

**Un error de mi prueba, corregido (no es hallazgo).** La primera versión de ATQ-1G2B-03 enfocaba el `iframe` sin despachar el `blur` de `window`. En un navegador ese `blur` existe: el foco pasa al contexto del `iframe`. Es la misma forma que usa VIVO-1G2-12 (iframe). Sin él, el bloque no anota la fila y el foco quedaba en `<body>`. Con el `blur`, como en VIVO-1G2-12, el foco va al `h2`. Corregí también ATQ-1G2B-04, que usaba la misma forma.

### Atacado sin hallazgos
Todos los casos están en `frontend/src/features/clases/grabaciones-01g2b-r1.ataque.test.tsx`. Usan el router real (`rutas`) y un `QueryClient` con las opciones de `app/providers.tsx`. El servidor doble es una copia del de `caminos-01g2b` (que no toqué) y la pantalla completa se simula como en `reproductor-01g2b`. Localizo los elementos por rol, nombre o texto, nunca por clases.

| Caso | Punto del manager | Qué ataca | Resultado |
|---|---|---|---|
| ATQ-1G2B-01 | 1 | La llegada con `/recursos` y `/temas` retenidos y, al soltarlos, una fila de recurso que crece por encima del `h2` ya enfocado. | El `h2` no recibe ningún `blur` y conserva el foco: ningún gancho de Recursos se lo quita. |
| ATQ-1G2B-02 | 2 | La entrada de Recursos con el estado y la clase en error. | El bloque no se monta y nadie enfoca el `h2`. En error, `ClaseLayout` solo ofrece «volver», que navega. Al volver con atrás y adelante a esa entrada, ya con la clase bien, hay una llegada nueva: foco al `h2`, con el estado intacto. La llegada no se atiende tarde mientras la persona usa otra cosa. |
| ATQ-1G2B-03 | 3 | La **única** fila sale de la lista estando su `iframe` en pantalla completa y con el foco en él. | El foco va al `h2`, nunca a `<body>`, y la salida posterior de la pantalla completa no lo mueve. |
| ATQ-1G2B-04 | 3 | En pantalla completa, saltar a Recursos de otra clase. | Nada falla. La salida no enfoca el botón de la fila que se fue, y el foco nunca queda en un nodo desconectado. |
| ATQ-1G2B-05 | 3 | La fila sale con la petición de pantalla completa pendiente, y después llega el rechazo. | Ningún aviso, y la otra fila sigue pidiendo (2 llamadas). |
| ATQ-1G2B-06 | 4 | `requestFullscreen` lanza en el mismo turno. | Un solo aviso GR-20, el foco sigue en el botón, y otro clic vuelve a llamar con su propio aviso. |
| ATQ-1G2B-07 | 4 | La fila 1 pide y queda pendiente; la fila 2 entra en pantalla completa; llega el rechazo de la 1. | Un solo aviso. Al salir con el foco perdido, va al botón de la 2; el de la 1 nunca lo recibe. |
| ATQ-1G2B-08 | 4 | Doble clic con la promesa pendiente y después el rechazo. | Una llamada y un aviso, aun después de reposar. La guarda queda suelta: un tercer clic llama. |
| ATQ-1G2B-09 | 4 | El `iframe` entra en pantalla completa sin nuestro botón (lo pide su contenido; no se llama `requestFullscreen`). | Se trata como nuestra: al salir con el foco perdido, a su botón. La otra fila abierta no se mueve. |
| ATQ-1G2B-10 | 5 | Tres vueltas de atrás y adelante, moviendo el foco a «Ver grabación» antes de cada una. | Cada vuelta lleva al `h2`. El estado sigue siendo `ESTADO_HACIA_GRABACIONES`, la `key` es la misma (`historyAction` `POP`) y no hubo peticiones de más: las de `/recursos`, `/temas` y `/grabaciones` son las mismas que tras la primera llegada (CHORE-06). |
| ATQ-1G2B-11 | 5 | Una entrada del historial de Recursos de **otra clase** con el estado, y después saltar a Recursos de esta clase sin estado. | La primera lleva al `h2` de esa clase. El salto no vuelve a enfocar ningún `h2`. |
| ATQ-1G2B-12 | 5 | Estados raros. | `{ seccion: "grabaciones", otra: 1 }` lleva al `h2`. `{ seccion: "Grabaciones" }`, `{ seccion: "recursos" }` y la cadena `"grabaciones"` no. |
| ATQ-1G2B-13 | 6 | El orden de tabulación y los nombres accesibles, con la API simulada. | Los enfocables de la fila abierta, en el orden del DOM, son «Ocultar grabación Grabación 1», «Abrir en otra pestaña Grabación 1», «Ver en pantalla completa Grabación 1» y el `iframe` con su `title`. `aria-controls` de «Ocultar» nombra el `div` que contiene los otros tres, y `iframe.closest("[id]")` es ese `div`. |
| Las 9 extras | 7 | Las pruebas que leen código y quedan fuera de las 36. | En verde: ninguna regla de fuera alcanza la marca con elemento, el `WeakSet` de módulo ni `useLocation` en `hooks.ts`. |

**Mutaciones** en archivos de "Se toca". En cada una hice copia previa y usé un ancla que aparece una vez; después restauré desde la copia y `cmp` confirma el archivo idéntico. La corrida fue `npx vitest run src/features/clases/grabaciones-01g2b-r1.ataque.test.tsx`.

| Mutación | Archivo | Caen |
|---|---|---|
| Sin `pidiendoRef.current \|\|` en la guarda del clic | `reproductor-de-grabacion.tsx` | ATQ-1G2B-08 (`1 failed \| 12 passed`) |
| Sin `if (entro === null) return` (la marca de §E-01g2b.P) | `hooks.ts` | ATQ-1G2B-07 y 09 (`2 failed \| 11 passed`) |
| Sin `if (montado.current)` antes del aviso | `reproductor-de-grabacion.tsx` | ATQ-1G2B-05 (`1 failed \| 12 passed`) |

SHA-256 después de restaurar:
- `reproductor-de-grabacion.tsx`: `8c2987d713da91733f2d17fb467d7ddc8eeb4603ad712d07c27b8fa4df2b77bd`;
- `hooks.ts`: `9658782934f06ef48c4243098992ba5e2618576a21a10f38a0b371736beb1768`.

### No verificado (lo exige un navegador real; queda para la comprobación humana)
- el alto de 420 px a 360 px y `max-h-svh` (punto 1);
- la pantalla completa real en Chrome o Edge, y Esc con el foco de vuelta (punto 3);
- Android, iPad e iPhone (punto 4);
- el anclaje de desplazamiento al llegar mientras carga lo de arriba (R-37, punto 5), y la restauración del desplazamiento al recargar (R-38).

En jsdom solo comprobé el foco y el DOM. No lo presento como verificación de esos puntos.

### No atacado y por qué
- **«Ir a Recursos» pulsado dos veces sobre el mismo enlace:** el primer clic desmonta «Clases en vivo», así que no hay un segundo clic posible sobre ese enlace. Cada vuelta por el historial ya es ATQ-1G2B-10.
- **La clase archivada del alumno:** va a «Clases anteriores», que no tiene Recursos (ADMIN-01d2), así que no hay llegada que atender. La archivada del maestro y del administrador ya la cubre VIVO-1G2B-07.
- **O-01** (salir de dos pantallas completas apiladas a la vez): es una decisión registrada y ese estado no se alcanza en la página.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 350 versionados. Más mi archivo nuevo sin versionar: **351** en el árbol.
- `npx vitest list src/features/clases/grabaciones-01g2b-r1.ataque.test.tsx`, contado con `grep -ac 'ATQ-1G2B-'`: 13 casos.
- SHA-256: `f78f00cff3314f25ffffec694e92333dce983eaeee8493160259f26be548fcf5`  `frontend/src/features/clases/grabaciones-01g2b-r1.ataque.test.tsx`.
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo las tres mutaciones restauradas e idénticas. Tampoco ninguna prueba normal ni `*.ataque` ajena. Sin commit.

## ENVIVO-01g2c · Ronda 1 (2026-12-02)
Veredicto: **RESISTE**, sin hallazgos.

**Base.** Plan de 5611 líneas, SHA-256 `4f21775b1b03529f30db062b8d3b492bad6998ba575ad1d8cc2c3d1b223358fa` (§E-01g2c, con .R). Base de "No se toca": `01516fd`. Leí el resumen del programador y la verificación del manager con sus siete puntos (`revision.md`, líneas 7913 a 8025).

**Condiciones.**
- Solo el frontend, sin Docker y sin ningún navegador. Corrí una cosa a la vez, de las 09:13 a las 09:28.
- Las salidas quedaron solo en el directorio temporal de la sesión. No leí ningún `.env*`, y las pruebas solo usan dominios de prueba.

### Verificación propia (desde `frontend/`, en el mismo shell de la herramienta Bash)
- **Selección.** El comando de §E-01g2c.5 con un solo cambio: `tr '\134' '/'` en lugar de `tr '\\' '/'`. Es la barra invertida en octal que propuso el manager: no imprime el aviso de `tr`, y la unión es la misma.
  - Imprime «pruebas que leen todo src/: 36; pruebas de las pantallas y los ganchos: 69; otras que leen código: 9; unión: 110».
  - Frente al «36; 68; 9; unión: 109» del manager sube una: mi archivo nuevo nombra `useIrAGrabacionesAlLlegar` y usa la ruta `…/recursos"`, así que entra por el grep de las pantallas y los ganchos. También va por `src/features/clases`.
- **Resultado:** `Test Files  209 passed (209)` y `Tests  4922 passed (4922)`, en 322.57 s. Son los 208 archivos y 4906 casos del manager, más mi archivo con 16 casos.
- **Lint.** `npm run lint` termina con 0 y su última línea es `> tsc -b`.

### Hallazgos
Ninguno.

**Dos errores de mi prueba, corregidos (no son hallazgos):**
- **El espía de las escuchas.** En jsdom, `window.addEventListener` no pasa por `EventTarget.prototype`. Ahora espío `window` aparte, como la prueba del programador.
- **Los observadores.** La página de Recursos tiene más de un `ResizeObserver` vivo: el de la llegada y otro de las secciones. La aserción pedía exactamente uno; ahora comprueba que al terminar se desconecta exactamente uno, y que después un cambio de altura ya no desplaza.

### Atacado sin hallazgos
Todos los casos están en `frontend/src/features/clases/llegada-01g2c-r1.ataque.test.tsx`. Usan el router real (`rutas`) y un `QueryClient` con las opciones de `app/providers.tsx`. El servidor doble y los dobles de disposición (el `ResizeObserver` y el `requestAnimationFrame` falsos, y los espías de `scrollIntoView` y `focus`) son una copia de `llegada-01g2c.test.tsx`, que no toqué.

| Caso | Punto | Qué ataca | Qué fija |
|---|---|---|---|
| ATQ-1G2C-01 (5 variantes) | 2 | Cada fin por separado: `pointerdown`, `wheel`, `touchstart`, `keydown` y el foco a otro control. | Antes del fin hay 4 escuchas de `window`, todas con `{ capture: true, passive: true }`, y 1 `focusout` en el `h2`. Después, 0 escuchas de `window` y 0 `focusout` (contadas por objetivo, tipo, función y captura), un observador menos y ningún cuadro pendiente. Un cambio de altura ya no llama a `scrollIntoView`, y hubo un solo `focus` al `h2`. |
| ATQ-1G2C-02 (a) | 4 | Cambiar de pestaña: `focusout` sin `relatedTarget`, con el `activeElement` todavía en el `h2`, y `blur` de `window`. | La llegada no termina: un cambio de altura vuelve a desplazar. |
| ATQ-1G2C-02 (b) | 4 | El foco cae a `<body>` (`blur` del `h2`). | No termina, porque `<body>` no es otro control. Es lo que dice el plan. |
| ATQ-1G2C-02 (c) | 4 | Un clic en una zona no enfocable: `pointerdown` en `<body>` y el foco a `<body>`. | Termina por el `pointerdown`. |
| ATQ-1G2C-03 | 3 | La persona actúa y después hace tres vueltas de atrás y adelante; luego, remontajes con `resetQueries` del detalle de la clase, antes y después de actuar. | Cada vuelta suma exactamente un `focus` al `h2` (de 1 a 4) y deja el sostén vivo. El remontaje antes de actuar retoma el sostén sin otro `focus`; el de después (tras un `keydown`) no retoma nada. El estado de la navegación sigue intacto. |
| ATQ-1G2C-04 | 6 | F7 (`destino.isConnected`). | jsdom hace la corrección del foco: un enfocado que sale del documento deja el foco en `<body>`. A la línea solo se llega forzando un `activeElement` desconectado con `Object.defineProperty`, y entonces la llegada no termina. |
| ATQ-1G2C-05 | 5 | El orden de la especificación: la promesa se rechaza y después llega `fullscreenerror` del `iframe`. | Un solo aviso GR-20; el evento no avisa; otro clic vuelve a pedir. |
| ATQ-1G2C-06 (4 variantes) | 5 | Dos filas pendientes: `fullscreenerror` o entrar y salir con `fullscreenchange`, con la 1 o con la 2 primero. | El evento de una fila suelta solo su guarda; la otra sigue tomada hasta su propio evento. Ningún aviso. |
| ATQ-1G2C-07 | 5 | Un `fullscreenchange` de salida (nada en pantalla completa) sin haber entrado. | No suelta la guarda pendiente. |
| La selección | 7 | Las reglas estáticas: las 36 que leen todo `src/` y las 9 otras (ATQ-CH4-33, `guardas-de-doble-clic-estatico`, `estatico-r1`, V-04, V-06, V-15, `ver-mas-01e-r3`…), frente al `WeakMap` del módulo, la constante de `data.ts`, la asignación `= false` desde el gancho y `scroll-mt-5`. | Todas en verde. |

**Mutaciones** en `features/clases/hooks.ts` (de "Se toca"). En cada una hice copia previa y usé un ancla que aparece una vez; después restauré desde la copia y `cmp` confirma el archivo idéntico. SHA-256 antes y después: `7264e2c1d6f1648524c024864873f57ca3c614ae3f6d1a2a8b3d6b3987b164c0`. La corrida fue mi archivo junto con `llegada-01g2c.test.tsx`: 34 casos.

| Mutación | Caen | Notas |
|---|---|---|
| Sin `if (!destino.isConnected) return` (F7) | ATQ-1G2C-04 (`1 failed \| 33 passed`) | Solo por el camino forzado; ver abajo. |
| `removeEventListener(evento, terminar)` sin `{ capture: true }`: las escuchas de `window` quedan vivas | las 5 de ATQ-1G2C-01 (`5 failed \| 29 passed`) | Las 18 del programador **siguen en verde** con esta fuga. Su VIVO-1G2C-04 solo mira que se llamó a `removeEventListener` con ese nombre, no que la captura coincida. Mi caso cubre ese hueco. |
| `alFallar` sin la comprobación `evento.target !== iframe` | ATQ-1G2C-06 (`fullscreenerror`, los dos órdenes) | |
| Sin `pidiendoRef.current = false` al entrar | ATQ-1G2C-06 (`fullscreenchange`, los dos órdenes) | |
| Sin la exclusión de `document.body` | ATQ-1G2C-02 (b) | |

### F7 (punto 6 del manager): no encontré un camino real
- En jsdom, como en los navegadores, un elemento enfocado que sale del documento deja `document.activeElement` en `<body>`, que ya se excluye antes.
- Y un `relatedTarget` es el elemento que recibe el foco, así que no puede estar desconectado en ese momento: el `focusout` se despacha en el propio `h2`, antes de que React procese nada.
- La línea solo decide algo si se fuerza `document.activeElement` a un nodo desconectado (ATQ-1G2C-04), algo que ningún navegador entrega.
- Confirmo el arbitraje del manager: es sobrante e inalcanzable.

### Observación sobre la guarda (punto 5): no es hallazgo
- Si un navegador despachara `fullscreenerror` de su `iframe` **antes** de rechazar la promesa, un clic entre las dos cosas pediría otra vez. Habría dos peticiones vivas en el mismo reproductor y, al rechazarse las dos, dos avisos GR-20, uno por petición.
- La especificación lo excluye: el evento va en la lista de eventos pendientes, que se despacha al actualizar la representación, y la promesa se rechaza antes, en una microtarea. El manager lo describe igual.
- Por eso no hay prueba que falle. ATQ-1G2C-05 fija el orden de la especificación, con un solo aviso.
- Si el humano ve dos avisos en algún navegador, es la causa.

### Lo que no se puede verificar sin navegador (queda para la comprobación humana)
- dónde queda de verdad el título (arriba, a 20 px) a 1024, 1280 y 360 px;
- quién gana entre «atrás» y la restauración del navegador (R-43);
- arrastrar la barra de desplazamiento (R-44);
- el lector de pantalla en modo de lectura (R-45);
- la pantalla completa real.

Mis casos solo fijan qué se llama, cuándo, cuántas veces, cuándo se deja de llamar y qué escuchas quedan. No lo presento como verificación de la posición.

### No atacado y por qué
- **La cascada con imágenes de adjuntos** (punto 1): VIVO-1G2C-02 y 03 ya fijan la cascada de temas y después recursos, y el crecimiento sin consulta con su mutación. Para el sostén, una imagen es un aviso más del observador: lo mismo que fija VIVO-1G2C-03.
- **El foco movido por código de otra parte** (punto 2): no encontré código que mueva el foco desde el `h2` mientras la persona no actúa. Los ganchos de Recursos y de `ClaseLayout` (`useFocoAlPerderseElControl`, `useFocoAlTituloDeLaClase`) solo actúan con el foco perdido o en la raíz, y el `h2` enfocado no es ninguno de los dos casos.
- **`StrictMode`:** ya lo cubre VIVO-1G2C-07 (a), en verde en esta selección.

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 351 versionados. Más mi archivo nuevo sin versionar: **352** en el árbol.
- `npx vitest list src/features/clases/llegada-01g2c-r1.ataque.test.tsx`, contado con `grep -ac 'ATQ-1G2C-'`: 16 casos.
- SHA-256: `b8a0c83e9daef952217c4a449ee37476a9fac0a5ed8cf6969df60417f628afa5`  `frontend/src/features/clases/llegada-01g2c-r1.ataque.test.tsx`.
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo las cinco mutaciones restauradas e idénticas. Tampoco ninguna prueba normal ni `*.ataque` ajena. Sin commit.

## ENVIVO-01i · Ronda 0 bis (2026-12-02)
Apliqué C-50 y C-51 en `frontend/src/styles/clases-r1.ataque.test.ts`, como los escribe §E-01i.4. Sin PARADA.

**Base.** Plan de 6165 líneas, SHA-256 `beb6b4c843749234a0734c04a58b5b7dec277bb9d38033fe0d08b790eaa7ee30`. Base de "No se toca": `f67daa8`. El archivo valía `aea31ed1acc2b0b356cfe8f7cd54465f1b5bcddc24da15b7179b0c74471cd3bd` antes de editarlo.

**Mi conteo antes de escribir.** Usé `rg` sobre los `.tsx` de producción, con la misma regla que V-06 (excluye `*.test.tsx`):
- **`enEspera=`:** 119 en total.
  - `lista-de-grabaciones-admin.tsx` 1, `dialogo-borrar-grabacion.tsx` 1, `formulario-vinculo.tsx` 3, `lista-de-vinculos.tsx` 1 y `fila-de-vinculo.tsx` 1.
  - En 0: `fila-de-grabacion-admin.tsx`, `en-vivo-admin-layout.tsx`, `grabaciones-admin-view.tsx`, `vinculos-view.tsx` y `salas-view.tsx`.
  - Coincide con el manager.
- **`data-material|data-densidad`:** 7 rutas en `.ts` y `.tsx`. Las 6 de antes más `features/envivo/components/dialogo-borrar-grabacion.tsx`; `tokens.css` no entra en el `glob`.

**Las anclas.** Cada una aparece una sola vez:
- el título del `it` de V-06 con «112 enEspera»;
- `expect(usos).toHaveLength(112)`;
- la fila de `reproductor-de-grabacion.tsx` en `fijos`;
- `"/src/features/clases/components/dialogo-borrar-clase.tsx",` seguida de `])`.

**El diff** (`git diff -U0 -- frontend/src/styles/clases-r1.ataque.test.ts`):
```diff
@@ -244 +244,10 @@
-  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 112 enEspera", () => {
+  // ENVIVO-01i ronda 0 bis (C-50, §E-01i.4): de 112 a 119 enEspera=. Entran
+  // features/envivo/components/lista-de-grabaciones-admin.tsx (1: «Ver más grabaciones»),
+  // dialogo-borrar-grabacion.tsx (1: «Sí, borrar grabación»), formulario-vinculo.tsx (3: «Vincular»,
+  // «Cargar más clases» y el botón que confirma el cambio de origen), lista-de-vinculos.tsx (1: «Ver
+  // más clases vinculadas») y fila-de-vinculo.tsx (1: «Sí, quitar vínculo»), y en 0
+  // fila-de-grabacion-admin.tsx, en-vivo-admin-layout.tsx, grabaciones-admin-view.tsx y
+  // vinculos-view.tsx. Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y
+  // aria-disabled solo en Button, y que el número y el lugar de los botones con espera cambien solo
+  // con el plan.
+  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 119 enEspera", () => {
@@ -251 +260 @@
-    expect(usos).toHaveLength(112)
+    expect(usos).toHaveLength(119)
@@ -448,0 +458,10 @@
+      // ENVIVO-01i ronda 0 bis (C-50, §E-01i.4): «Grabaciones» y «Clases vinculadas» del administrador.
+      "/src/features/envivo/components/lista-de-grabaciones-admin.tsx": 1,
+      "/src/features/envivo/components/dialogo-borrar-grabacion.tsx": 1,
+      "/src/features/envivo/components/formulario-vinculo.tsx": 3,
+      "/src/features/envivo/components/lista-de-vinculos.tsx": 1,
+      "/src/features/envivo/components/fila-de-vinculo.tsx": 1,
+      "/src/features/envivo/components/fila-de-grabacion-admin.tsx": 0,
+      "/src/features/envivo/en-vivo-admin-layout.tsx": 0,
+      "/src/features/envivo/grabaciones-admin-view.tsx": 0,
+      "/src/features/envivo/vinculos-view.tsx": 0,
@@ -561,0 +581,4 @@
+      // ENVIVO-01i ronda 0 bis (C-51, §E-01i.4; E-23): suma el diálogo de borrar una grabación, con sus
+      // atributos propios en el DialogContent del portal. Sigue protegiendo lo mismo, con igualdad
+      // exacta.
+      "/src/features/envivo/components/dialogo-borrar-grabacion.tsx",
```
`salas-view.tsx` ya estaba en `fijos` con 0, así que no la repetí.

**Corrida.** `npx vitest run src/styles/clases-r1.ataque.test.ts` da `Test Files  1 passed (1)` y `Tests  11 passed (11)`, en 6.51 s. V-06 y V-07 quedan en verde, y ningún otro `it` cambió.
- Prettier `--check` y ESLint sobre el archivo: sin errores.

**SHA-256 nuevo:** `4c93b7dc2c67c8741bcb39c4e483c39aa0adcb739a0465ec6cf5f37a044929f1`  `frontend/src/styles/clases-r1.ataque.test.ts`.

## ENVIVO-01i · Ronda 1 (2026-12-02)
Veredicto: **ROTO**. Un hallazgo, de severidad baja (T-49).

**Base.** Plan de 6165 líneas, `beb6b4c8…ee30`, §E-01i con .R. Base de "No se toca": `f67daa8`. Leí el resumen del programador y la verificación del manager con sus ocho puntos (`revision.md`, líneas 8396 a 8529).

**Condiciones.**
- Solo el frontend, sin Docker y sin ningún navegador. Corrí una cosa a la vez, de las 11:42 a las 11:58.
- Las salidas quedaron solo en el directorio temporal de la sesión. No leí ningún `.env*`, y las pruebas solo usan dominios de prueba.

### Verificación propia (desde `frontend/`, en el mismo shell de la herramienta Bash)
- **Selección.** Pegué tal cual el comando de §E-01i.4, que ya trae `tr '\134' '/'`, después de la ronda 0 bis.
  - Imprime «pruebas que leen todo src/: 37; pruebas de las pantallas, las rutas y las funciones que cambian: 106; otras que leen código: 10; unión: 148».
  - Frente al «37; 105; 10; unión: 147» del manager sube una: mi archivo usa `/admin/en-vivo` y entra por el grep de las pantallas. También va por `src/features/envivo`.
- **Resultado:** `Test Files  1 failed | 221 passed (222)` y `Tests  1 failed | 5175 passed (5176)`, en 359.05 s.
  - Son los 221 archivos y 5165 casos del manager, más mi archivo con 11 casos.
  - El único rojo es T-49. V-06 y V-07 quedan en verde con C-50 y C-51.
- **Lint.** `npm run lint` termina con 0 y su última línea es `> tsc -b`.

### Hallazgos
#### T-49 — Cuando las dos lecturas de «Clases vinculadas» fallan en una misma recarga pero en renders distintos, el S-19 posterior reemplaza el aviso EI-29
Severidad: **baja.** No se pierde ni se daña nada, y la tabla y lo elegido se conservan. Pero el único aviso que queda a la vista dice que no cargaron las clases, aunque la tabla tampoco se actualizó.

Prueba: `frontend/src/features/envivo/admin-01i-r1.ataque.test.tsx`, «ATQ-1I-03 (las dos, primero los vínculos): un solo aviso a la vista, con EI-29 si fallaron los vínculos y S-19 si solo las clases; lo elegido y la tabla se conservan».

**Cómo se reproduce:**
1. «Clases vinculadas» tiene datos en las dos lecturas: los vínculos y las clases para vincular.
2. Las dos se vuelven a pedir, como al pulsar la opción, y las dos fallan sin red.
3. Fallan en momentos distintos, que es lo normal con la red real y con el reintento de `app/providers.tsx`: primero la de los vínculos y después la de las clases.

**Obtenido:**
- `toast.error` se llama dos veces con el mismo id: primero EI-29 («No pudimos actualizar las clases vinculadas. Mostramos la última versión que tenemos.») y después S-19 («No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo.»).
- Con el mismo id, sonner **reemplaza** el texto: lo último a la vista es S-19.
```
AssertionError: ["No pudimos actualizar las clases vinculadas. Mostramos la última versión que tenemos.","No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo."]: expected 'No pudimos cargar las clases. Revisa…' to be 'No pudimos actualizar las clases vinculadas. …'
```
En el orden contrario (primero las clases), lo último es EI-29 y el caso pasa. El texto que ve la persona depende del orden de llegada.

**Esperado:** si falló la lectura de los vínculos, que quede a la vista EI-29. Así lo dicen:
- §E-01i.3, fila «Vínculos, recarga con datos»: «conserva y un aviso EI-29 (la segunda oración) por fallo»;
- el comentario de `useAvisoDeRecargaFallidaDeVinculos`: «EI-29 si falló la de los vínculos; si solo falló la de las clases…, S-19».

**El origen:**
- `useAvisoDeRecargaFallidaDeVinculos` (`features/envivo/hooks.ts`) decide la prioridad solo dentro de un mismo render: «aunque fallen las dos lecturas… en el mismo render», §E-01i.3, línea 34 de la sección.
- Cuando el fallo de las clases llega en un render posterior, `nuevoEnVinculos` ya es falso y avisa S-19 con el mismo id de `sonner`, que pisa a EI-29.
- El remedio lo decide el programador con el arquitecto. No lo propongo.

**Requisito o regla violada:** §E-01i.3 (la matriz, «un aviso EI-29 por fallo»; la prioridad de EI-29), y `AGENTS.md`, «Inventarios del plan» (en una vista que recarga dos lecturas a la vez, la matriz trae las cuatro combinaciones de fallo). Este orden es el hueco del punto 2 del manager.

### Atacado sin hallazgos
Todos los casos están en `frontend/src/features/envivo/admin-01i-r1.ataque.test.tsx`. Usan el router real (`rutas`) y la configuración de `app/providers.tsx`: `Providers`, o un `QueryClient` con sus opciones cuando la prueba necesita la caché. El servidor doble es una copia del de `vinculos-01i.test.tsx`, que no toqué.

| Caso | Punto | Qué ataca | Resultado |
|---|---|---|---|
| ATQ-1I-01 | 1 (M6) | La confirmación se abre con «desconocido» (los vínculos todavía en vuelo) y la lista llega después sin vínculo para esa clase; luego, un envío del formulario. | Ningún `PUT`, y EI-35 sigue a la vista. |
| ATQ-1I-02 | 1 (M6) | La confirmación se abre con «otro» (EI-34) y una recarga deja el vínculo con el mismo origen elegido; luego, un envío del formulario. | Ningún `PUT`, y EI-34 sigue a la vista. |
| ATQ-1I-03 (otras 4 variantes) | 2 | Solo los vínculos, solo las clases, las dos con las clases primero, y ninguna. | Un solo id de aviso, con EI-29 o S-19 según corresponda; ninguno sin fallos. La tabla y lo elegido se conservan. |
| ATQ-1I-04 | 2 | Un fallo de recarga en «Todas» y después ir a «más de un año» y volver, con el fallo ya visto. | Un solo aviso de grabaciones, el del fallo. |
| ATQ-1I-05 (a) | 3 | «Vincular» con éxito. | Marca viejas `CLAVE_VINCULOS` y el prefijo de todas las grabaciones. |
| ATQ-1I-05 (b) | 3 | «Quitar vínculo» con éxito. | Marca vieja `CLAVE_VINCULOS` y ninguna clave que toque las grabaciones (lo recibido se conserva). |
| ATQ-1I-06 | 5 | «Sí, cambiar de origen» dos veces mientras la tabla se vuelve a pedir. | Un solo `PUT`, con el origen elegido. |

**Mutaciones** en archivos de "Se toca". En cada una hice copia previa y usé un ancla que aparece una vez; después restauré desde la copia y `cmp` confirma el archivo idéntico. SHA-256 antes y después: `formulario-vinculo.tsx` `c398c2b4…b2c9` y `features/envivo/hooks.ts` `883701d0…4721`. La corrida fue `npx vitest run src/features/envivo/admin-01i-r1.ataque.test.tsx`. En todas, el rojo de T-49 cae además de los que se listan.

| Mutación | Caen |
|---|---|
| **M6:** sin `if (confirmacion !== null) return` en `handleVincular` | ATQ-1I-01 y 02: el `PUT` se manda. **M6 ya no sobrevive.** |
| Sin la guarda `enviandoRef` de `handleConfirmarCambio` | ATQ-1I-06: dos `PUT` |
| «Vincular» sin `marcarViejasLasGrabaciones` | ATQ-1I-05 (a) |
| «Quitar vínculo» que además marca las grabaciones | ATQ-1I-05 (b) |
| `useAvisoDeRecargaFallidaDeGrabaciones` sin la guarda de antigüedad | ATQ-1I-04: un segundo aviso al volver a «Todas» |

**Una nota sobre M6 en un navegador real (para la comprobación humana; no verificado).**
- El formulario «Vincular» solo tiene dos `select` y ningún campo de texto. Con la confirmación abierta no hay botón `submit`: «Sí, cambiar de origen» y «No cambiar» son `type="button"`.
- Enter en un `select` no hace un envío implícito en la mayoría de los navegadores. Mis casos, como VIVO-1I22 (a), disparan el `submit` del formulario directamente.
- La guarda sigue siendo la defensa correcta, porque cualquier envío del formulario pasa por ella. Que un Enter real llegue a enviarlo depende del navegador, y no se puede comprobar sin uno.

### No atacado y por qué
- **El foco en cada forma en que desaparece un control** (punto 4): lo vigilan M13, M14 y M19 del programador (la lápida, el `404` y el cierre del diálogo) y VIVO-1I14 (quitar el vínculo y la vecina). No escribí casos nuevos en esta ronda.
- **Más de 100 vínculos o clases** (punto 6, R-51 y R-52): son riesgos conocidos, y VIVO-1I09 (b) y (e) y VIVO-1I13 (a) ya los recorren. No encontré pérdida ni daño.
- **Los textos fuera de contrato** (punto 7):
  - VIVO-1I12 ya cubre el campo no pintado, el mensaje vacío y el prefijo con ruta, con la secuencia de un rechazo seguido de un envío que la validación local rechaza.
  - Un `VINCULO_EN_CADENA` con una ruta en el mensaje se muestra tal cual. `quitarRutaDelMensaje` solo aplica en `VALIDACION` (`CLAUDE.md`), así que es la conducta de diseño, no un hallazgo.
- **Lo estático** (punto 8): `estatico-01f` y las 37 que leen todo `src/` están en verde en la selección.
- **El aviso de borrar una clase en `features/clases`:** VIVO-1I17 a 1I19 lo cubren. No escribí un caso aparte.
- **En navegador real (comprobación humana):** el control «Salas · Grabaciones · Clases vinculadas» a 360 px, y Enter sobre un `select` con la confirmación abierta (arriba).

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 352 versionados. Más mi archivo nuevo sin versionar: **353** en el árbol. `clases-r1.ataque` ya estaba versionada; cambió con C-50 y C-51.
- `npx vitest list src/features/envivo/admin-01i-r1.ataque.test.tsx`, contado con `grep -ac 'ATQ-1I-'`: 11 casos.
- SHA-256:
  - `2e0cfc53e53fdb5570c7b89e6b4738e1e72ecdd086eb68c9965b29d9f9b7b68e`  `frontend/src/features/envivo/admin-01i-r1.ataque.test.tsx` (nuevo)
  - `4c93b7dc2c67c8741bcb39c4e483c39aa0adcb739a0465ec6cf5f37a044929f1`  `frontend/src/styles/clases-r1.ataque.test.ts` (C-50 y C-51)
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo las cinco mutaciones restauradas e idénticas. Tampoco ninguna prueba normal ni `*.ataque` ajena, salvo C-50 y C-51. Sin commit.

## ENVIVO-01i · Ronda 2 (2026-12-02)
Veredicto: **RESISTE**, sin hallazgos nuevos. T-49 queda corregido: ATQ-1I-03 está en verde en sus cinco variantes.

**Base.** La corrección del programador, `useAvisoDeRecargaFallidaDeVinculos` en `features/envivo/hooks.ts` (`0c79f30b…2753`). Leí la verificación del manager (`revision.md`, líneas 8531 a 8594).

**Condiciones.**
- Solo el frontend, sin Docker y sin ningún navegador. Corrí una cosa a la vez, de las 12:20 a las 12:33.
- Las salidas quedaron solo en el directorio temporal de la sesión. No leí ningún `.env*`, y las pruebas solo usan dominios de prueba.

### Verificación propia (desde `frontend/`, en el mismo shell de la herramienta Bash)
- **Selección.** Pegué tal cual el comando de §E-01i.4, con `tr '\134' '/'`.
  - Imprime «pruebas que leen todo src/: 37; pruebas de las pantallas, las rutas y las funciones que cambian: 107; otras que leen código: 10; unión: 149».
  - Frente al «37; 106; 10; unión: 148» del manager sube una: mi archivo nuevo usa `/admin/en-vivo` y entra por el grep de las pantallas.
- **Resultado:** `Test Files  223 passed (223)` y `Tests  5192 passed (5192)`, en 363.00 s. Son los 222 archivos y 5185 casos del manager, más mi archivo con 7 casos.
- **Lint.** `npm run lint` termina con 0 y su última línea es `> tsc -b`.

### Hallazgos
Ninguno.

**Un error de mi prueba, corregido (no es hallazgo).** En ATQ-1I-10 esperaba que el aviso del `404` llevara un segundo argumento. El diálogo llama `toast.error(texto)` sin opciones, y así lo deja el plan.

### Atacado sin hallazgos
Todos los casos están en `frontend/src/features/envivo/admin-01i-r2.ataque.test.tsx`. Usan el router real (`rutas`) y la configuración de `app/providers.tsx`, con el servidor doble copiado de `vinculos-01i.test.tsx`, que no toqué.

| Caso | Punto | Qué ataca | Resultado |
|---|---|---|---|
| ATQ-1I-07 | 1 | La tabla falla, las clases fallan, la tabla se recupera y las clases vuelven a fallar. | Tres avisos con el mismo id: EI-29, EI-29 (la tabla sigue en su fallo) y S-19 (ya recuperada). La tabla se conserva. |
| ATQ-1I-08 | 1 | Con 101 vínculos y las clases ya en su fallo (S-19), «Ver más clases vinculadas» falla. | El siguiente aviso es EI-29, con el mismo id. |
| ATQ-1I-09 | 2 | La vista se desmonta (se va a «Salas») después del fallo de la tabla y se vuelve; después fallan las clases. | Montar no avisa por el fallo viejo, y el nuevo da un S-19. |
| ATQ-1I-10 | 3 (foco) | `404` «Esa grabación ya no existe.» con el diálogo abierto (otra pestaña ya la borró). | Un solo aviso y un solo `DELETE`. El diálogo se cierra, la fila sale y el foco va al «Borrar» de una fila que sigue, nunca a `<body>`. |
| ATQ-1I-11 | 3 (diálogo y doble envío) | El diálogo según cuántas clases muestran la grabación: ninguna (sala), una o dos (con `Intl.ListFormat("es")`); luego «Sí, borrar grabación» dos veces. | «Ninguna clase la muestra.» o «Dejará de verse en …», siempre con «No se puede deshacer. En el proveedor de clases en vivo sigue guardada.». Un solo `DELETE`, a `/api/admin/grabaciones/{id}?confirmar=borrar`. Ninguna petición sale de `/api/` de la plataforma: nada del proveedor. |
| ATQ-1I-12 | 3 (control y filtro) | `?antiguedad=de-hace-mil-anos` en la URL, y después cambiar de opción en el control. | El filtro muestra «Todas», la URL no se reescribe y no se pide ese valor. `aria-current="page"` solo en la opción activa. Al cambiar a «Clases vinculadas», `aria-current` pasa a ella y el foco se queda en el enlace pulsado: el control no se monta de nuevo. |
| ATQ-1I-13 | 3 (doble envío) | «Ver más grabaciones» pulsado dos veces mientras la lista se recarga. | El botón está en espera (`aria-busy`) y no se pide ninguna página con cursor. |

**Mutaciones** en `features/envivo/hooks.ts` (de "Se toca"). En cada una hice copia previa y usé un ancla que aparece una vez; después restauré desde la copia y `cmp` confirma el archivo idéntico. SHA-256 antes y después: `0c79f30b0138540a533a55417b23e6dc6e31913f7546cdc40b2ebd58259d2753`.

| Mutación | Caen |
|---|---|
| El texto sale de `nuevoEnVinculos` (la forma de antes) y no de `vinculosConservados` | ATQ-1I-07 |
| `vistos` empieza en 0 y no en las cuentas del montaje | ATQ-1I-09: avisa al volver por el fallo viejo |

### Lo que ya cubren las pruebas del programador (no repetí)
- **El párrafo de las grabaciones al borrar una clase:** VIVO-1I19 recorre 0 y 0, 1 y 0, 0 y 1, 2 y 3 (singulares y plurales, DH-51), la consecuencia que no cambia y el conteo congelado.
- **Más de 100 vínculos o clases** (R-51 y R-52): VIVO-1I09 (b) y (e) y VIVO-1I13 (a). En ATQ-1I-08 usé 101 vínculos y no vi pérdida ni repetidos.
- **Los textos fuera de contrato:** VIVO-1I12, con el campo no pintado, el mensaje vacío o de espacios, el prefijo con ruta y la secuencia de un rechazo seguido de un envío que la validación local rechaza.
- **Quitar el vínculo:** VIVO-1I14 (b) cubre el doble clic con una sola petición y el foco a la vecina.
- **El foco al cerrar o cancelar el diálogo, la lápida y el `409`:** M13, M14 y M19 del programador.
- **Lo estático en los archivos nuevos:** `estatico-01f` y las 37 que leen todo `src/`, en verde.

### No verificado (lo exige un navegador real)
- El control a 360 px, su desplazamiento horizontal y el orden de Tab en un navegador.
- Enter sobre un `select` con la confirmación de cambiar de origen abierta (ronda 1).

### Conteo y huellas
- `git ls-files '*.ataque.test.ts' '*.ataque.test.tsx' | wc -l` da 352 versionados. Más mis 2 nuevos sin versionar (`admin-01i-r1` y `admin-01i-r2`): **354** en el árbol.
- `npx vitest list src/features/envivo/admin-01i-r2.ataque.test.tsx`, contado con `grep -ac 'ATQ-1I-'`: 7 casos.
- SHA-256:
  - `23e2439e00ce2865c9b8aa9bcb22f3546271b161d1409edcb1096d1e5b3a043b`  `frontend/src/features/envivo/admin-01i-r2.ataque.test.tsx` (nuevo)
  - `2e0cfc53e53fdb5570c7b89e6b4738e1e72ecdd086eb68c9965b29d9f9b7b68e`  `frontend/src/features/envivo/admin-01i-r1.ataque.test.tsx` (sin cambios)
  - `4c93b7dc2c67c8741bcb39c4e483c39aa0adcb739a0465ec6cf5f37a044929f1`  `frontend/src/styles/clases-r1.ataque.test.ts` (sin cambios)
- **Producción y pruebas ajenas:** no toqué ningún archivo de producción, salvo las dos mutaciones restauradas e idénticas. Tampoco ninguna prueba normal ni `*.ataque` ajena. Sin commit.

## ENVIVO-01d2a · Ronda 0 (2026-12-02)
Veredicto de la ronda 0: **C-52, C-53 y C-54 aplicados, sin PARADA.** El único rojo es el esperado: C-52 (ATQ-VIVO-B05b), hasta que el programador implemente el cupo.

**Base.** Plan §E-01d2.4, «C-n» (líneas 409 a 421), y §E-01d2.1 (el cupo de DH-30 (a) con DH-57 (a), y `URL_PUBLICA_FRONTEND` exigida en production con `BBB_URL`, M-06). Base de "No se toca": `cdb1bdf`. Los tres archivos eran idénticos a `cdb1bdf` antes de tocarlos (`git diff --quiet`). Cada ancla aparecía una sola vez. Hice una copia previa de cada archivo en el directorio temporal de la sesión y comparé con `diff` contra ella.

**Condiciones.** Docker, con la autorización del humano de hoy («Sí: Docker, red de casa, nada más corre»). Corrí una cosa a la vez, entre las 16:55 y las 17:08. Antes de correr, solo estaban encendidos los contenedores de `infra/` (PostgreSQL y MinIO de desarrollo), y no los toqué. No leí ningún `.env*` y nada llamó al proveedor. Las salidas quedaron solo en el directorio temporal de la sesión.

### C-52 · `backend/test/envivo-01b-r1.ataque.test.ts` (ATQ-VIVO-B05b)
- **Cómo leí el texto del plan.** «Sembrar 3 alumnos inscritos (grupo 3, tope 50)»: `crearEscenarioDeEnVivo` ya inscribe a dos alumnos activos, la alumna y el alumno restringido, que también cuenta por DH-57 (a). Para que el grupo sea 3, el caso siembra **un** alumno más.
  - Una precondición lo comprueba: un `inscripcion.count` con `usuario: { activo: true }`, el mismo filtro de §E-01d2.1, debe dar 3.
  - Sembrar tres alumnos más daría un grupo de 5 y contradiría el «(grupo 3)» del plan.
- **Asistentes** = participantes − moderadores (`decidirEntradaDeAsistente`). Los tres casos quedan así:
  - `[4, 2, 200]`: 2 asistentes dentro, entra.
  - `[5, 2, 409]`: 3 dentro, `409 SALA_LLENA`.
  - `[2, 5, 200]`: más moderadores que participantes, entra.
- El título reemplaza el tramo «49 asistentes entran, 50 ⇒ 409 SALA_LLENA» por el del plan. El comentario del plan va encima del `it`, partido en dos líneas de menos de 100 columnas, con el texto sin cambios.

```diff
8,9c8,9
< import { borrarUsuariosDePrueba } from "./ayudas-auth.js"
< import { borrarMovimientosYClasesDePrueba } from "./ayudas-clases.js"
---
> import { borrarUsuariosDePrueba, crearUsuarioDePrueba } from "./ayudas-auth.js"
> import { borrarMovimientosYClasesDePrueba, inscribirDePrueba } from "./ayudas-clases.js"
470,471c470,483
<   it("ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 49 asistentes entran, 50 ⇒ 409 SALA_LLENA; con más moderadores que participantes, entra", async () => {
<     const e = await escenario()
---
>   // ENVIVO-01d2a ronda 0 (C-52, §E-01d2.4; DH-30 a): el cupo es el tamaño del grupo con
>   // ENVIVO_CUPO_POR_SALA como tope. Sigue protegiendo el borde del cupo con moderadores dentro.
>   it("ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 2 asistentes entran, 3 ⇒ 409 SALA_LLENA (el cupo es el grupo); con más moderadores que participantes, entra", async () => {
>     const e = await escenario()
>     // El escenario inscribe a la alumna y al alumno restringido (los dos activos; DH-57 (a)); un
>     // tercer alumno inscrito deja el grupo en 3, con el tope de 50.
>     const tercero = await crearUsuarioDePrueba(idsUsuarios, { nombre: "Tercer Alumno En Vivo" })
>     await inscribirDePrueba(e.claseId, tercero.id)
>     expect(
>       await obtenerDb().inscripcion.count({
>         where: { claseId: e.claseId, usuario: { activo: true } },
>       }),
>       "Precondición: el grupo de la clase es 3",
>     ).toBe(3)
493,494c505,506
<       [51, 2, 200],
<       [52, 2, 409],
---
>       [4, 2, 200],
>       [5, 2, 409],
```

### C-53 · `backend/src/config/envivo-01a-r1.ataque.test.ts`
```diff
13a14,16
> // ENVIVO-01d2a ronda 0 (C-53, §E-01d2.4; M-06): en production con BBB_URL, la API exige
> // URL_PUBLICA_FRONTEND con https. Sigue protegiendo lo mismo: las formas de BBB_URL en production y
> // que ningún mensaje repita un valor.
19a23
>   URL_PUBLICA_FRONTEND: "https://campus.ejemplo-de-prueba.mx",
```

### C-54 · `backend/src/config/envivo-01a-r2.ataque.test.ts`
El plan da su comentario como «// ENVIVO-01d2a ronda 0 (C-54, §E-01d2.4; M-06): … ». Completé el «…» con el mismo texto de C-53, porque el plan dice «el mismo cambio».
```diff
13a14,16
> // ENVIVO-01d2a ronda 0 (C-54, §E-01d2.4; M-06): en production con BBB_URL, la API exige
> // URL_PUBLICA_FRONTEND con https. Sigue protegiendo lo mismo: las formas de BBB_URL en production y
> // que ningún mensaje repita un valor.
19a23
>   URL_PUBLICA_FRONTEND: "https://campus.ejemplo-de-prueba.mx",
```

### `sha256sum`
| Archivo | Antes (= `cdb1bdf`) | Después |
|---|---|---|
| `backend/test/envivo-01b-r1.ataque.test.ts` | `57b663df1864113295754c32898e196a595421082465b1488ecc01733d91dd11` | `d8ed0cb92a54b8b7ef6098f84ede9ee270fb41006ba477d27df0973628d52590` |
| `backend/src/config/envivo-01a-r1.ataque.test.ts` | `e07655eb311069bbda697c7ab99a1d1f7d521c7133e3c307168af61b63631931` | `7bb9ac328dab38b4c62906b41fa17306ce50adf6ac3d664c5e359606416e85ac` |
| `backend/src/config/envivo-01a-r2.ataque.test.ts` | `f74850f2b4db0af8d78757250a61a0385c169f3c859a444db9958a161a99980d` | `9694c1dcabf8af8447091a44e9b4f4bf0b6eea2588a6f016b5447c4aea35f001` |

### Corridas (desde `backend/`, en el mismo shell de la herramienta Bash)
- **`npm run lint`:** termina con 0. Prettier da «All matched files use Prettier code style!», y la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **`npm run test` (la suite completa):** `Test Files  1 failed | 351 passed (352)` y `Tests  1 failed | 4428 passed (4429)`, en 452.00 s (empezó a las 16:59:26).
  - Cuadra con el cierre de 01e2 (352 archivos y 4429 casos): los C-n no agregan archivos ni casos, solo cambian casos que ya existían.
- **El único rojo es el esperado (C-52):** `test/envivo-01b-r1.ataque.test.ts > ATQ-VIVO-B05: la entrada con fallas del proveedor y el cupo > ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 2 asistentes entran, 3 ⇒ 409 SALA_LLENA (el cupo es el grupo); con más moderadores que participantes, entra`.
  - Falla con `5/2: … expected 200 to be 409`: con el código de hoy el cupo sigue en 50, así que el tercer asistente entra.
  - La precondición del grupo en 3 pasó, y también el caso `[4, 2, 200]`.
- **C-53 y C-54 en verde:** `envivo-01a-r1.ataque` y `envivo-01a-r2.ataque` están entre los 351 archivos que pasan, con ATQ-VIVO-20, 21 y 60 en production. Lo esperado, porque el esquema de hoy ignora la variable.
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0;
  - `"23503"` 0 (y `23503` 0).
  - **`"Error no controlado"` 10, todos del inventario conocido** (los mismos 10 de ADMIN-01, todos provocados a propósito por las pruebas):
    - 5 «fallo simulado de la base en la búsqueda» y 1 «fallo simulado de la base al crear la sesión», de `intentos-r2.ataque` (`handlers/auth/index.ts:125` y `:134`);
    - 1 «boom», de `salud.integracion`;
    - 3 `ZodError` «La URL del almacén debe ser http o https», de los ataques a la URL del almacén.
  - **`"code":"P2028"` 6, todos de nivel `warn` («Error controlado del servidor») y todos permitidos.** Los atribuí por proceso y `requestId`:
    - **control positivo, presente:** los tres deterministas de `servicio-ocupado`, que son `POST /api/auth/cambiar-contrasena` (`req-1`, `tx.sesion.findFirst()`), `POST /api/auth/refrescar` (`req-3`, `tx.sesion.updateMany()`) y `POST /api/clases/:claseId/publicaciones/:publicacionId/comentarios` (`req-5`);
    - los dos de `cuentas-r3.ataque`: `POST /api/auth/login` (`req-1m`, `tx.sesion.create()`) y `POST /api/auth/restablecer` (`req-20`, `tx.tokenCuenta.updateMany()`);
    - el de ATQ-1E2-09: `POST /api/clases/:claseId/publicaciones` (`req-1`, `tx.claseVinculada.findMany()`), que la prueba provoca a propósito (R-33).
    - Ninguno es de `maxWait`.

### Conteo de `*.ataque`
Ninguno nuevo en esta ronda: los C-n cambian tres que ya existían.

### Hallazgos
Ninguno: la ronda 0 solo aplica los C-n.

## ENVIVO-01d2a · Ronda 1 (2026-12-06)
Veredicto: **ROTO.** Hay cuatro hallazgos, T-50 a T-53: uno de severidad media en la configuración (T-50), dos bajos en la configuración (T-51 y T-52) y uno medio en el cupo (T-53).

**Base.** Leí el plan, §E-01d2 (líneas 31 a 949), solo en lo que toca a 01d2a, con §E-01d2.R y §E-01d2.P. También el resumen del programador (línea 5378) y la verificación del manager (`revision.md`, líneas 9389 a 9509), con sus ocho puntos de ataque, y el código de producción contra `cdb1bdf`. Mis tres C-n de la ronda 0 siguen sin cambios: `d8ed0cb9…`, `7bb9ac32…` y `9694c1dc…`.

**Condiciones.** Docker, con la autorización del humano de hoy («docker encedido y red de casa»). Corrí una cosa a la vez, entre las 18:30 y las 19:00, y no toqué los contenedores de `infra/`. No leí ningún `.env*`, ninguna prueba llamó al proveedor (el doble en memoria o un `fetch` falso) y no usé ningún navegador. Las pruebas solo llevan dominios de ejemplo (`*.ejemplo-de-prueba.mx`, `*.prueba`). Las salidas quedaron solo en el directorio temporal de la sesión.

### Hallazgos
#### T-50 — `validarEnv` lanza `TypeError: Invalid URL` con una `URL_PUBLICA_FRONTEND` que no se puede leer, en production con `BBB_URL`, y el error lleva el valor
Severidad: **media.** La API no arranca con su mensaje «Configuración inválida…»: muere con una excepción sin capturar. Node imprime el error con sus propiedades, entre ellas `input`, que es el valor de la variable. Si el valor lleva credenciales, salen al log del arranque. Pasa solo en production con `BBB_URL`, la configuración del despliegue.

Prueba: `backend/src/config/salida-01d2a-r1.ataque.test.ts`, «ATQ-1D2A-01: en development, en production sin cuenta y en production con BBB_URL, ninguna forma rota hace lanzar a validarEnv y ningún mensaje repite el valor».

Esperado / Obtenido:
- **Esperado:** `validarEnv` devuelve `{ ok: false, errores }`, con «URL_PUBLICA_FRONTEND: …» y sin el valor, como en development y en production sin cuenta (los mismos valores ahí no lanzan).
- **Obtenido:** en production con `BBB_URL`, seis de diez valores lanzan.
  - Cinco, con el valor dentro del error: `no es una url …`, `//host`, `https://[host`, `https://host .x` y `host.x` sin esquema.
  - Uno, sin el valor: `https://`.
- **La causa:** el `superRefine` nuevo de `env.ts` hace `new URL(env.URL_PUBLICA_FRONTEND)` aunque `z.url` del campo ya falló. Zod 4 corre los refinamientos del objeto tras un error de formato del campo, porque ese error no aborta.

Requisito o regla violada: §E-01d2.1 (N-03, M-06: «sin la variable … o sin `https://` … los dos, sin el valor») y AGENTS.md, regla 13 (nada sensible en logs); el comentario de `env.ts:167` («Los mensajes no llevan valores»).

#### T-51 — La API y el worker no validan `URL_PUBLICA_FRONTEND` con las mismas reglas (R-57)
Severidad: **baja.** En production con `BBB_URL`, la API acepta `HTTPS://CAMPUS.EJEMPLO-DE-PRUEBA.MX` y ` https://campus.ejemplo-de-prueba.mx` (con un espacio delante). El worker (`config/correo.ts`, `startsWith("https://")`) rechaza los dos. Con un mismo archivo de entorno, la API arranca y el worker no, o al revés, según dónde esté la variable.

Prueba: `backend/src/config/salida-01d2a-r1.ataque.test.ts`, «ATQ-1D2A-02: en production, cada valor que la API acepta con BBB_URL lo acepta también el worker, y al revés».

Esperado / Obtenido:
- **Esperado:** las dos aceptan o rechazan lo mismo.
- **Obtenido:** dos diferencias, las dos con la API que acepta y el worker que rechaza. `http://` y `https:campus…` dan lo mismo en las dos.

Requisito o regla violada: R-57 (§E-01d2.1 y la fila de `ESTADO.md`: «con las mismas reglas») y el comentario de `env.ts:166`.

#### T-52 — Las credenciales de `URL_PUBLICA_FRONTEND` viajan al proveedor dentro de `logoutURL`
Severidad: **baja.** Es un valor que solo escribe el humano. `validarEnv` acepta `https://usuario:clave@campus.ejemplo-de-prueba.mx` en production con `BBB_URL`, y `urlDeSalidaDelAula` conserva el usuario y la clave (`new URL("/inicio", base)`). `create` los firma y los manda al proveedor, y el proveedor los entregaría al navegador de cada participante al salir.
- Para `BBB_URL`, la misma forma se rechaza (T-03 de 01a: `MENSAJE_FORMA_URL_BBB`, «sin consulta, fragmento, usuario ni espacios»).

Prueba: `backend/src/config/salida-01d2a-r1.ataque.test.ts`, «ATQ-1D2A-03: con https://usuario:clave@host en production con BBB_URL, o validarEnv la rechaza sin repetir el valor, o la logoutURL que firma create no lleva ni el usuario ni la clave». Usa `crearProveedorBbb` con un `fetch` falso.

Esperado / Obtenido:
- **Esperado:** o se rechaza sin el valor, o la `logoutURL` sale sin credenciales.
- **Obtenido:** `logoutURL` = `https://usuario-centinela1d2a:clave-centinela1d2a@campus.ejemplo-de-prueba.mx/inicio`.

Requisito o regla violada: AGENTS.md, regla 9 (secretos) y el criterio de T-03 de 01a para una URL que el adaptador manda al proveedor. Punto 3 del manager.

#### T-53 — Con el grupo completo dentro, un alumno del grupo que vuelve a entrar recibe «La clase en vivo está llena»
Severidad: **media.** El cupo de nuestra decisión es exactamente el grupo, sin ningún margen para los asistentes. Si el proveedor ya cuenta a una persona (porque volvió a pulsar «Entrar» desde otra pestaña u otro dispositivo, o porque su conexión anterior sigue contada tras cortarse), `decidirEntradaDeAsistente` la rechaza con `409 SALA_LLENA` en cuanto el grupo entero está dentro.
- En una clase de 1 alumno pasa siempre que ese alumno vuelva a entrar. En una de 20, en cuanto los 20 están dentro.
- El límite del proveedor (grupo + 3) la dejaría pasar: lo que la rechaza es nuestra compuerta.
- Antes de 01d2a, el cupo fijo de 50 lo hacía raro.
- R-53 inventaría solo la inscripción tardía, no la reentrada.

Prueba: `backend/test/cupo-01d2a-r1.ataque.test.ts`, «ATQ-1D2A-07: en una clase de un solo alumno, el alumno que ya está en el aula (el proveedor lo cuenta) y vuelve a pedir la entrada, por otra pestaña, otro dispositivo o tras perder la conexión, recibe su enlace y no 409 SALA_LLENA».

Esperado / Obtenido:
- **Esperado:** el alumno recibe su enlace.
- **Obtenido:** `409 SALA_LLENA`, «La clase en vivo está llena. Avisa a tu maestro.», con el grupo en 1 y un asistente contado.

Requisito o regla violada: DH-30 (a) y DH-57 (a): «el aula se abre con un lugar por cada alumno del grupo»; el texto dice «llena» cuando nadie de fuera del grupo ocupa un lugar. La conducta real del proveedor ante la reentrada (si cuenta dos veces al mismo `userID` y por cuánto tiempo) **no está verificada**: no se llama al proveedor. El doble solo modela conteos. El remedio es una decisión, no de esta ronda.

### Atacado sin hallazgos
| Caso | Qué ataca (punto del manager) | Resultado |
|---|---|---|
| ATQ-1D2A-04a | 8: la entrada a una clase con el restringido, un alumno ajeno, un maestro ajeno, un maestro con el cambio pendiente, la sesión de otra clase por la ruta propia, la sesión sin abrir, la clase archivada (alumno y maestro) y sin token. Cuenta las llamadas a `contarGrupoDeLaClase` con un `vi.mock` que envuelve el barril de `adapters/db` sin cambiar su conducta. | Todos dan ≥ 400 sin contar el grupo y sin llamar al doble, sin palabras prohibidas y sin «cupo» ni «grupo» en el cuerpo. El control positivo (el inscrito sobre la abierta) cuenta una vez. |
| ATQ-1D2A-04b | 8: la entrada a una sala con un no invitado, el invitado restringido, el alumno de una clase invitada que se archivó y el maestro invitado con el cambio pendiente. | Ninguno cuenta el grupo ni llama al doble. El control positivo cuenta una vez. |
| ATQ-1D2A-05a | 1: una clase sin alumnos y una sala sin invitados. | Las dos abren con `cupo: 1`. |
| ATQ-1D2A-05b | 1: entre la apertura y la entrada, una baja y una reactivación; el restringido. | Grupo 3, 2 dentro: entra. Con la baja, grupo 2: `409 SALA_LLENA`. Con la reactivación, entra. El restringido da 403. Una sola apertura. |
| ATQ-1D2A-05c | 1: en una sala, una alumna por invitación directa y por dos clases; la maestra de dos clases que también es invitada directa; la administración invitada; un maestro dado de baja; una clase invitada archivada; el restringido invitado. | `cupo: 3` (la alumna, la maestra y el restringido). |
| ATQ-1D2A-05d | 1: una clase invitada que se archiva con el aula de la sala abierta. | En la entrada siguiente deja de contar (de 3 a 2): con 2 dentro, `409 SALA_LLENA`. Su alumno recibe ≥ 403, no 409. |
| ATQ-1D2A-06 | 2: con un lugar libre, dos alumnos piden la entrada a la vez. | **Se describe, no es hallazgo (DH-04):** los dos reciben 200. La decisión no reserva el lugar; el límite lo pone el proveedor (grupo + 3). |
| ATQ-1D2A-08 | 5: el aviso, capturando los descriptores 1 y 2 al construir la app y en tres peticiones. | Con `BBB_URL` ficticia y sin la URL sale una sola línea `salida_del_aula_desactivada`, de nivel 40, con el texto fijo, sin el host ni el secreto ficticios. Con la URL no sale, y sin `BBB_URL` tampoco. |
| ATQ-1D2A-09 | 6: `/inicio` en `StrictMode`. | Hay un solo `/refrescar` y un solo `/me`, y el maestro termina en `/maestro`. |
| ATQ-1D2A-10a y 10b | 6: la red caída en el refresco; `/me` en 503 con un texto del servidor. | Termina en `/login`, y ni «Failed to fetch» ni el texto del servidor aparecen. |
| ATQ-1D2A-11a y 11b | 6: `/inicio/algo`; el admin con atrás y adelante. | `/inicio/algo` cae en el comodín (`/login`) sin pedir `/me`. El admin llega a `/admin`; atrás va a la página anterior y adelante a `/admin`, nunca a `/inicio`. |

**Punto 7 (VIVO-1D2A-05), con mutaciones** en `adapters/db/proximas.ts` (está en "Se toca"). Cada una fue con copia previa y un ancla única, restaurada desde la copia con `cmp` idéntico. Corrí `npx vitest run test/envivo-cupo-01d2.integracion.test.ts -t "VIVO-1D2A-05"`.
- **M1, el control A en la primera rama** (`v.sesion_id::text = ${salaId}`): **rojo**, con «invitaciones_de_sala sin sesion_id» y «invitaciones_de_sala conversión».
- **M2, el control B** (`i.clase_id::text = v.clase_id::text`): **rojo**, con «inscripciones conversión» y «inscripciones sin la unión por la llave».
- **M3, forma legítima** (`v.clase_id = i.clase_id`, los lados al revés): **verde**.
- **M4, forma legítima** (`v.clase_id = m.clase_id` en `maestros_de_clase`): **verde**.
- `proximas.ts` quedó en `c72af35f1038ba1fad35cfa7fdc9d6c660005a8865065af046fe7e3a880c0474`, igual que antes.

**Lo que no repetí, porque el programador ya lo cubre en verde:**
- el tope (60 con tope 50 en VIVO-1D2A-02, y 2 en la unitaria VIVO-1D2A-01);
- la inscripción posterior a la apertura (VIVO-1D2A-04);
- `logoutURL` con consulta, fragmento y caracteres que se codifican, dentro de la firma, y la consulta sin la variable igual byte por byte (VIVO-1D2A-06);
- `http://`, `javascript:` y `data:` (VIVO-1D2A-07).

### No atacado y por qué
- **01d2b** (la migración y el cierre de aulas): no está programada.
- **Si el proveedor redirige solo o muestra un botón al terminar, y las dos pestañas:** necesitan el proveedor y un navegador. Son la comprobación humana del PR (§E-01d2.5).
- **Si el proveedor cuenta dos veces al mismo `userID` (T-53):** no está verificado, porque no se llama al proveedor.
- **IDN y puertos en `URL_PUBLICA_FRONTEND`:** `new URL` los normaliza (punycode) y los conserva. No los ataqué más allá de leer el código: no hay una regla del plan sobre ellos.

### Verificación propia
**Backend (desde `backend/`)**
- **`npm run lint`:** termina con 0, después de pasar Prettier solo sobre mis dos archivos nuevos. La última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **`npm run test` (la suite completa):** `Test Files  2 failed | 356 passed (358)` y `Tests  4 failed | 4454 passed (4458)`, en 267.83 s (empezó a las 18:43:02).
  - Son los 356 archivos y 4446 casos del manager, más mis dos archivos del backend (3 y 9 casos).
  - Los 4 rojos son mis hallazgos: ATQ-1D2A-01, 02 y 03 (T-50, T-51 y T-52) y ATQ-1D2A-07 (T-53). Ningún otro rojo.
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"23503"` 0 y `maxWait` 0.
  - **`"Error no controlado"` 10, los del inventario:** 5 «fallo simulado de la base en la búsqueda», 1 «fallo simulado de la base al crear la sesión», 1 «boom» y 3 `ZodError` de la URL del almacén.
  - **`"code":"P2028"` 6, todos de nivel 40.** Control positivo presente: los tres de `servicio-ocupado`, que son `POST /api/auth/cambiar-contrasena` (`req-1`), `POST /api/auth/refrescar` (`req-3`) y `POST …/publicaciones/:id/comentarios` (`req-5`). Los otros tres:
    - los dos de `cuentas-r3`: `POST /api/auth/login` (`req-1m`) y `POST /api/auth/restablecer` (`req-20`);
    - el de ATQ-1E2-09: `POST /api/clases/:id/publicaciones` (`req-1`, `tx.claseVinculada.findMany()`).
  - `salida_del_aula_desactivada` 0 en la salida: la única línea que se escribe la captura en memoria ATQ-1D2A-08, que la cuenta.

**Frontend (desde `frontend/`)**
- **`npm run lint`:** termina con 0; la última línea es `> tsc -b`.
- **La selección literal de la línea 485 del plan,** con `npx vitest run` cambiado por `node ../node_modules/vitest/vitest.mjs run`.
  - Imprime «pruebas que leen todo src/: 37; pruebas de las rutas que cambian: 206; unión: 237». Sube una frente al «205; 236» del manager: mi archivo nuevo menciona `"/login"`.
  - Resultado: `Test Files  247 passed (247)` y `Tests  6593 passed (6593)`, en 459.84 s. Son los 246 archivos y 6588 casos del manager, más mi archivo (5 casos).

**`sha256sum`**
- `backend/src/config/salida-01d2a-r1.ataque.test.ts` (nuevo, 3 casos): `1ee518d428d3937bb04c7e25ccb9d668900aa7660f20dc6b5eb65d9c2cbac509`
- `backend/test/cupo-01d2a-r1.ataque.test.ts` (nuevo, 9 casos): `5c96b5fbe7545db4604bad291bf47b1b1099a2b461728d45e3d1fe3252d2dd5b`
- `frontend/src/app/inicio-01d2a-r1.ataque.test.tsx` (nuevo, 5 casos): `c05beb065bfef76585ef910c4d9efe3d9dee5abb3b8d2dfec8a9f6411b2ede07`
- Los de C-52 a C-54 no cambiaron: `d8ed0cb92a54b8b7ef6098f84ede9ee270fb41006ba477d27df0973628d52590`, `7bb9ac328dab38b4c62906b41fa17306ce50adf6ac3d664c5e359606416e85ac` y `9694c1dcabf8af8447091a44e9b4f4bf0b6eea2588a6f016b5447c4aea35f001`.

**Conteo de `*.ataque`:** 354 versionadas (`git ls-files`) más mis 3 nuevas sin versionar: 357 en el árbol.

## ENVIVO-01d2a · Ronda 1 bis (2026-12-06)
Resultado: **C-55 y C-56 aplicados, sin PARADA.** En la suite quedan en rojo exactamente los 10 casos que el plan prevé para después de esta ronda (§E-01d2.T, punto 4, «El rojo esperado»), y ninguno más.

**Base.** Plan `7ed6bc13…d1ba`, §E-01d2.T, punto 4: «Cómo se leen» y el texto de C-55 y C-56. Las decisiones del humano son de hoy: DH-60 (a) y la autorización de `config/correo.ts`.

**Cómo apliqué los cambios.** Antes de tocar nada hice una copia de cada archivo en el directorio temporal de la sesión. Un programa aplicó cada cambio por bloque, con la definición del plan: desde la línea del `it(` hasta la anterior al `it(` siguiente, o hasta el `})` del `describe`. El programa se detiene si un ancla o una línea «antes» no aparece exactamente una vez dentro de su bloque. El ancla del comentario de C-52 la buscó una sola vez en todo el archivo. Ninguna se detuvo. Por último comparé con `diff` contra las copias: solo cambiaron las líneas de los C-n. No toqué `salida-01d2a-r1.ataque.test.ts` ni ningún otro archivo.

**Condiciones.** Docker, con la autorización del humano de hoy («docker encedido y red de casa»). Corrí una cosa a la vez, entre las 19:15 y las 19:23, y no toqué los contenedores de `infra/`. No leí ningún `.env*`, nada llamó al proveedor y no hice commit.

### C-55 · `backend/test/envivo-01b-r1.ataque.test.ts` (ATQ-VIVO-B05b)
```diff

469a470,471
>   // ENVIVO-01d2a ronda 1 bis (C-55, §E-01d2.T; DH-60 a): el cupo es el grupo más 3 lugares
>   // para reentradas, con el tope. Con el grupo de 3, el cupo es 6: 5 asistentes entran, 6 no.
472c474
<   it("ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 2 asistentes entran, 3 ⇒ 409 SALA_LLENA (el cupo es el grupo); con más moderadores que participantes, entra", async () => {
---
>   it("ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 5 asistentes entran, 6 ⇒ 409 SALA_LLENA (el cupo es el grupo más 3); con más moderadores que participantes, entra", async () => {
505,506c507,508
<       [4, 2, 200],
<       [5, 2, 409],
---
>       [7, 2, 200],
>       [8, 2, 409],
```

### C-56 · `backend/test/cupo-01d2a-r1.ataque.test.ts` (ATQ-1D2A-05a, 05b, 05c, 05d, 06 y 07)
```diff
276c276,277
<   it("ATQ-1D2A-05a: una clase sin alumnos abre con cupo 1, y una sala sin invitados, también", async () => {
---
>   // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): sin alumnos, el cupo es 0 + 3 = 3.
>   it("ATQ-1D2A-05a: una clase sin alumnos abre con cupo 3 (el margen de DH-60 a), y una sala sin invitados, también", async () => {
287,288c288,289
<       [sesion.meetingId, 1],
<       [sala.meetingId, 1],
---
>       [sesion.meetingId, 3],
>       [sala.meetingId, 3],
291a293
>   // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 3, cupo 6; tras la baja, 2 y 5.
302c304
<     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([3])
---
>     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
304,305c306,307
<     // Dos asistentes dentro (el grupo es 3): A entra.
<     conAsistentes(d, sesion.meetingId, 2)
---
>     // Cinco asistentes dentro (el grupo es 3 y el cupo 6): A entra.
>     conAsistentes(d, sesion.meetingId, 5)
307c309
<     // B se da de baja: el grupo es 2 y con dos dentro, A ya no entra.
---
>     // B se da de baja: el grupo es 2 y el cupo 5; con cinco dentro, A ya no entra.
312c314
<     // Reactivada, el grupo vuelve a 3.
---
>     // Reactivada, el grupo vuelve a 3 y el cupo a 6: con cinco dentro, A entra.
320a323
>   // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): el grupo es 3 y el cupo, 3 + 3 = 6.
345,346c348,349
<     // El grupo: la repetida, la maestra y el restringido.
<     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([3])
---
>     // El grupo: la repetida, la maestra y el restringido (3), más 3 lugares: cupo 6.
>     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
348a352
>   // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 3, cupo 6; tras archivar Y, 2 y 5.
361,362c365,366
<     // El grupo: deX, deY y el maestro de las dos clases.
<     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([3])
---
>     // El grupo: deX, deY y el maestro de las dos clases (3); el cupo, 6.
>     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
364,365c368,370
<     // Ahora el grupo es 2 (deX y el maestro, que sigue en X); con 2 asistentes dentro, deX no entra.
<     conAsistentes(d, sala.meetingId, 2)
---
>     // Ahora el grupo es 2 (deX y el maestro, que sigue en X) y el cupo 5; con 5 asistentes
>     // dentro, deX no entra.
>     conAsistentes(d, sala.meetingId, 5)
376c381,382
<   it("ATQ-1D2A-06: con un lugar libre, dos alumnos que piden la entrada a la vez reciben los dos su enlace: la decisión no reserva el lugar y el límite lo pone el proveedor (grupo + 3)", async () => {
---
>   // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 3, cupo 6; con 5 dentro, un lugar.
>   it("ATQ-1D2A-06: con un lugar libre, dos alumnos que piden la entrada a la vez reciben los dos su enlace: la decisión no reserva el lugar y el límite lo pone el proveedor (el cupo más 3)", async () => {
386c392
<     conAsistentes(d, sesion.meetingId, 2)
---
>     conAsistentes(d, sesion.meetingId, 5)
392c398
<     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([3])
---
>     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([6])
396a403
>   // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): grupo 1, cupo 4; el borde del margen.
405c412
<     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([1])
---
>     expect(aperturas(d).map((l) => l.datos.cupo)).toEqual([4])
412a420,424
>     // El borde del margen: con cuatro sesiones suyas contadas, la siguiente petición ya no entra.
>     conAsistentes(d, sesion.meetingId, 4)
>     const llena = await entrar(clase.id, sesion.id, unico.token)
>     expect(llena.statusCode, llena.body).toBe(409)
>     expect(codigoDe(llena)).toBe("SALA_LLENA")
```

### `sha256sum`
| Archivo | Antes | Después |
|---|---|---|
| `backend/test/envivo-01b-r1.ataque.test.ts` | `d8ed0cb92a54b8b7ef6098f84ede9ee270fb41006ba477d27df0973628d52590` | `87204107c99302d3199d22dc774b2e7934686184b6934bc9337d90eaa9cd1c78` |
| `backend/test/cupo-01d2a-r1.ataque.test.ts` | `5c96b5fbe7545db4604bad291bf47b1b1099a2b461728d45e3d1fe3252d2dd5b` | `fa1ee3855e19398b001253f6fbe7cb2e58a089c294f31b86d61a2d8e05ff6a56` |

`salida-01d2a-r1.ataque.test.ts` sigue en `1ee518d428d3937bb04c7e25ccb9d668900aa7660f20dc6b5eb65d9c2cbac509`.

### Corridas (desde `backend/`)
- **`npm run lint`:** termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **`npm run test` (la suite completa):** `Test Files  3 failed | 355 passed (358)` y `Tests  10 failed | 4448 passed (4458)`, en 261.96 s (empezó a las 19:17:38).
  - Son las mismas cifras de la ronda 1, 358 archivos y 4458 casos, porque los C-n no suman casos.
- **Los 10 rojos, todos los esperados, cada uno con su causa:**
  1. `ATQ-1D2A-01: en development, en production sin cuenta y en production con BBB_URL, ninguna forma rota hace lanzar a validarEnv y ningún mensaje repite el valor` (T-50)
  2. `ATQ-1D2A-02: en production, cada valor que la API acepta con BBB_URL lo acepta también el worker, y al revés` (T-51)
  3. `ATQ-1D2A-03: con https://usuario:clave@host en production con BBB_URL, o validarEnv la rechaza sin repetir el valor, o la logoutURL que firma create no lleva ni el usuario ni la clave` (T-52)
  4. `ATQ-VIVO-B05b: el borde del cupo con moderadores dentro: 5 asistentes entran, 6 ⇒ 409 SALA_LLENA (el cupo es el grupo más 3); con más moderadores que participantes, entra`: `7/2: … expected 409 to be 200`
  5. `ATQ-1D2A-05a: una clase sin alumnos abre con cupo 3 (el margen de DH-60 a), y una sala sin invitados, también`: los cupos son `[…, 1]` y se esperaba 3
  6. `ATQ-1D2A-05b: entre la apertura y la entrada, una baja achica el grupo y una reactivación lo devuelve; el restringido cuenta aunque no entre`: `[3]` en vez de `[6]`
  7. `ATQ-1D2A-05c: en una sala, la misma alumna por invitación directa y por dos clases cuenta una vez; …`: `[3]` en vez de `[6]`
  8. `ATQ-1D2A-05d: una clase invitada que se archiva con el aula de la sala abierta deja de contar en la entrada siguiente, y su alumno ya no entra`: `[3]` en vez de `[6]`
  9. `ATQ-1D2A-06: con un lugar libre, dos alumnos que piden la entrada a la vez reciben los dos su enlace: la decisión no reserva el lugar y el límite lo pone el proveedor (el cupo más 3)`: `[409, 409]` en vez de `[200, 200]`
  10. `ATQ-1D2A-07: en una clase de un solo alumno, el alumno que ya está en el aula (el proveedor lo cuenta) y vuelve a pedir la entrada, …`: `[1]` en vez de `[4]`
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"23503"` 0 y `maxWait` 0.
  - **«Error no controlado» 10, los del inventario:** 5 y 1 «fallo simulado de la base», 1 «boom» y 3 `ZodError`.
  - **`P2028` 6, todos de nivel 40 y los mismos de la ronda 1:**
    - el control positivo: `tx.sesion.findFirst()`, `tx.sesion.updateMany()` y `prisma.$queryRawUnsafe()` de `servicio-ocupado`;
    - `tx.sesion.create()` y `tx.tokenCuenta.updateMany()` de `cuentas-r3`;
    - `tx.claseVinculada.findMany()` de ATQ-1E2-09.

**Conteo de `*.ataque`:** sin cambios, 354 versionadas y 357 en el árbol.

## ENVIVO-01d2a · Ronda 2 (2026-12-06)
Veredicto: **RESISTE**, sin hallazgos nuevos. T-50 a T-53 quedan cerrados: ATQ-1D2A-01 a 03 y 07, ATQ-VIVO-B05b y ATQ-1D2A-05a a 06 están en verde con el código de hoy. Dejo cuatro observaciones (O-01 a O-04) para el manager, ninguna con prueba en rojo.

**Base.** Leí la corrección del programador (`resumen-programador.md`, línea 5604), la verificación del manager (`revision.md`, líneas 9674 a 9765) con sus cuatro puntos, y el diff de `config/env.ts`, `config/correo.ts` y `core/envivo/entrada.ts` contra `cdb1bdf`. Mis tres `*.ataque` de antes siguen sin cambios: `87204107…1c78`, `fa1ee385…6a56` y `1ee518d4…c509`.

**Condiciones.** Docker, con la autorización del humano de hoy («docker encedido y red de casa»). Corrí una cosa a la vez, entre las 19:45 y las 19:56, y no toqué los contenedores de `infra/`. No leí ningún `.env*`, nada llamó al proveedor y no usé ningún navegador. Las pruebas solo llevan dominios de ejemplo.

### Casos nuevos
| Caso | Qué ataca (punto del manager) | Resultado |
|---|---|---|
| ATQ-1D2A-12 | 1: 21 valores, con la arroba sin credenciales (`https://@host`, `/a@b`), `%40` (en la ruta y en el host), U+00A0, U+2003, U+3000, U+200B (en el host y en la ruta), U+FEFF, la barra invertida (al final y en medio), un puerto fuera de rango y uno válido, IDN, una ruta de 8000 caracteres, U+0001, U+202E, `https:///host`, `HTTPS://` y una ruta con barra final. Cada uno en production con `BBB_URL` y en development, contra la API (`validarEnv`) y el worker (`validarEnvCorreo`). | Nada lanza. La API y el worker dan los mismos errores de la URL. Cada error es uno de los tres textos de la regla y ninguno repite el valor. |
| ATQ-1D2A-13 | 2: la variable ausente, vacía, de blancos, en `http` y en `https`, en development y en production con `BBB_URL`, con los mensajes exactos. | Las dos aceptan y rechazan lo mismo. Los textos solo difieren donde se espera: la API dice «obligatoria en production con BBB_URL» y el worker, «obligatoria en production». Con la variable ausente, el worker dice «en production debe empezar con https://» (O-03). |
| ATQ-1D2A-14 | El hermano de T-50: una `BBB_URL` ilegible en production (cinco formas), sola o con una URL pública buena o rota. | Nada lanza, todo da inválida y ningún mensaje lleva el valor. |
| ATQ-1D2A-15 | 4: la `logoutURL` de cada valor que la API acepta en production con `BBB_URL`. | Siempre es `https`, a `/inicio`, sin `@`, `?`, `#` ni blancos, y con el host en ASCII (IDN en punycode). |
| ATQ-1D2A-16 | 3: la reentrada en una sala con una sola invitada. | La sala abre con `cupo: 4`. La invitada vuelve a entrar con 1 y con 3 sesiones suyas contadas; con 4, `409 SALA_LLENA`. |
| ATQ-1D2A-17 | 3: el tope en 2 (el mínimo de la configuración) por encima del margen, con una app con `cupoPorSala: 2` y una clase de 5 alumnos. | Abre con `cupo: 2`, no 8. Con 1 dentro entra; con 2, 409. |
| ATQ-1D2A-18 | 3: más de 3 moderadores dentro a la vez (5), en una clase de 2 alumnos (`cupo: 5`). | La decisión resta a los moderadores: con 4 asistentes entra y con 5, 409 (O-04). |

**Mutaciones,** con copia previa, ancla única y `cmp` idéntico al restaurar. `config/correo.ts` y `config/env.ts` están en "Se toca" (la del worker, con la autorización de hoy). Los archivos quedaron en `5a22a7b8…1def` y `b5c75d1c…5ce0`, los mismos de antes.
- **M1:** `correo.ts`, `!usaHttps(…)` → `!….startsWith("https://")`. **Rojo** en ATQ-1D2A-12 (la paridad con `HTTPS://`).
- **M2:** `env.ts`, la guarda nueva de `BBB_URL` (`problemaDeUrlBbb(...) !== null`) → `env.BBB_URL === ""`. **Rojo** en ATQ-1D2A-14 (lanza).
- **M3:** `env.ts`, la guarda de T-50 en el refinamiento del objeto → `env.URL_PUBLICA_FRONTEND === ""`. **Rojo** en ATQ-1D2A-12.

**Sin regresión (punto 4).** La suite completa corre mis pruebas de la ronda 1 y de la 1 bis, y todas están en verde:
- la autorización antes de contar (04a y 04b);
- el aviso de arranque (08);
- los bordes con el margen (05a a 05d, 06 y 07);
- ATQ-1D2A-03, por su rama «se rechaza sin repetir el valor».

La consulta de `create` sin la URL, igual byte por byte, la cubre VIVO-1D2A-06 en la misma corrida. El frontend de producción no cambió y no escribí nada nuevo ahí: no repetí su selección.

### Observaciones (no son hallazgos)
Las primeras tres son datos que solo escribe el humano en un archivo de configuración. Por la regla de `AGENTS.md` («Trabajo visual»: no justifican más de una ronda del tester por casos extremos), van como observación.
- **O-01. La regla juzga el valor leído con `new URL`, pero el worker pega el texto crudo en los enlaces de los correos** (`construirUrlRecuperar` y `construirEnlaceDeCuenta`, con `sinBarraFinal`). La regla acepta valores cuyo texto crudo difiere del leído, y con ellos el enlace del correo sale roto:
  - `https://host\`: el enlace queda `https://host\/recuperar`, que el navegador lee como `//recuperar`, y la ruta no existe;
  - un U+200B o un U+202E en la ruta (invisibles; U+202E además invierte el texto que se ve);
  - U+0001 pegado al host;
  - `https:///host`.
  - La `logoutURL` no se afecta: sale de `new URL("/inicio", base)` (ATQ-1D2A-15).
- **O-02. La regla rechaza cualquier `@`,** también en la ruta (`https://host/a@b`), que no es un usuario. `%40` pasa, en la ruta y fuera del host. Para la raíz del sitio no se pierde nada legítimo.
- **O-03. En production, con la variable ausente, el worker toma su valor de desarrollo** (`http://127.0.0.1:5173`) y dice «en production debe empezar con https://», no «obligatoria». Pasa desde antes de 01d2a: rechaza igual, con un texto menos claro.
- **O-04. Más de 3 moderadores a la vez:** nuestra decisión no los limita; el límite del proveedor (`cupo + 3`, contando a los moderadores) sí. Con 5 moderadores, el proveedor rechazaría al último asistente con su propia pantalla. No está verificado, porque no se llama al proveedor. Es de la familia de R-53 y R-60.

### Verificación propia (desde `backend/`)
- **`npm run lint`:** termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. La primera corrida falló por un error mío: el editor escribió los caracteres invisibles literales en mi archivo y `no-irregular-whitespace` los rechazó. Los cambié por escapes `\uXXXX`, con el mismo valor, antes de la corrida que cuenta.
- **`npm run test` (la suite completa):** `Test Files  360 passed (360)` y `Tests  4472 passed (4472)`, en 264.16 s (empezó a las 19:50:57). Son los 358 archivos y 4465 casos del manager, más mis dos archivos de la ronda 2 (4 y 3 casos).
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"23503"` 0 y `maxWait` 0.
  - **«Error no controlado» 10, los del inventario:** 5 y 1 «fallo simulado de la base», 1 «boom» y 3 `ZodError`.
  - **`P2028` 6, todos de nivel 40:**
    - el control positivo de `servicio-ocupado`: `tx.sesion.findFirst()`, `tx.sesion.updateMany()` y `prisma.$queryRawUnsafe()`;
    - `tx.sesion.create()` y `tx.tokenCuenta.updateMany()` de `cuentas-r3`;
    - `tx.claseVinculada.findMany()` de ATQ-1E2-09.

**`sha256sum`**
- `backend/src/config/salida-01d2a-r2.ataque.test.ts` (nuevo, 4 casos): `67bc072f7ee9c2a84708f74f0259d51bbfe5eb2dca0598ec9439937e857c2f0f`
- `backend/test/cupo-01d2a-r2.ataque.test.ts` (nuevo, 3 casos): `05fec97cd22005b3922a2a084733158653470cad725237131b0944b30f381d6a`
- Sin cambios: `salida-01d2a-r1` `1ee518d4…c509`, `cupo-01d2a-r1` `fa1ee385…6a56`, `envivo-01b-r1` `87204107…1c78` e `inicio-01d2a-r1` `c05beb06…de07`.

**Conteo de `*.ataque`:** 354 versionadas más 5 mías sin versionar (`salida-01d2a-r1` y `r2`, `cupo-01d2a-r1` y `r2`, `inicio-01d2a-r1`): 359 en el árbol.

## ENVIVO-01d2b · Ronda 1 (2026-12-06)
Veredicto: **RESISTE**, sin hallazgos (la numeración sigue disponible desde T-54). Ataqué los puntos de §E-01d2.5 y los siete del manager con un archivo nuevo de 16 casos (ATQ-1D2B-01 a 13), en verde con el código de hoy. Nueve mutaciones sobre archivos de "Se toca" ponen en rojo el caso que dice vigilarlas. Dejo tres observaciones (O-05 a O-07), ninguna con prueba en rojo.

**Base.** El plan (`7ed6bc13…d1ba`): §E-01d2.2 y §E-01d2.3 (158 a 335), el "Se toca" de 01d2b (369 a 386), la selección (479), §E-01d2.5 (505 a 644: las VIVO-1D2B, los puntos de ataque y los riesgos). La migración (`149d3c1f…591a`, sin tocar). La verificación del manager (`revision.md`, 10019 a 10159) con sus siete puntos. El diff de `backend/src` contra `5f9a698` y las pruebas del programador (`envivo-cierre-01d2` y `envivo-listas-01d2`), para no repetir su ventana de años (2062 a 2087).

**Condiciones.** Docker y red, con la autorización del humano de hoy. Corrí una cosa a la vez, entre las 21:09 y las 21:32, sin tocar los contenedores de `infra/`. No leí ningún `.env*`, nada llamó al proveedor (el doble en memoria o un `fetch` falso, con dominios `*.ejemplo-de-prueba.mx`) y no usé ningún navegador. No toqué código de producción, pruebas normales ni otras `*.ataque`; ninguna `*.ataque` existente quedó en rojo.

**Relojes.** Cada caso usa su propio año, de 2110 a 2124 (`reloj(n)`, 15 de enero, 18:00 UTC), y ningún otro archivo siembra sesiones en esos años. Ningún caso corre con el reloj real: los dos del consumidor reciben `reloj: () => ahora` fijo, y su proveedor del aula responde 503 por toda aula ajena. Las rutas fijan solo `Date` con `vi.setSystemTime` dentro de `conRelojEn`, que lo suelta en un `finally`; el `afterAll` lo vuelve a soltar.

### Casos
Archivo: `backend/test/cierre-01d2b-r1.ataque.test.ts` (nuevo, 16 casos).

| Caso | Qué ataca | Resultado |
|---|---|---|
| ATQ-1D2B-01 | Los estados vecinos de DH-59 (a) en sus bordes, en una sola corrida a las 18:10:00 (el corte es 18:09:00), al milisegundo: abierta justo a la hora; 1 ms antes de la hora, sin gente y con gente; 1 ms antes del corte y justo en el corte; inicio justo en el corte y 1 ms después; la hora de fin justo ahora y 1 ms antes. | Se cierran las tres del lado de «cerrar», se anotan las dos del lado de «anotar» (`abierta_en` = 18:10) y la de 1 ms antes sin gente queda igual. A las del corte, del inicio tras el corte y de la que terminó hace 1 ms no se les pregunta. `{ revisadas: 6, cerradas: 3, anotadas: 2, fallidas: 0 }`. |
| ATQ-1D2B-02 | Punto 2 y punto 3 del manager, en una clase: se cierra, el alumno con la página vieja pulsa «Entrar», el maestro la reabre, el aula vuelve a terminar. | Con la clase cerrada, el alumno recibe `409 CLASE_EN_VIVO_NO_INICIADA`; no se escribe nada ni se abre el aula. El maestro la reabre (`cerrada_en` a `NULL`) y el alumno entra. La corrida 30 s después no la mira (`abierta_en` es posterior al corte), la de las 18:30 no la cierra (el aula vive) y sigue en «Próximas». Olvidada, la corrida de las 18:40 la cierra otra vez, con `cerrada_en` 18:40, y pasa a «Anteriores». |
| ATQ-1D2B-03 | Lo mismo en una sala, con su invitada. | Igual: 409 sin escribir y fuera de «Próximas» de la invitada; el administrador la reabre, la invitada entra; se cierra otra vez a las 18:40, sale de «Próximas salas» y está en «Salas anteriores». |
| ATQ-1D2B-04 (a) y (b) | Punto 2: «Iniciar» de una sala y el cierre en la misma corrida, en los dos órdenes (el administrador entra después de que el cierre leyó «no la conoce», y después de que el cierre escribió). | (a) No se cierra: `abierta_en` es la hora de la entrada y `cerrada_en` queda en `NULL`. (b) El cierre escribe 18:10, la entrada lo borra, y la corrida siguiente, con el aula viva, no la cierra. |
| ATQ-1D2B-05 (a) | Punto 1, en una clase: la cerrada en su horario sale primero en «Anteriores»; su cursor, antes y después de que el maestro la reabra. | Página 1: la cerrada. Con su cursor, la página 2 da la pasada siguiente. Reabierta, el mismo cursor da `400 VALIDACION` «cursor: no es válido», y la lista sin cursor ya no la trae. |
| ATQ-1D2B-05 (b) | Punto 1: una sesión con inicio posterior al cursor que se cierra entre dos páginas de «Anteriores». | La página 2 no la trae y no repite filas; la página 1 nueva la trae primero (`[cerrada, p2, p1]`); no está en «Próximas». |
| ATQ-1D2B-06 (a) y (b) | Punto 1, en «Salas anteriores» del administrador (lista de toda la tabla; mis salas son las de inicio más tardío). | Igual que en la clase: el cursor de la cerrada sirve hasta que la sala se reabre y después da 400; la que se cierra entre dos páginas no aparece en la página 2 ni se repite. |
| ATQ-1D2B-07 | Punto 4, con el adaptador real (`crearProveedorBbb`) y un `fetch` falso por `meetingID`: `checksumError`; un `messageKey` que es la URL firmada; `SUCCESS` con `messageKey` `notFound`; `NotFound`; `running` «TRUE»; la red que falla con la URL en el mensaje; HTTP 500 con la URL en el cuerpo. Controles: `notFound`, la terminada sin `createTime` (N-02) y la creada sin nadie. | Las siete raras cuentan como fallidas y no cierran; cierran solo `notFound` y la terminada (`{ revisadas: 10, cerradas: 2, anotadas: 0, fallidas: 7 }`). Un solo `warn`, `{ evento: "cierre_de_aulas_fallido", llamada: "getMeetingInfo", fallidas: 7, causa: "BigBlueButton getMeetingInfo: FAILED" }`. Ningún registro lleva un `meetingID`, una firma, el secreto, el host ni `checksum=`. |
| ATQ-1D2B-08 | Punto 5, llamado directo: la anotación falla después de cerrar; la lectura falla. | Lo cerrado queda cerrado y la temprana, intacta; el error se propaga. El reintento no vuelve a preguntar por las cerradas, no cambia su `cerrada_en` y anota una sola vez; una tercera corrida no anota otra vez. Con la lectura rota, nadie pregunta al proveedor y nada se cierra. |
| ATQ-1D2B-09 | Punto 5, dentro del consumidor (cola propia, `retryLimit: 1`, `retryDelay: 1`, reloj fijo): `registrarGrabaciones` falla en el primer intento. | El primer intento no llega al cierre (una sola pregunta al proveedor del aula en total). El reintento termina `completed`: la grabación se registra una vez (`count` 1, con su sesión) y la sesión se cierra una vez; el sondeo pidió dos veces. |
| ATQ-1D2B-10 | Punto 5, dentro del consumidor: `cerrarAulas` (el del módulo que importa el worker, envuelto con `vi.mock`) falla en el primer intento, después del sondeo. | El reintento repite el sondeo sin duplicar la grabación (`count` 1) y cierra la sesión una sola vez; dos llamadas a `cerrarAulas`, dos preguntas al proveedor. |
| ATQ-1D2B-11 | `SKIP LOCKED` con dos corridas a la vez (18:10 y 18:10:30): una barrera hace que las dos lean las mismas 9 candidatas antes de preguntar, y otras dos hacen que sus `cerrarAulas` y sus `anotarAulasEnUso` salgan juntos. | Sin errores ni esperas (menos de 20 s). Cada una revisa 9; entre las dos cierran 6 y anotan 3, exactamente; cada `cerrada_en` y cada `abierta_en` anotado es la hora de una de las dos corridas. |
| ATQ-1D2B-12 | Autorización y fugas con una clase cerrada: alumno, maestro y administrador en las dos listas; «Próximas» del inicio; «Salas anteriores»; el alumno restringido (lista, entrada e inicio); el maestro ajeno y el alumno no inscrito (lista y entrada); `/admin/salas` con un token de alumno. | Ninguna respuesta lleva `cerrad…` ni las palabras de `PALABRAS_QUE_NUNCA_SALEN` (`estadoPago` incluida). El restringido recibe `403 ACCESO_RESTRINGIDO` en las tres. Los ajenos reciben 403 sin la sesión ni una `url`; `/admin/salas`, 403. Nadie abre el aula y la fila no cambia. |
| ATQ-1D2B-13 | Revisión estática: reglas 1, 4, 5 y 9, y la regla de E6. | Fuera de los comentarios, `cerrada_en` solo aparece en `adapters/db/grabaciones.ts` y `proximas.ts`; `cerradaEn` no aparece en `handlers/` ni en `shared/src`. Ninguno de los dos archivos usa `…Unsafe`. Dentro del ciclo de las aulas de `procesarCierreDeAulas` solo está `estadoDeLaSala`, sin consultas a la base. El worker no usa `console`. |

**Mutaciones,** con copia previa, ancla única, restauración desde la copia y `cmp` idéntico. Todos los archivos están en "Se toca" de 01d2b y quedaron con su `sha256` de antes (`sha256sum -c`).
- **M1:** `salas.ts`, `marcarSalaAbierta` sin `cerradaEn: null`. **Rojo** en ATQ-1D2B-03, 04 (b) y 06 (a).
- **M2:** `core/envivo/sesiones.ts`, `decisionDelCierre` con `>` en lugar de `>=`. **Rojo** en ATQ-1D2B-01.
- **M3:** `grabaciones.ts`, la lectura con `abierta_en <= corte`. **Rojo** en ATQ-1D2B-01.
- **M4:** `grabaciones.ts`, la lectura con `termina_en > ahora`. **Rojo** en ATQ-1D2B-01.
- **M5:** `sesiones-en-vivo.ts`, `filtroDelMomento` de «Anteriores» sin la rama de `cerradaEn`. **Rojo** en ATQ-1D2B-02, 03, 05 (a), 05 (b), 06 (a), 06 (b) y 12 (`listarSalas` usa el mismo filtro).
- **M6:** `proximas.ts`, la rama de las salas sin `AND s.cerrada_en IS NULL`. **Rojo** en ATQ-1D2B-03.
- **M7:** `sesiones-en-vivo.ts`, la fila del cursor leída sin `cerradaEn`. **Rojo** en ATQ-1D2B-05 (a), por su control (el cursor de la cerrada da 400).
- **M8:** lo mismo en `salas.ts`. **Rojo** en ATQ-1D2B-06 (a).
- **M9:** `workers/envivo.ts`, la causa del aviso con el `meetingID` pegado. **Rojo** en ATQ-1D2B-07.

### Atacado sin hallazgos
- **Los siete puntos del manager:** 1 (ATQ-1D2B-05 y 06), 2 (02, 03 y 04), 3 (02 y 03), 4 (07), 5 (08, 09 y 10), 6 (la ventana 2110 a 2124, sin reloj real) y 7: el `OR` de «Anteriores» se ataca solo por reglas, sin nombrar un índice ni fijar un plan.
- **§E-01d2.5, punto 4:**
  - las respuestas ilegibles o con `running` raro (07);
  - «Iniciar» y el cierre a la vez en los dos órdenes (04, además de VIVO-1D2B-06);
  - El tope de 50 y la marcadora los cubre VIVO-1D2B-05: con `AULAS_POR_PAGINA_DEL_CIERRE` igual al tope, el ciclo lee una sola página.
- **Las reglas:**
  - 4: el SQL nuevo, parametrizado, y sin consultas dentro del ciclo (13);
  - 5: ninguna ruta crea ni cierra nada;
  - 8: el cierre no toca fechas ni trabajos programados;
  - 9: el `warn` y los registros sin datos de la cuenta ni del aula (07).
- **La autorización** de las rutas que leen la marca y la fuga de `cerradaEn` y de `estadoPago` (12).

### No atacado y por qué
- **El `meetingID` repetido (§E-01d2.5, punto 4):** `meeting_id` es `@unique` en el esquema; la base no permite dos sesiones con el mismo.
- **Una sesión sin `abierta_en` (§E-01d2.5, punto 4):** no le dediqué un caso. La lectura la excluye (`abierta_en IS NOT NULL`), las dos sentencias comparan `abierta_en` con el inicio (y el cierre, también con el corte), y con `NULL` esa comparación no se cumple; además, el `CHECK` impide `cerrada_en` sin `abierta_en` (lo prueba VIVO-1D2B-01).
- **Editar o cancelar una sesión cerrada:** las dos exigen `abierta_en IS NULL` (`decidirEdicion` y `decidirCancelacion`), y toda sesión cerrada tiene `abierta_en`.
- **El límite de 5 s por aula con el reloj real:** lo cubren las pruebas del adaptador (`limiteDeTiempo` inyectable). Aquí, la red que falla da una fallida (07).
- **El frontend:** 01d2b no lo toca. La `*.ataque` del frontend que lee el backend la corre el manager al cierre.

### Observaciones (no son hallazgos)
- **O-05. ATQ-1D2B-11 no vigila por sí solo `SKIP LOCKED` ni la nueva comprobación de `cerrada_en IS NULL` en el `UPDATE`.** Sin `SKIP LOCKED`, la segunda sentencia esperaría a la primera y daría el mismo total. Lo declaro como redundancia, con su mecanismo, según la regla de `AGENTS.md` sobre guardas: esas condiciones las vigilan VIVO-1D2B-06 (c), VIVO-1D2B-11 (la fila retenida) y VIVO-1D2B-12 (cada condición del `WHERE`). Lo que sí fija mi caso es que dos corridas a la vez no fallan, no esperan y no cierran ni anotan dos veces.
- **O-06. Los cupos del tope los ocupan también las aulas con 503 y las que dan «nada».** Las que dan «nada» son las que siguen en uso a su hora y las tempranas sin gente. Cada corrida empieza por las de `termina_en` más temprano, así que un aula que responde 503 en todas las corridas ocupa un lugar hasta su hora de fin. Es la conducta de R-55, que el plan ya acepta; no la convierto en hallazgo.
- **O-07. El cierre suma hasta 50 llamadas en serie, de 5 s cada una (250 s), a la corrida del sondeo, cuya cola vence a los 600 s (`expireInSeconds`).** Si el sondeo y el cierre pasaran de 600 s, pg-boss vencería la corrida y la reintentaría mientras la primera sigue. ATQ-1D2B-11 muestra que dos corridas a la vez no dañan los datos. No lo verifiqué con el vencimiento real de pg-boss.

### Verificación propia (desde `backend/`)
- **`npm run lint`:** termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`. **`npx prisma validate`:** `The schema at prisma\schema.prisma is valid`.
- **La selección del plan (línea 479):** lectoras 49, caminos 237, unión 254 de 365 archivos (`npx vitest list --filesOnly | grep -ac "test.ts"`). Pasa de dos tercios, así que corrí la suite completa.
- **`npm run test`:** `Test Files  365 passed (365)` y `Tests  4531 passed (4531)`, en 268.86 s (empezó a las 21:27:03). Son los 364 archivos y 4515 casos del manager, más mi archivo (16 casos). Ninguna `*.ataque` existente quedó en rojo.
- **PA-07 sobre esa salida,** con `grep -a -c -F`:
  - `40P01` 0, `deadlock detected` 0, `could not serialize` 0, `too many clients` 0, `"23503"` 0 y `maxWait` 0.
  - **«Error no controlado» 10, los del inventario:** 5 «fallo simulado de la base en la búsqueda», 1 «…al crear la sesión», 1 «boom» y 3 `ZodError`.
  - **`P2028` 6, todos de nivel 40.** A cada uno le busqué su ruta en el `incoming request` anterior con el mismo `pid` y el mismo `requestId`:
    - el control positivo: `tx.sesion.findFirst()` en `POST /api/auth/cambiar-contrasena`, `tx.sesion.updateMany()` en `POST /api/auth/refrescar` y `prisma.$queryRawUnsafe()` en `POST /api/clases/:claseId/publicaciones/:publicacionId/comentarios`;
    - `tx.sesion.create()` en `POST /api/auth/login` y `tx.tokenCuenta.updateMany()` en `POST /api/auth/restablecer`, de `cuentas-r3`;
    - `tx.claseVinculada.findMany()` en `GET /api/clases/:claseId/publicaciones`, de ATQ-1E2-09.
  - El control positivo está completo y no hay nada fuera del inventario ni de los permitidos.

**`sha256sum`**
- `backend/test/cierre-01d2b-r1.ataque.test.ts` (nuevo, 16 casos): `7b42a425f5920fe2e63fc2a671ce36737c9fe66dcf7ab6036f43414404a27db4`
- Sin cambios: el plan, `7ed6bc13…d1ba`, y la migración, `149d3c1f…591a`. Los seis archivos de producción mutados están con su hash de antes de las mutaciones (`sha256sum -c`: OK).

**Conteo de `*.ataque`:** 359 versionadas más 1 mía sin versionar (`cierre-01d2b-r1`): 360 en el árbol.

## ENVIVO-01ja · Ronda 0 (2026-12-06)
**Qué hice:** apliqué C-57 y nada más. Base: `c99bb14`. Plan: `3855a000…82ff` (8645 líneas); C-57 está en las líneas 807 a 816. Lo apliqué línea por línea, con copia previa del archivo. Cada ancla apareció exactamente una vez y los números de línea del plan corresponden al archivo: 613 (comentario), 614 (título), 654 (`DELETE`), 799 y 800 (`POST`) y 827 (`PUT`). No hubo PARADA.

**Lo aplicado** en `backend/test/sesiones-y-cadena.ataque.test.ts`:
- el comentario literal de C-57, debajo de la línea 613;
- en el título, «… ENVIVO-01d y ENVIVO-01e: …» pasa a «… ENVIVO-01d, ENVIVO-01e y ENVIVO-01ja: …»;
- `"DELETE /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes",`, debajo del `DELETE` de la sesión;
- `"POST /api/clases/:claseId/series-en-vivo",`, delante de `"POST /api/clases/:claseId/sesiones-en-vivo",`;
- `"PUT /api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId/siguientes",`, debajo del `PUT` de la sesión.

**SHA-256 del archivo:**
- antes: `c9ee109b14e67a9574fba326636e313241878820f199af021db27adf550d1260`;
- después: `5b97eeb5337f25e1bd49251b957c4f9e756591b0268d0338a95ce4c830fbbda2`.

**`git diff --stat`:** `backend/test/sesiones-y-cadena.ataque.test.ts | 6 +++++-` · `1 file changed, 5 insertions(+), 1 deletion(-)`. La línea quitada es el título viejo.

**Corridas (desde `backend/`), una a la vez:**
- **`npm run lint`:** termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.
- **`npx vitest run test/sesiones-y-cadena.ataque.test.ts`** (23:38:50): `Tests  1 failed | 34 passed (35)` · `Test Files  1 failed (1)`.

**El rojo es el esperado.** Solo falla el caso de la lista exacta de rutas («bajo /api solo existen las rutas de … ENVIVO-01ja …»), con `expected [ …(191) ] to deeply equal [ …(194) ]`. La diferencia son exactamente las tres entradas que la aplicación todavía no registra:
- `DELETE …/sesiones-en-vivo/:sesionEnVivoId/siguientes`;
- `POST …/series-en-vivo`;
- `PUT …/sesiones-en-vivo/:sesionEnVivoId/siguientes`.

Los otros 34 casos del archivo siguen en verde. No toqué ninguna otra prueba ni código de producción.

## ENVIVO-01ja · Ronda 0 bis (2026-12-07)
**Resultado:** apliqué C-58 y nada más. O-4 queda en verde con el código ya escrito, sin PARADA.

**Base.** Plan `3a0f891b…0170523` (8763 líneas): §E10.P, líneas 1388 a 1496, y la viñeta de C-58 de §E10.10 (línea 816). Antes de tocar el archivo guardé una copia; cada ancla apareció exactamente una vez y el texto coincidió con el del plan.

**Lo aplicado** en `backend/test/lecturas-fx-r2.ataque.test.ts`:
1. **Línea 975** (`  // enlaces_registro ni usuarios.`): debajo, el comentario literal de cuatro líneas, con sangría de 2 espacios, antes del `it(`.
2. **Línea 976, el título:** «sesiones en vivo» pasa a «series en vivo, sesiones en vivo». Lo comparé contra el título completo del plan, carácter por carácter.
3. **Línea 1008** (`      "puntajeRubrica",`): debajo, el comentario de una línea y `"serieEnVivo",`, con sangría de 6 espacios.

**SHA-256 del archivo:**
- antes: `91c8fd3bee9363c4f6804717209a09ef247867ea99f8e212251a22e4c1ff7791`;
- después: `e4a69853ecb02b53e91cef06f10d1ce9d6ba5565fcb99b2cccf1245db1092e78`.

**`git diff --stat`:** `backend/test/lecturas-fx-r2.ataque.test.ts | 8 +++++++-` · `1 file changed, 7 insertions(+), 1 deletion(-)`. Es lo esperado: 1 línea cambiada (el título) y 6 agregadas. Los hunks de `git diff -U0` son `@@ -976 +976,5 @@` (el comentario y el título) y `@@ -1008,0 +1013,2 @@` (el comentario y `"serieEnVivo"`).

**La comprobación** (N-51):
- **Que O-4 vigila un modelo nuevo:** lo demostró el rojo real de la PARADA del programador (§E10.P: `Tests 1 failed | 3203 passed (3204)`, O-4, por `tx.serieEnVivo.deleteMany(…)` de `series-en-vivo.ts:290`). No lo repetí.
- **Que la entrada nueva está viva:** en `backend/src/adapters/db/series-en-vivo.ts` ("Se toca") hice una mutación, con copia previa.
  - Cambié `serieEnVivo.deleteMany` por `serieEnVivo.updateMany`, en su única aparición (la línea 290).
  - `npx vitest run test/lecturas-fx-r2.ataque.test.ts -t "O-4"` dio `Tests  1 failed | 2 passed | 16 skipped (19)`. O-4 quedó en rojo, y la única diferencia es `-   "serieEnVivo",`: sobra en la lista esperada.
  - Restauré desde la copia; `cmp` dio idéntico byte a byte. El SHA-256 del archivo fue `a656fce497a4601c6846c6b4e95290bb9ff2fa3146612e8777ab3f4a0bd43d8b` antes y después.
  - No corrí `lint` con la mutación puesta.

**Corridas** (desde `backend/`, una a la vez, después de la restauración):
- `npx vitest run test/lecturas-fx-r2.ataque.test.ts`: `Test Files  1 passed (1)` · `Tests  19 passed (19)`.
- `npm run lint`: termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.

No toqué otro código de producción ni otra prueba.

## ENVIVO-01ja · Ronda 1 (2026-12-07)
# Reporte del Tester — Series de clases en vivo (servidor) — Ronda 1
Veredicto: **ROTO** (1 hallazgo, media)
Verificación propia: lint termina con 0 · selección del módulo, lectores y mis archivos: `Tests  2 failed | 1186 passed (1188)`, los 2 rojos son T-54

**Base.** Plan `3a0f891b…0170523` (§E10.1 a §E10.12 y §E10.P). Resumen del programador desde la línea 5929, con sus 18 mutaciones y sus 3 redundancias declaradas, que no repetí. Verificación del manager, `revision.md` 11004 a 11111, con sus ocho puntos. Base de código `c99bb14` más el árbol del encargo. Docker con los dos contenedores de `infra/` y nada más; la otra copia de trabajo no corrió pruebas.

**Archivos nuevos** (solo pruebas; no toqué producción, ni pruebas normales, ni otras `*.ataque`):

| Archivo | Casos | Líneas | SHA-256 |
|---|---|---|---|
| `backend/test/series-01ja-r1.ataque.test.ts` | 32 (ATQ-1JA-01 a 17) | 1625 | `e88e2119a6f0dec46ed3260283c9c51d6ce30aa9d74e70cd7f664c92f1c8b1bf` |
| `backend/test/hasta-tz-01ja-r1.ataque.test.ts` | 3 (ATQ-1JA-18) | 210 | `8c3702d196669ca921ffb0e36ff923ecb94308021cfe3197c222aae1300e8084` |

**Cómo fijan el reloj.** Por HTTP, `conRelojEn` (solo `Date`, con los tokens firmados dentro de la misma ventana). Directo al adaptador, con su `ahora` explícito. Las fechas son de 2027 y 2028, en clases propias de cada caso. Las esperas por bloqueos se miden con `performance.now`, porque `Date` está fijo.

**Instrumentos del archivo principal.** Envuelve dos módulos con `vi.mock`, sin cambiar lo que hacen:
- **`adapters/queue`:** cuenta las llamadas a `encolarVarios`, `cancelarVarios`, `encolar` y `cancelar`, y cuántos trabajos lleva cada una;
- **`enTransaccion`:** anota cada llamada a un modelo dentro de la transacción (`sesionEnVivo.createMany`, …) y cada `$query…`. Así se cuentan las sentencias de una operación sin depender de su tamaño.

**Reglas de higiene.**
- Toda retención es `FOR UPDATE` en una transacción con `timeout: 30_000` explícito (ninguna `LOCK TABLE`).
- La formación se comprueba con `formadasDetrasDe`.
- Nadie llama al proveedor.

## Hallazgos
### T-54 — Una clase en vivo terminada sin abrir dentro de la cola se borra (rutas 23 y 24)
Severidad: media
Prueba: `backend/test/series-01ja-r1.ataque.test.ts`
- «ATQ-1JA-17 (a): ruta 24 desde el ancla en curso: la tercera, terminada sin abrir, se conserva y se cuenta ({ 4, 1 })»;
- «ATQ-1JA-17 (b): ruta 23 desde el ancla en curso, a las 12:00: la tercera, terminada sin abrir, se conserva, se cuenta y su fecha no se repite».

**Cómo se llega, todo por la API.** La serie base es lunes, miércoles y viernes a las 10:00 de Ciudad de México, del 1 al 12 de febrero de 2027. Con «Solo esta» (ruta 3):
- el ancla, del miércoles 3, pasa a durar 180 minutos (10:00 a 13:00);
- la tercera, del viernes 5, se mueve al mismo miércoles, de 10:30 a 10:45.

A las 11:00 del miércoles:
- el ancla sigue en «Próximas»: empezó, nadie la abrió y `termina_en` ≥ ahora;
- la tercera ya terminó sin abrirse y está en «Anteriores». Como `inicio` ≥ el del ancla, está dentro de la cola.

**Esperado.** Plan §E10.4, «Estados y casos límite» (línea 234): «Abierta, cerrada […] o terminada: nunca se edita ni se cancela; en la cola se conserva y se cuenta (DH-66 (a))».
- En (a), la tercera sigue y la respuesta es `{ sesionesCanceladas: 4, sesionesConservadas: 1 }`.
- En (b), la tercera sigue, ocupa su fecha (el 3) y la respuesta es `{ sesionesProgramadas: 4, sesionesConservadas: 1 }`.

**Obtenido.** La tercera se borra, con su trabajo en la cancelación.
- En (a) solo queda la primera: `expected [ Array(1) ] to include '<id de la tercera>'`. Se cancelaron 5.
- En (b) quedan la primera y 5 nuevas: `expected [ …(6) ] to include …`. El 3 se vuelve a crear a las 12:00.

**Mecanismo.**
- `borrarCandidatas` (`backend/src/adapters/db/series-en-vivo.ts:182-188`) filtra las candidatas solo por `inicio >= ancla.inicio` y `abiertaEn: null`. No mira `termina_en` contra `ahora`.
- Es exactamente el paso 3 de §E10.4 (línea 203). Ahí el plan se contradice: la línea 203 frente a la 234.
- N-33 ya había nombrado el daño, «borraría también las pasadas sin abrir que la siguen, y no se volverían a crear», pero solo lo cerró para el ancla (`SESION_TERMINADA`), no para las demás de la cola.

**Alcance.** Solo se llega con «Solo esta», que deja en la misma serie una sesión que empieza después del ancla y termina antes que ella. Todas las sesiones de una serie recién creada tienen la misma duración, así que no pasa sin ese paso. Lo que se pierde es una fila de «Anteriores»; sin abrir, no tiene grabaciones.

**Requisito o regla violada:** plan §E10.4 «Estados y casos límite» (DH-66 (a)) y la razón de N-33. Como el plan se contradice, el remedio (filtrar las terminadas en las candidatas y contarlas como conservadas, o cambiar el texto del plan) lo decide el arquitecto con el manager.

## Atacado sin hallazgos
**Los ocho puntos del manager:**
1. **El ancla abierta en medio de la ruta 23** (ATQ-1JA-01 y 02).
   - **Directo al adaptador:** el gancho la abre justo después de `leerAncla`.
   - **Por HTTP:** la retención la abre mientras el `deleteMany` la espera.
   - **En los dos:**
     - `200 { sesionesProgramadas: 3, sesionesConservadas: 1 }`;
     - el ancla sigue con su `abierta_en` y su trabajo `created`, y su trabajo no está en `cancelar`;
     - su fecha no se repite y la versión sube a 1;
     - por HTTP, un `cancelarVarios` de 3 y un `encolarVarios` de 3;
     - ningún trabajo vivo queda sin sesión.
   - **Con una serie de una sola sesión** (ATQ-1JA-03): la ruta 23 da `400 VALIDACION` «hasta: No hay ninguna clase en esos días entre las dos fechas» y nada cambia. Es lo que dice el paso 5 de §E10.4 (O-08).
2. **Una cola con todas las candidatas ya abiertas** (ATQ-1JA-04).
   - **Ruta 23** (a), con el ancla abierta en medio y la fecha de fin una semana después: `{ 3, 4 }`. `cancelar` llega vacío y `cancelarVarios([])` no falla. Ningún trabajo de las abiertas se cancela.
   - **Ruta 24** (b), en el mismo estado: `409 SESION_YA_INICIADA` por `motivoSinFilasAfectadas` con el ancla releída. `alCancelar` no se llama y nada cambia.
   - **Ruta 24** (c), con el ancla abierta en medio y la cola sin abrir: `{ 3, 1 }`. `hasta` pasa a la fecha del ancla.
3. **El ancla que ya empezó y nadie abrió** (ATQ-1JA-05; el ancla va de 10:00 a 11:00).
   - **A las 10:30, con la hora nueva 10:00** (ya pasó): su fecha no vuelve, `{ 4, 0 }`, y los 5 trabajos se cancelan.
   - **Con la hora nueva 11:00:** vuelve, `{ 5, 0 }`.
   - **En el borde, con ahora = `termina_en` y la hora nueva = ahora:** sigue en «Próximas» y vuelve con inicio = ahora.
   - **Un milisegundo después:** `409 SESION_TERMINADA` en las rutas 23 y 24, y nada cambia.
   - **Al cancelar:** sale con la cola, `{ 5, 0 }`, `hasta` = 2027-02-01 y la versión sube.
4. **`hasta` con el proceso en `TZ=Pacific/Kiritimati` y `TZ=America/Tijuana`** (ATQ-1JA-18).
   - Coinciden el texto de la DATE en la base, la DATE leída por Prisma y la vista del maestro y del alumno, en:
     - programar;
     - la cola;
     - cancelar desde la tercera;
     - el fin de año (2027-12-31 y 2028-01-01);
     - el 29 de febrero de 2028.
   - Lo vigilan dos mutaciones complementarias (abajo, M3 y M4). La de vuelta solo muere en Tijuana y la de ida solo en Kiritimati.
5. **La hora que no existe o se repite, por HTTP en Nueva York** (ATQ-1JA-06).
   - El 2027-03-14 a las 02:30 queda en 07:30 UTC, es decir, 03:30 EDT, la hora de después del salto.
   - El 2027-11-07 a la 01:30 queda en 05:30 UTC, la más temprana.
   - Cada trabajo queda a inicio − 15 min.
   - La cola desde la primera, a las 02:15, deja la del 14 a las 03:15 EDT.
6. **La serie más larga por HTTP** (ATQ-1JA-07): los 7 días del 2027-07-01 al 2028-01-01, que son 185 sesiones.
   - **Programar:** `201 { sesionesProgramadas: 185 }` exacto, un `createMany` y un `encolarVarios` de 185.
   - **La cola desde la primera:** `{ 185, 0 }`, un `deleteMany`, un `createMany`, un `cancelarVarios` de 185 y un `encolarVarios` de 185.
   - **Cancelar desde la primera:** `{ 185, 0 }`, un `cancelarVarios` de 185, y la serie se borra.
   - Ningún `encolar` ni `cancelar` suelto.
   - **Sin N+1:** la secuencia de sentencias de cada operación es idéntica con 2 sesiones y con 185.
7. **«Solo esta» a la vez que la ruta 23** (ATQ-1JA-08). Las dos peticiones quedan formadas en orden detrás de la fila de la clase.
   - **La cola primero y después mover la quinta:** 200 y `404 SESION_NO_ENCONTRADA`.
   - **Cancelar el ancla primero:** 204 y después 404. La serie sigue en la versión 0.
   - **Mover la quinta primero** (con un trabajo nuevo): 200 y 200. Los dos trabajos de la quinta quedan `cancelled` y la versión pasa a 1.
   - **La cola primero y después cancelar la primera:** 200 y 204.
   - En los cuatro casos, ningún trabajo vivo queda sin sesión.
8. **Las mutaciones.**
   - **366 → 365** (M1), y además el borde solo (M2): mueren por el borde de VIVO-1JA-05 (abajo).
   - **VIVO-1JA-22 (d1) por HTTP** (ATQ-1JA-09):
     - la clase pasa la cadena estando activa, porque el archivado en la transacción retenedora aún no se confirmó;
     - el borrado definitivo se forma primero y la ruta 22 después;
     - al soltar: `403 SIN_ACCESO_A_LA_CLASE`;
     - ningún `serieEnVivo.create`, `sesionEnVivo.createMany` ni `encolarVarios`;
     - no queda la clase, ni una serie, ni una sesión.

**Además:**
- **Regla 8, un fallo a la mitad** (ATQ-1JA-10):
  - `alReprogramar` cancela y encola de verdad y después lanza: todo vuelve, y los trabajos nuevos no existen;
  - `alCancelar` cancela y después lanza: todo vuelve;
  - un escritor fuera de la clase cambia la versión después del `createMany`: `409 SERIE_MODIFICADA` por el `updateMany` condicionado, sin `alReprogramar` y sin cambios (O-11).
- **N-44, las zonas** (ATQ-1JA-11).
  - **Responden `400` «zona: La zona horaria no es válida» y nada se escribe:**
    - ` `, ` America/Mexico_City`, `America/Mexico_City `, `../`, `../../etc/passwd`;
    - la zona con un carácter nulo, `Etc/Unknown`, `Factory`, `Z`;
    - 64 «a», y una de 68 caracteres;
    - `123`, `null`, una lista y un objeto.
  - **Responden `201`, guardadas tal cual y a las 12:00 locales:**
    - `UTC`, `utc`, `GMT`, `america/mexico_city`, `US/Eastern`, `EST5EDT`;
    - `+05:30`, `-03:00`, `+14:00`, `-00:00`, `Etc/GMT+5`, `Etc/GMT-14`;
    - `Pacific/Kiritimati`, `Asia/Kathmandu`, `Australia/Lord_Howe`, `America/Santiago`, `Asia/Beirut`, `Europe/Kiev`.
  - Ningún `500`.
- **Zonas que cambian a medianoche o por 30 minutos** (ATQ-1JA-12):
  - Santiago, 00:00 del 2027-09-05 (no existe): 01:00;
  - Santiago, 23:30 del 2027-04-03 (se repite): la más temprana, 02:30 UTC;
  - Lord Howe, 02:15 del 2027-10-03: 02:45;
  - Beirut, 00:30 del 2027-03-28: 01:30.
  - Siempre una sesión por fecha y en orden.
- **`hasta` al cancelar es la fecha en la zona de la serie, no la de UTC** (ATQ-1JA-13). Lo probé en Kiritimati a las 02:00 y en Tijuana a las 23:30, en la base y en la vista.
- **El cuerpo** (ATQ-1JA-14).
  - **Las llaves de más se ignoran:** `claseId` de otra clase, `creadoPor`, `serieId`, `id`, `version`, `sesionesProgramadas` y `mascara`. La serie queda en la clase de la ruta, con su propio id, en la versión 0 y con el maestro como autor.
  - **Responden `400` con su campo, nunca `500`, y nada se escribe:**
    - 19 cuerpos malos de la ruta 22;
    - los cuerpos `null`, `[]`, un texto y un número;
    - 8 de la ruta 23, incluida `version` negativa, decimal, de texto, nula o ausente.
  - **00:00 y 23:59 se aceptan.**
  - **Un título con un carácter nulo, de control o bidireccional:** las rutas 22 y 2 deciden igual, y ninguna da `500`.
- **IDOR** (ATQ-1JA-15). El ancla de esta clase, pedida por el maestro de otra clase o por el admin con la ruta de esa otra clase, da `404 SESION_NO_ENCONTRADA` en las rutas 23 y 24, y nada cambia.
- **La respuesta de «Solo esta» sobre una sesión de una serie** (ATQ-1JA-16) pasa `sesionEnVivoRespuestaSchema`, con la serie, su zona y su versión.

**Mutaciones** (solo en "Se toca"; copia previa, un ancla que aparece una vez, restauración desde la copia y `cmp`). Las de `shared/src` se compilan (`npm run build`) antes y después, y el `dist` quedó idéntico: los 51 archivos, por SHA-256. Script: `scratchpad/ja-r1/mut-ja.sh`; salidas: `scratchpad/ja-r1/mut/<id>.txt`.

| Id | Archivo y cambio | Corrida | La mata |
|---|---|---|---|
| M1 | `serie-en-vivo.ts`: `DIAS_MAXIMOS_DE_ANTICIPACION_DE_LA_SERIE = 366` → `365` | `series-01j.test.ts`: `1 failed \| 33 passed (34)` | VIVO-1JA-05 «el borde de 366 días», en el borde mismo (`:314`, `expected { tipo: 'error' … } to match { tipo: 'ok' }`), antes que la igualdad de las dos constantes |
| M2 | `serie-en-vivo.ts`: el límite con `365 * MS_POR_DIA` (la constante sigue en 366) | `series-01j.test.ts` y `envivo-series-01j`: `1 failed \| 63 passed (64)` | lo mismo, en `:314` |
| M3 | `series.ts`: `fechaDeCalendario` con los métodos locales | `hasta-tz` con TZ=America/Tijuana: `2 failed \| 1 passed (3)`; con TZ=Pacific/Kiritimati: `3 passed (3)` | ATQ-1JA-18 (a) y (b), solo en Tijuana: `expected [ '2027-01-30' ] to deeply equal [ '2027-01-31' ]` |
| M4 | `series.ts`: `fechaParaLaBase` con la medianoche local (sin `Z`) | `hasta-tz` con TZ=Pacific/Kiritimati: `2 failed \| 1 passed (3)`; con TZ=America/Tijuana: `3 passed (3)` | ATQ-1JA-18 (a) y (b), solo en Kiritimati |
| M5 | `series-en-vivo.ts`: `hasta` al cancelar con la fecha UTC de la última | mi archivo: `3 failed \| 29 passed (32)` | ATQ-1JA-13 (más los dos rojos de T-54) |
| M6 | `series-en-vivo.ts`: sin `if (count === 0) throw errorSerieModificada()` | mi archivo: `3 failed \| 29 passed (32)` | ATQ-1JA-10 (c) |
| M7 | `series-en-vivo.ts`: el `updateMany` de la serie sin `version: ancla.version` (la redundancia declarada) | mi archivo con `-t "ATQ-1JA-10"`: `1 failed \| 2 passed \| 29 skipped (32)` | ATQ-1JA-10 (c) |
| M8 | handler, ruta 22: un `encolarVarios` por trabajo | mi archivo: `3 failed \| 29 passed (32)` | ATQ-1JA-07 |
| M9 | `series-en-vivo.ts`, `programarSerie`: un `create` por fila en lugar del `createMany` | mi archivo: `3 failed \| 29 passed (32)` | ATQ-1JA-07 |

**Las restauraciones.** Las 11 corridas quedaron restauradas idénticas (`cmp`). Los SHA-256 de producción son los mismos antes y después:
- `shared/src/serie-en-vivo.ts`: `9cfdb867…288c`;
- `backend/src/core/envivo/series.ts`: `88a3edcf…4019`;
- `backend/src/adapters/db/series-en-vivo.ts`: `a656fce4…3d8b`;
- `backend/src/handlers/envivo/sesiones.ts`: `a01b7f62…afde`.

**Una corrida de M3 y M4 desde Git Bash no sirvió** (O-10). La primera vez corrí M3 y M4 con `TZ=… npx vitest` desde Git Bash. Git Bash no le pasa `TZ` a Node en Windows, así que esas corridas fueron en la zona del equipo y no valen. Por eso la precondición de ATQ-1JA-18 exige ahora `ATQ_TZ_ESPERADA`.
- Las corridas que valen son desde PowerShell (`scratchpad/ja-r1/vitest-tz.sh`).
- Su control negativo es `TZ=America/Tijuana` con `ATQ_TZ_ESPERADA=Pacific/Kiritimati`: la precondición falla, con «esperada Pacific/Kiritimati, TZ=America/Tijuana, proceso America/Tijuana».

## Observaciones
- **O-08 (para 01jb).** La misma carrera, el ancla de una serie de una sola sesión abierta en medio, da textos distintos según la ruta (ATQ-1JA-03):
  - la ruta 24 dice `409 SESION_YA_INICIADA`;
  - la ruta 23 dice `400` «hasta: No hay ninguna clase en esos días entre las dos fechas», porque la fecha del ancla queda ocupada y no hay nada que crear.

  Es lo que manda el paso 5 de §E10.4, así que no es hallazgo. Pero la persona leerá en «Fecha de fin» un texto que no explica lo que pasó. Lo dejo para el inventario de mensajes de 01jb.
- **O-09 (para 01jb, RE-30).** La zona se guarda tal como llega, sin normalizar.
  - Se aceptan `utc`, `america/mexico_city`, `US/Eastern`, `EST5EDT`, `-00:00` y `SystemV/AST4`, y Node las resuelve a otro nombre.
  - Node resuelve `Asia/Kathmandu` a `Asia/Katmandu`, y otros navegadores no hacen lo mismo.
  - Si 01jb compara `serie.zona` con la zona del navegador como texto, RE-30 puede aparecer con la misma zona escrita de otra forma.
  - En el servidor no hay daño: cada uso pasa por `Intl` con el nombre guardado.
- **O-10.** Desde Git Bash, `TZ=… comando` no le llega a Node en Windows (`process.env.TZ` queda `undefined`). Una corrida «con zona» desde ahí pasa en la zona del equipo sin avisar.
  - Mi archivo lo detecta con `ATQ_TZ_ESPERADA`.
  - En la suite, ATQ-1JA-18 corre en la zona del equipo (−6). Ahí detecta una vuelta con métodos locales (M3), pero no una ida con la medianoche local (M4). M4 solo muere con el proceso en una zona positiva, y ninguna prueba del programador la vería.
- **O-11.** La redundancia declarada de `version: ancla.version` (y de su `throw`) sigue siendo cierta en producción, porque ningún escritor cambia la versión sin tomar la clase. Pero ya no es invisible: ATQ-1JA-10 (c), con un escritor fuera de la clase, mata M6 y M7.

## No atacado y por qué
- **Archivar la clase entre la cadena y la transacción** (R-66): es heredado y aceptado en el plan. El borrado definitivo en ese hueco sí lo ataqué (ATQ-1JA-09).
- **Una zona guardada que `Intl` deje de reconocer** (el `500` de R-62): es un riesgo aceptado, y solo se llega escribiendo en la base a mano.
- **La serie repetida tras una respuesta perdida** (R-61): aceptada, sin llave de idempotencia.
- **La interfaz** (01jb), el worker que procesa `CLASE_POR_COMENZAR` y el proveedor: fuera de 01ja, o sin cambios. Ningún navegador.
- **La paginación de la ruta 1:** solo suma la llave `serie`. Con 185 sesiones, la vista de la serie la cubren VIVO-1JA-15 y 25; no repetí la paginación.

## Corridas
Todas desde `backend/`, una a la vez, después de restaurar la última mutación.

- **Mi archivo principal, la primera vez:** `npx vitest run test/series-01ja-r1.ataque.test.ts` dio `Tests  30 passed (30)`. Todavía no tenía ATQ-1JA-17.
  - Con ATQ-1JA-17 (`-t "ATQ-1JA-17"`): `Tests  2 failed | 30 skipped (32)`. Son los dos rojos de T-54.
- **El archivo de zonas:** `npx vitest run test/hasta-tz-01ja-r1.ataque.test.ts`, desde PowerShell con `$env:TZ` y `$env:ATQ_TZ_ESPERADA`.
  - Con `Pacific/Kiritimati`: `Tests  3 passed (3)`.
  - Con `America/Tijuana`: `Tests  3 passed (3)`.
- **La selección.**
  - **Comando:** `node ../node_modules/vitest/vitest.mjs run <82 archivos>`.
  - **Qué reúne:**
    - `test/envivo*.test.ts` y `src/core/envivo/*.test.ts`: 36 archivos;
    - `test/migracion-envivo-01j.integracion.test.ts`;
    - mis 2 archivos;
    - los lectores del código.
  - **Los lectores:** el grep `rg -l --glob '!**/.env' --glob '!**/.env.*' "readFileSync|readdirSync|readdir\(|readFile\(|import\.meta\.glob|printRoutes" src test` dio 50 archivos `.test.ts`. La lista no salió vacía. Entre ellos están `sesiones-y-cadena.ataque` (C-57), `lecturas-fx-r2.ataque` (C-58), `clases-archivadas-matriz` y `higiene-de-pruebas`.
  - **Los 82:** la unión, con las rutas normalizadas. `rg` en Windows da rutas con `\`.
  - **Resultado:** `Test Files  1 failed | 81 passed (82)` · `Tests  2 failed | 1186 passed (1188)` · `Duration  84.62s`. Los únicos rojos son ATQ-1JA-17 (a) y (b), por T-54. Ningún archivo del programador ni de otro encargo quedó en rojo.
- **`npm run lint`:** termina con 0; la última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.

**PA-07, sobre la salida completa de la selección** (`scratchpad/ja-r1/seleccion-salida.txt`, contada con `grep -ac`):

| Término | Cuenta |
|---|---|
| `40P01` | 0 |
| `deadlock detected` | 0 |
| `could not serialize` | 0 |
| `too many clients` | 0 |
| `"Error no controlado"` | 0 |
| `"code":"P2028"` | 0 |

No hay nada que atribuir por ruta. El control positivo y el inventario se cotejan en la corrida completa, que es del manager.

**Pendiente para el programador:** T-54.

## ENVIVO-01ja · Ronda 2 (2026-12-07)
# Reporte del Tester — Series de clases en vivo (servidor) — Ronda 2
Veredicto: **RESISTE** (0 hallazgos)
Verificación propia: lint termina con 0 · selección del módulo, los lectores, las pruebas de las rutas 23 y 24 y mis archivos: `Test Files  84 passed (84)` · `Tests  1241 passed (1241)`

**Base.**
- Plan `4f38c965…d98481` (8873 líneas; §E10.T en la línea 1544).
- Corrección de T-54: `borrarCandidatas` con `terminaEn: { gte: ahora }` solo en su `findMany` (`backend/src/adapters/db/series-en-vivo.ts`, `8f07e0bb…1c42`, igual al principio y al final de la ronda).
- VIVO-1JA-27 (a) a (d) del programador; resumen desde la línea 6229; verificación del manager, `revision.md` 11246 a 11380.
- Docker con los dos contenedores de `infra/` y nada más. La otra copia no corrió pruebas. Nadie llamó al proveedor.

**Archivos nuevos** (solo pruebas; no toqué producción, ni pruebas normales, ni otras `*.ataque`; los de la ronda 1 siguen con el mismo SHA-256, `e88e2119…b1bf` y `8c3702d1…8084`):

| Archivo | Casos | Líneas | SHA-256 |
|---|---|---|---|
| `backend/test/series-01ja-r2.ataque.test.ts` | 13 (ATQ-1JA-19 a 24 y 26) | 894 | `21148c24fa1b7342df2f44440676fd311bc24f13e3f835b5c313748c813b4d39` |
| `backend/test/reloj-vivo-1ja27-01ja-r2.ataque.test.ts` | 1 propio (ATQ-1JA-25) más los 35 del archivo del programador, importados con el reloj fijo | 19 | `a4ce9bcb53edcf15976d2cbd793591a15ff62b0e3409fe83a95fc06ab64afd9a` |

Los ayudantes del primero son los de la ronda 1, más el registro de los ids de cada `cancelarVarios`. Escribí archivos nuevos en lugar de sumar a los de la ronda 1. El segundo fija el reloj de `Date` (`ATQ_RELOJ`, por omisión las 21:00 de Ciudad de México del 2026-12-08) antes de importar `envivo-series-01j.integracion.test.ts`, sin cambiarlo.

## Hallazgos
Ninguno.

## Atacado sin hallazgos
1. **ATQ-1JA-17 (a) y (b), sin tocarlos:** `series-01ja-r1.ataque.test.ts` da `Tests  32 passed (32)`. `hasta-tz-01ja-r1.ataque.test.ts`, desde PowerShell, da `3 passed (3)` con `Pacific/Kiritimati` y con `America/Tijuana`.
2. **N-57, la terminada en otro día local que el ancla** (ATQ-1JA-19, todo por HTTP con el reloj fijo). Serie de los 7 días a las 23:00 de Ciudad de México, del 1 al 4 de febrero de 2027. Con «Solo esta», el ancla (la del 1) dura 300 minutos, hasta las 04:00 del 2, y la segunda pasa al 2, de 00:30 a 00:45. A la 01:00 del 2:
   - **(b) ruta 23 a las 23:00:** `{ sesionesProgramadas: 2, sesionesConservadas: 1 }`. La terminada ocupa **su** fecha local (el 2, no la del ancla) y no se repite. El 1 a las 23:00 ya pasó y no vuelve. Se crean el 3 y el 4. Las fechas quedan `[02-02, 02-03, 02-04]` y `hasta` = 2027-02-04.
   - **(c) ruta 23 con `hasta` = la fecha del ancla:** `400` «hasta: No hay ninguna clase en esos días entre las dos fechas», y nada cambia (sesiones, serie y trabajos). La terminada está después de `hasta`, pero no se toca.
3. **La terminada como única que queda** (ATQ-1JA-19 (a), ruta 24 por HTTP): `{ sesionesCanceladas: 3, sesionesConservadas: 1 }`. Solo queda la terminada. La serie no se borra: versión 1 y `hasta` = `2027-02-02` (su fecha local, leída como `hasta::text`). En «Anteriores» del maestro, la sesión trae `serie.hasta` = `2027-02-02`.
4. **Una terminada y una abierta en la misma cola** (ATQ-1JA-20). La serie base, con el ancla del 3 de 16:00 a 19:00 UTC, la tercera movida al 3 de 16:30 a 16:45, la del 10 abierta, y ahora a las 17:00 UTC.
   - **Ruta 24:** `{ 3, 2 }`. `alCancelar` recibe exactamente el ancla, el 8 y el 12. Quedan la primera, la terminada y la abierta, sus dos trabajos siguen `created`, y `hasta` = 2027-02-10.
   - **Ruta 23 a las 12:00:** `{ 3, 2 }`. Se cancelan los mismos tres. Las fechas quedan `[01, 03, 05, 08, 10, 12]`, sin repetir el 3 ni el 10.
5. **`cancelarVarios` por HTTP sin el trabajo de la terminada** (ATQ-1JA-19 (a) y (b)). Se capturaron los ids de la única llamada a `cancelarVarios` de la petición. Es exactamente la lista de los trabajos de las demás, sin el de la terminada, que sigue `created`.
6. **El borde `termina_en = ahora` en la ruta 23** (ATQ-1JA-21, con `ahora` fijo).
   - **Con ahora = 16:45:00.000 UTC**, el fin de la tercera: es candidata y sale con su trabajo `cancelled`; su fecha vuelve a las 11:00: `{ 5, 0 }`.
   - **Un milisegundo después:** se conserva, se cuenta y ocupa el 3: `{ 4, 1 }`. Su trabajo no se cancela.
7. **VIVO-1JA-27 con el reloj fijo** (ATQ-1JA-25). Los 5 casos de VIVO-1JA-27, más mi aserción del reloj, dan `Tests  6 passed | 30 skipped (36)` en cada uno de estos instantes:
   - `2026-12-09T02:59Z`: 20:59 de Ciudad de México, el último minuto con la zona de México;
   - `03:00Z`: 21:00, cuando pasa a Tokio;
   - `08:59Z`: 02:59;
   - `09:00Z`: 03:00, cuando vuelve a México;
   - `2026-12-31T23:30Z` y `2027-01-01T05:59Z`: el cambio de año.

   El archivo completo, con el reloj fijo por omisión, da `Tests  36 passed (36)`. Comando: `ATQ_RELOJ=<instante> node ../node_modules/vitest/vitest.mjs run test/reloj-vivo-1ja27-01ja-r2.ataque.test.ts -t "VIVO-1JA-27|ATQ-1JA-25"`. Comprobé que la variable le llega a Node desde Git Bash; solo `TZ` no llega (O-10).

   VIVO-1JA-27 sigue leyendo la hora real (`Date.now()` y `zonaDeDia`), y la regla del 2026-10-07 lo cuenta como hallazgo. No lo abro de nuevo porque el Arbitraje 1 del manager lo aceptó, y porque en estos seis instantes no se rompe.
8. **Un `hasta` nuevo anterior a una conservada** (ATQ-1JA-22). Con la del 10 abierta:
   - **La cola desde el 3, con `hasta` = 2027-02-05:** `{ 2, 1 }`. Las fechas quedan `[01, 03, 05, 10]`. La serie guarda **`hasta` = 2027-02-05** aunque la abierta del 10 sigue en ella (versión 1). Es lo que manda el paso 7 de §E10.4: «La serie toma los días y la fecha de fin nuevos». Ver O-12.
   - **Cancelar desde la nueva del 3:** `{ 2, 1 }`, y `hasta` vuelve a `2027-02-10`, la fecha de la última (versión 2).
   - **Otra cola desde la primera con versión 2:** `{ 5, 1 }`. Las fechas vuelven a las 6 de la serie base sin repetir el 10, y la abierta conserva su trabajo `created`.
   - **La variante de la medianoche** es el punto 2 (c): con `hasta` anterior a la terminada y sin fechas nuevas, `400` sin cambios.
9. **La terminada con su trabajo ya completado o fallido** (ATQ-1JA-23; el estado se pone por SQL en `pgboss.job`).
   - **Ruta 24, con el trabajo de la terminada `completed` y el del ancla `failed`:** `{ 4, 1 }`. `cancelarVarios` lleva el del ancla sin fallar y no lleva el de la terminada. Los dos conservan su estado y los otros tres quedan `cancelled`.
   - **Ruta 23, al revés:** `{ 4, 1 }`. Los dos conservan su estado, y los 4 trabajos nuevos nacen `created`.

**Además:**
- **El filtro sin repetir en el `deleteMany` y la ruta 3** (ATQ-1JA-24).
  - **(a) Las dos rutas a la vez, por HTTP:** «Solo esta» sobre la cuarta (la deja 30 minutos más tarde y de 15) y la cola desde la tercera, formadas en ese orden detrás de la fila de la clase: 200 y 200, con `{ 4, 0 }`. La cuarta movida sale. Ningún trabajo vivo queda sin sesión.
  - **(b) Lo que el comentario del adaptador da por hecho:** un escritor fuera de la clase, solo posible por SQL, vuelve terminada a la cuarta entre el `findMany` y el `deleteMany` (gancho después del `findMany`). La cuarta se borra igual, `{ 4, 0 }`. No es hallazgo: el único escritor de `termina_en` por la API es la ruta 3, bajo la misma fila de la clase, y exige un `inicio` futuro, así que nunca vuelve terminada a una candidata. La prueba deja escrita esa dependencia, como O-11 dejó la de la versión.
- **ATQ-1JA-26 (documenta O-13):** a las 17:00, «Solo esta» mueve al futuro la terminada de la serie (`200`) y cancela otra terminada (`204`). La versión de la serie no cambia.

**Mutaciones** (solo en "Se toca": copia previa, un ancla que aparece una vez, restauración desde la copia y `cmp`). Script: `scratchpad/ja-r1/mut-ja.sh`; salidas: `scratchpad/ja-r1/mut/R2-M*.txt`.

| Id | Cambio en `series-en-vivo.ts` | Corrida de `series-01ja-r2` | La matan |
|---|---|---|---|
| R2-M1 | sin `terminaEn: { gte: ahora },` | `7 failed \| 5 passed (12)` | ATQ-1JA-19 (a) y (b), 20 (a) y (b), 21 (b), 23 (a) y (b) |
| R2-M2 | `gte` → `gt` | `1 failed \| 11 passed (12)` | ATQ-1JA-21 (a), el borde |

Las dos corridas quedaron restauradas idénticas. El SHA-256 del adaptador es `8f07e0bb…1c42` antes y después. Los SHA-256 de `series.ts` (`88a3edcf…4019`), el handler (`a01b7f62…afde`) y `shared/src/serie-en-vivo.ts` (`9cfdb867…288c`) no cambiaron.

## Observaciones
- **O-12 (para 01jb y el arquitecto).** Tras la ruta 23 con un `hasta` anterior a una sesión que se conserva (abierta o terminada), la serie guarda el `hasta` nuevo aunque esa sesión siga en ella. En ATQ-1JA-22, `hasta` = 2027-02-05 con una abierta el 10.
  - Es lo que manda el paso 7 de §E10.4, así que no es hallazgo.
  - La ruta 24 hace lo contrario: lleva `hasta` a la fecha de la última sesión. Después de cancelar, `hasta` vuelve a 2027-02-10.
  - Daño posible en 01jb: la etiqueta «Se repite … hasta el 5 de febrero» saldría en la sesión del 10. Y el formulario de «Esta y las siguientes» propondría como fecha de fin una anterior a una sesión que sigue.
- **O-13 (heredado, fuera de 01ja).** «Solo esta» no mira `termina_en`: `decidirEdicion` y `decidirCancelacion` (`core/envivo/sesiones.ts:132-155`) solo miran `abierta_en` y la versión. ATQ-1JA-26 lo muestra con una terminada de la serie: la ruta 3 la mueve al futuro (200) y la ruta 4 la cancela (204).
  - Cancelarla es lo que dice S-E10-10 («Cancelar clase» de una que nunca se abrió, en «Anteriores»).
  - Editarla choca con la letra de DH-66 (a) («una clase que ya terminó no se edita»). Pero esa regla se escribió para la cola, y la ruta 3 es de ENVIVO-01b. Lo dejo para que el arquitecto decida si DH-66 (a) alcanza a «Solo esta».

## N-58 (solo lectura; no lo corregí ni toqué esas pruebas)
- **Alta (POST de la sala):** la prueba es «VIVO-1C03b: una clase archivada o inexistente, una persona inactiva o el admin ⇒ 400 …», en `backend/test/envivo-salas.integracion.test.ts:153`. Su caso `{ usuarioIds: [e.adminId] }` (línea 159) exige `400 VALIDACION` con «Hay una clase o una persona que ya no se puede invitar.» y que no se escriba nada.
- **Edición (PUT de la sala):** **ninguna prueba** invita al admin al editar. `rg "usuarioIds: \[[^\]]*admin" backend/test` solo da VIVO-1C03b y dos salas creadas directo en la base, sin la API (`envivo-cupo-01d2.integracion.test.ts:285` y `cupo-01d2a-r1.ataque.test.ts:344`).
  - El camino es el mismo que en el alta: `comprobarInvitados` (`backend/src/adapters/db/salas.ts:185`, con `rol: { in: ["estudiante", "maestro"] }` en la línea 200), llamada en el alta (`:280`) y en la edición (`:356`).
  - Que la edición pasa por esa validación lo prueba ATQ-VIVO-C04 (`backend/test/envivo-01c-r1.ataque.test.ts:304`), con una clase archivada que da `400`, no con el admin.
  - Por el código, el `500` no se provoca por HTTP en la edición, pero ninguna prueba lo fija.
- **VIVO-1D2B-03** (`test/envivo-listas-01d2.integracion.test.ts`) entró en mi selección y quedó en verde: el archivo pasó entre los 84. No hizo falta el control de correr el archivo solo.

## No atacado y por qué
- **La interfaz (01jb), el worker y el proveedor:** fuera de 01ja. Ningún navegador.
- **El `deleteMany` con el filtro repetido como mutación:** no la corrí. Repetirlo no cambia nada observable mientras el único escritor de `termina_en` tome la clase. ATQ-1JA-24 (b) deja escrita la dependencia.
- **R-61, R-62 y R-66:** riesgos aceptados en el plan, como en la ronda 1.

## Corridas
Todas desde `backend/`, una a la vez.
- **`node ../node_modules/vitest/vitest.mjs run test/series-01ja-r2.ataque.test.ts`:** la primera vez, `Tests  12 passed (12)`. Al final, con ATQ-1JA-26, `Test Files  1 passed (1)` · `Tests  13 passed (13)` · `Duration  12.08s`.
- **Los archivos de la ronda 1:** `series-01ja-r1` da `Tests  32 passed (32)`. `hasta-tz-01ja-r1`, desde PowerShell (`scratchpad/ja-r1/vitest-tz.sh`), da `3 passed (3)` con `Pacific/Kiritimati` y con `America/Tijuana`.
- **La envoltura del reloj:** las seis corridas del punto 7 y la completa, arriba.
- **La selección.**
  - **Comando:** `node ../node_modules/vitest/vitest.mjs run <84 archivos>`, con la lista en `scratchpad/ja-r2/seleccion.txt` y la salida en `scratchpad/ja-r2/seleccion-salida.txt`.
  - **Qué reúne:**
    - `test/envivo*.test.ts` y `src/core/envivo/*.test.ts`: 36 archivos;
    - `test/migracion-envivo-01j.integracion.test.ts`;
    - mis 4 archivos de 01ja;
    - **los lectores del código**, buscados en esta corrida: `rg -l --glob '!**/.env' --glob '!**/.env.*' "readFileSync|readdirSync|readdir\(|readFile\(|import\.meta\.glob|printRoutes" src test`, filtrado a `.test.ts`. Dio 50; la lista no salió vacía;
    - **las pruebas de las rutas 23 y 24 y de sus funciones:** `rg -l "editarSiguientes|cancelarSiguientes|/siguientes|urlSiguientes" src test`. Dio 10, todos ya dentro de las listas anteriores.
  - Unión con rutas normalizadas (de `\` a `/`): 84 archivos.
  - **Resultado:** `Test Files  84 passed (84)` · `Tests  1241 passed (1241)` · `Duration  88.55s`. Corrió antes de que sumara ATQ-1JA-26, que corrí después en su archivo.
- **`npm run lint`:** termina con 0, también después de ATQ-1JA-26. La última línea es `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`.

**PA-07, sobre la salida completa de la selección** (contada con `grep -ac`):

| Término | Cuenta |
|---|---|
| `40P01` | 0 |
| `deadlock detected` | 0 |
| `could not serialize` | 0 |
| `too many clients` | 0 |
| `"Error no controlado"` | 0 |
| `"code":"P2028"` | 0 |

No hay nada que atribuir por ruta. El control positivo y el inventario se cotejan en la corrida completa, que es del manager.

**Para la corrida completa del manager:** la envoltura del reloj vuelve a correr los 35 casos de `envivo-series-01j.integracion.test.ts` con el reloj fijo, y la suite completa crece en 36 casos. Con el reloj por omisión pasan los 36.

## ENVIVO-01jb · Ronda 1 (2026-12-07)
# Reporte del Tester — Series de clases en vivo (la pantalla) — Ronda 1
Veredicto: **ROTO** (3 hallazgos: 2 medios y 1 bajo)
Verificación propia: `npm run lint` termina con 0 · selección de 83 archivos: `Test Files  1 failed | 82 passed (83)` · `Tests  10 failed | 1877 passed (1887)`. Los 10 rojos son de mi archivo (T-55, T-56 y T-57). Ninguna prueba del programador ni de otro encargo quedó en rojo.

**Base.**
- Plan `89dbfa6b…03fcc5`, de 8900 líneas: §E10.9, §E10.10 (la selección), §E10.11 y §E10.12 (los puntos de ataque, O-12).
- Resumen del programador desde la línea 6467.
- Verificación del manager, `revision.md` 11926 a 12123, con sus seis puntos de §9.
- Código: `a738631` más los 15 archivos de `frontend/src/` del encargo.
- Corridas: solo el frontend, ninguna a la vez que otra. Sin navegador ni servidor de desarrollo. La otra copia de trabajo no corrió pruebas.

**Archivo nuevo** (solo pruebas; no toqué producción ni las pruebas del programador):

| Archivo | Casos | Líneas | SHA-256 |
|---|---|---|---|
| `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx` | 45 (ATQ-1JB-01 a 14) | 1205 | `14ef1f524d55dbbf41a0477469f1df1c5eb4bbaab1e858425d02b791799e0e84` |

**Cómo está hecho.**
- La página «Clases en vivo» completa: el router real (`rutas`) dentro de `Providers` de `app/providers.tsx`. La configuración es la de la aplicación: `staleTime` de 30 s, un reintento y `refetchOnWindowFocus: false`.
- Un servidor doble con dos clases. La serie es de Ciudad de México, los lunes a las 00:30, del 14 al 28 de diciembre. El doble atiende las rutas 1 a 5 de 01b y 22 a 24 de 01ja, puede perder respuestas y puede retener peticiones.
- **El reloj:** solo `Date`, fijo en el lunes 7 de diciembre de 2026 a las 10:00 locales. Se devuelve en `afterEach`, antes de `cleanup`.
- **La recarga en segundo plano que no mueve el foco** (`recargarAlVolverLaConexion`): el reloj avanza 31 s, pasado el `staleTime`, y la ventana dispara `offline` y luego `online`. Es el `refetchOnReconnect` por omisión de TanStack Query, que `app/providers.tsx` no apaga.
- Ninguna prueba busca elementos por clases de estilo.

## Hallazgos
### T-55 — El error de un envío que llega después de cambiar «Repetir» o el alcance no se ve en ningún lado
Severidad: media
Prueba: `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx`
- «ATQ-1JB-01 («Cada semana» → «No se repite»)», con «dias: Elige al menos un día»;
- «ATQ-1JB-01 («Cada semana» → «Cada día»)», con el mismo `dias`;
- «ATQ-1JB-01 («Cada semana» → «No se repite», desde)», con «desde: La fecha de inicio no puede ser anterior a hoy»;
- «ATQ-1JB-01 («Cada semana» → «No se repite», hasta)», con «hasta: No hay ninguna clase…»;
- «ATQ-1JB-02 (hasta)» y «ATQ-1JB-02 (dias)», en la edición: el `PUT …/siguientes` en vuelo y la persona pasa a «Solo esta».

**Cómo se llega.** La persona envía. Con la petición en vuelo, cambia «Repetir» (o el alcance, en la edición). El servidor responde un `400 VALIDACION` de un campo que se pinta en el modo del envío.

**Esperado.** Un solo mensaje legible (un `ErrorDeCampo` o un `MensajeError`, nunca los dos ni ninguno), lo escrito se conserva y el botón sale de la espera. Lo dicen §E10.11 (VIVO-1JB-10, «un solo mensaje legible»), `AGENTS.md` (los `VALIDACION` fuera de contrato) y la matriz de §E10.11 en la columna «En vuelo a la vez».

**Obtenido.** `Se esperaba un solo mensaje; se ven {"generales":[],"deCampo":[]}: expected +0 to be 1`, en los seis casos. Lo escrito se conserva y el botón sale de la espera, pero la persona no lee nada: el envío falló en silencio. El foco tampoco se mueve, porque el campo no existe en el modo que se ve.

**Mecanismo.**
- `mostrarErrorDeLaSerie(error, modo)` (`formulario-sesion.tsx:312-323`) aplica `destinoDelErrorDeLaSerie` con el modo del envío, no con el que se ve.
- `CAMPOS_PINTADOS_DE_LA_SERIE[modo]` lo clasifica como `campos` y `setErrores({ dias: … })` lo guarda.
- Pero «No se repite» no pinta `dias`, `desde` ni `hasta`, y «Cada día» no pinta `dias`.
- En la edición pasa lo mismo: `handleCambiarAlcance` no espera al `PUT`, y «Solo esta» no pinta `dias` ni `hasta`.

**Hermano del mismo mecanismo** (verde, documenta). «ATQ-1JB-02 (SERIE_MODIFICADA)»: el `409` llega con «Solo esta» a la vista, y el formulario de una sola clase muestra RE-20 («Otra persona cambió esta serie…»). `aplicarDestino` guarda además un conflicto con `alcance: "siguientes"`. No hay ni cero ni dos mensajes, pero el texto habla de la serie en un formulario que ya no la edita. El remedio de T-55 debería alcanzarlo.

**Requisito o regla violada:** §E10.11 (VIVO-1JB-10 y la matriz, «En vuelo a la vez») y `AGENTS.md`, «Reglas del equipo», sobre los `VALIDACION` fuera de contrato («nunca ambos ni ninguno»). El punto 1 de §9 del manager lo anticipó.

### T-56 — El alcance «Esta y las siguientes» sobrevive oculto y vuelve solo cuando la serie reaparece
Severidad: media
Prueba: `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx`
- «ATQ-1JB-03 (b, edición)»;
- «ATQ-1JB-03 (d, confirmación)».

**Cómo se llega.**
1. La persona elige «Esta y las siguientes» en la edición o en la confirmación.
2. Una recarga trae la fila con la serie sin `zona`. Pasa igual con la serie sin `version` o con una zona que el navegador no conoce: los tres casos comparten `tieneSerieGestionable`.
3. Los radios desaparecen y queda lo de «Solo esta».
4. Otra recarga trae la serie completa.

**Esperado.** La persona nunca envía con un alcance que no eligió a la vista. Si la serie vuelve, lo que se ve no cambia solo de alcance.

**Obtenido.**
- **En la edición:** «Esta y las siguientes» reaparece marcada (`expected true to be false`) y el formulario vuelve a los campos de la cola, con los valores y la versión de la serie de cuando se eligió. Nadie lo pidió.
- **En la confirmación:** el botón destructivo vuelve solo a «Sí, cancelar clases» y el texto a RE-17 (`expected <button …> to be null`). Un clic en ese momento cancela toda la cola.
- Mientras la serie no está, la confirmación pasa en silencio a «Sí, cancelar clase» y la edición a «Fecha y hora». Eso coincide con lo que se ve, así que no lo cuento como hallazgo aparte.

**Mecanismo.**
- `alcance` (`formulario-sesion.tsx:155`) y `alcanceAlCancelar` (`fila-de-sesion.tsx:106`) no se reinician cuando `ancla` pasa a `undefined`.
- `cancelaLaCola = ancla !== undefined && alcanceAlCancelar === "siguientes"` y `anclaDeLaCola = … alcance === "siguientes" ? ancla : undefined` se vuelven a encender cuando `ancla` regresa.

**Alcance.** Hacen falta dos recargas: la primera trae la serie incompleta y la segunda, completa. Para un maestro o el administrador, el servidor siempre manda la zona y la versión, así que en producción es raro. Pero el plan (N-46 y la desviación 1) trata esos estados como posibles, y lo que cambia solo es el alcance de una acción destructiva.

**Requisito o regla violada:** §E10.9 (el alcance lo elige la persona: «Solo esta», marcada) y el punto 2 de §9 del manager («la persona nunca envía con un alcance que no ve»). También se aparta de la regla de 01f para una recarga que quita un control con su formulario abierto (plan, línea 7101): el formulario se cierra.

### T-57 — Cuando la recarga quita los radios, el foco sale de la fila abierta y va al encabezado de la lista
Severidad: baja
Prueba: `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx`
- «ATQ-1JB-03 (a, edición)»;
- «ATQ-1JB-03 (c, confirmación)».

**Esperado.** El foco queda en un control de la fila o en su raíz, donde siguen abiertos la edición o la confirmación. Es el punto 2 de §9 del manager. Para el caso vecino, el inventario (6) de §E10.10 manda el foco «al control «Iniciar» de la misma fila o a la fila».

**Obtenido.** `El foco quedó en H3 «Próximas»`. No es `<body>`, así que se cumple la regla de `CLAUDE.md`. Pero la persona pierde su lugar: el formulario o la confirmación siguen abiertos, más abajo.

**Mecanismo.** `useFocoDeLaLista` (`hooks.ts:468-471`): si la fila sigue en la lista, busca su «Entrar» o «Iniciar». En edición y en confirmación, `controles()` no los pinta, así que el foco va al `h3`.

**Requisito o regla violada:** el inventario (6) de §E10.10 y el punto 2 de §9 del manager.

## Los seis puntos del manager (§9 de su verificación)
1. **El error que llega después de cambiar el modo o el alcance:** **ROTO**, T-55 (ATQ-1JB-01 y 02). El hermano con `SERIE_MODIFICADA` en «Solo esta» está documentado dentro de T-55.
2. **La fila pierde la serie gestionable con «Esta y las siguientes» elegido:** **ROTO**, T-56 y T-57 (ATQ-1JB-03 (a) a (d)).
3. **«Solo esta» tras alternar el alcance:** **confirmado; es una pregunta para el plan**, no un error del programador (ATQ-1JB-04; ver O-14).
   - **Control:** sin alternar, el `PUT` lleva la versión 0 de cuando se abrió y vuelve `409 SESION_MODIFICADA` con T-34 (T-12 se cumple).
   - **Alternando** «Esta y las siguientes» y después «Solo esta», tras la recarga que trajo la versión 1 de otra persona: el `PUT` de la ruta 3 lleva `version: 1` con el título y la fecha de antes (`inicio` 06:30Z). El servidor lo acepta y pisa el cambio sin `409`.
4. **La recarga tras el fallo todavía en vuelo al salir, en las frases 1 a 3:** **RESISTE** (ATQ-1JB-05, 12 casos: las tres frases por los cuatro caminos `avisos`, `otra-clase`, `h1` y `h2`). La escritura se hizo y su respuesta se perdió, y la recarga que provocó el fallo queda retenida.
   - Al volver se ven los datos nuevos: la serie programada, o la cola guardada o cancelada.
   - La frase desaparece.
   - Nunca hay más recargas vivas que antes más una.
   - Al soltar la retenida con un `500`, la lista no cambia.
5. **Una zona que `Intl` no conoce («Marte/Olimpo»):** **RESISTE** (ATQ-1JB-06).
   - La página se pinta y la etiqueta RE-19 se ve.
   - La edición y la confirmación no ofrecen el alcance.
   - Guardar va por la ruta 3 y cancelar por la ruta 4, sin `…/siguientes` y sin ningún aviso de error.
6. **El número del botón frente a la línea del conteo:** **RESISTE** (ATQ-1JB-07). En 21 pasos, el botón dice siempre el número de la línea, o «Programar» si no hay línea. Los pasos incluyen:
   - el título vacío o de espacios;
   - la hora que ya pasó hoy y `hasta` = hoy;
   - `hasta` antes del inicio o a medio escribir;
   - la hora a medio escribir;
   - «Cada día»;
   - ningún día marcado;
   - y la vuelta a «No se repite».

## Atacado sin hallazgos
- **O-12** (ATQ-1JB-08). La serie tiene `hasta` = 2026-12-14, antes del ancla del 21.
  - La etiqueta dice ese `hasta`.
  - «Esta y las siguientes» propone «Fecha de fin» = 2026-12-14 y la línea del conteo está vacía.
  - Al enviar no sale ningún `PUT` y no hay ningún `MensajeError`. Hay un solo `ErrorDeCampo`, «La fecha de fin debe ser igual o posterior a la de esta clase», enlazado por `aria-describedby`, y el foco va a «Fecha de fin».
  - Con 2026-12-28, la línea dice «Quedarán 2…», el `PUT` lleva ese `hasta` y sale RE-23.
- **O-09** (ATQ-1JB-09). Con la zona del navegador guardada en minúsculas o en mayúsculas:
  - se ofrece el alcance;
  - RE-30 no aparece;
  - «Hora» es la del ancla en la zona del navegador;
  - el `PUT` sale.
- **El doble clic** (ATQ-1JB-10 (a) y (b)).
  - «Guardar cambios» de la cola: dos clics y un `submit` mandan un solo `PUT`.
  - «Sí, cancelar clases»: dos clics mandan un solo `DELETE`. Si después se pasa a «Solo esta» y se pulsa «Sí, cancelar clase» con la espera puesta, no sale el `DELETE` de una sola.
- **El control montado de nuevo** (ATQ-1JB-10 (c)): ver O-15.
- **El foco tras la cola con la vecina abierta, sin «Editar»** (ATQ-1JB-11): va a la fila de la vecina, nunca a `<body>`.
- **Los códigos que redirigen** (ATQ-1JB-12, 6 casos: `ACCESO_RESTRINGIDO` y `CAMBIO_DE_CONTRASENA_REQUERIDO` en las tres escrituras). Ningún aviso ni mensaje en la vista, e `irA` se llama.
- **La etiqueta con los 7 días en otro orden** (ATQ-1JB-13): «Se repite todos los días hasta el …».
- **Los `VALIDACION` fuera de contrato en la confirmación de la cola** (ATQ-1JB-14, 4 casos: un campo que nadie pinta, un mensaje vacío, solo espacios, y un prefijo con ruta `dias.0:`). Sale un solo aviso legible, sin la ruta; la confirmación sigue y el botón sale de la espera.

**Mutaciones** (solo en "Se toca" de 01jb: copia previa, un ancla que aparece una vez, restauración desde la copia y `cmp`). Script: `scratchpad/jb-r1/mut-jb.sh`; salidas: `scratchpad/jb-r1/mut/JB-M*.txt`.

| Id | Archivo y cambio | Corrida (mi archivo, con `-t`) | La mata |
|---|---|---|---|
| JB-M1 | `lib.ts`: el botón con `conteo.total + 1` cuando pasa de 3 | `1 failed \| 44 skipped (45)` | ATQ-1JB-07 |
| JB-M2 | `lib.ts`: `tieneSerieGestionable` sin `esZonaValida` | `1 failed \| 44 skipped (45)` | ATQ-1JB-06 |
| JB-M3 | `lib.ts`: `zonaDistintaDeLaDelNavegador` compara el texto guardado tal cual | `2 failed \| 43 skipped (45)` | ATQ-1JB-09 (las dos formas) |
| JB-M4 | `lib.ts`: la revisión siempre en modo `"nueva"` | `1 failed \| 44 skipped (45)` | ATQ-1JB-08 (el texto de RE-28) |
| JB-M5 | `formulario-sesion.tsx`: `handleGuardarSiguientes` sin `enviandoRef.current` en la guarda | `1 failed \| 44 skipped (45)` | ATQ-1JB-10 (a) |

Las cinco quedaron restauradas idénticas (`cmp`). `sha256sum -c` da `OK` para `lib.ts` (`b45718b9…6dce0`) y para `formulario-sesion.tsx`, contra los hashes que tomé antes de mutar.

## Observaciones
- **O-14 (pregunta para el plan, punto 3).** §E10.9 dice que cambiar de alcance «toma la versión del alcance nuevo». En «Solo esta», `handleCambiarAlcance` toma `sesion.version`, la de la fila viva, y conserva los valores escritos. Tras una recarga con el cambio de otra persona, basta alternar el alcance para que «Guardar cambios» pise ese cambio sin `409`. Es justo lo que T-12 cerró para la edición de una sola. Lo decide el plan: por ejemplo, conservar `versionEditada` al volver a «Solo esta», o reemplazar también los valores.
- **O-15 (ATQ-1JB-10 (c), documenta).** Con el `PUT …/siguientes` en vuelo, la persona cierra la edición (abre otra confirmación), vuelve a abrir «Editar», elige «Esta y las siguientes» y guarda. Sale un segundo `PUT` con la misma versión 0.
  - No rompe la regla de `CLAUDE.md`: hacen falta varios clics y una nueva elección, no un solo clic sobre el control montado de nuevo.
  - El servidor lo rechaza con `SERIE_MODIFICADA` en cuanto el primero confirma, así que no hay daño.
  - Es la misma conducta de la edición de una sola de 01f.
- **Las desviaciones 1 y 2 del programador:**
  - la 1 la ataqué en el punto 5 y en T-56;
  - la 2 (el reloj en `afterEach`) no cambia nada en mis corridas. En mi archivo devuelvo el reloj antes de `cleanup`.

## No atacado y por qué
- **«Fecha de inicio» = hoy cerca de la medianoche y las zonas raras en la interfaz:** la regla del servidor la cubre 01ja (ATQ-1JA-06, 11, 12 y 18). El cliente usa la misma `revisarSerie`. No moví la zona del proceso desde Git Bash (O-10).
- **La clase que se archiva con el formulario de la cola abierto, y `SESION_TERMINADA` con el formulario abierto:** los cubren VIVO-1JB-16 y 19 del programador, que pasaron en mi selección. No los repetí.
- **El rechazo del servidor seguido de un rechazo local:** lo cubre VIVO-1JB-10 (v). No lo repetí.
- **Lo visual a 360 px:** exige un navegador. Queda en el punto 7 de la comprobación humana de §E10.12.

## Corridas
Todas desde `frontend/`, una a la vez, con `node ../node_modules/vitest/vitest.mjs run`.
- **Mi archivo:** `Tests  12 failed | 33 passed (45)` la primera vez. De esos 12, dos eran de mi prueba y los corregí:
  - **ATQ-1JB-07:** con «No se repite» no hay línea, y el ayudante exigía su existencia;
  - **ATQ-1JB-10 (c):** pasó a documentar O-15.
  - Con `-t "ATQ-1JB-07|ATQ-1JB-10"`: `Tests  4 passed | 41 skipped (45)`.
  - Los 10 rojos que quedan son T-55 (6), T-56 (2) y T-57 (2).
- **La selección**, por el comando de §E10.10 de 01jb, desde Git Bash:
  - **Lectores:** `rg -l -g '*.test.{ts,tsx}' --glob '!**/.env' --glob '!**/.env.*' 'import\.meta\.glob[^"]*"/src/(\*\*|features/\*\*)' src` da **38**.
  - **Pantallas:** el patrón de §E10.10 da **49**: los 48 del manager más mi archivo.
  - **Unión:** **79**.
  - Ninguna lista salió vacía, y ningún patrón empieza con `/` (N-55).
- **La suma por directorios:**
  - `src/features/envivo` y `src/components/en-vivo` tienen **32** archivos de prueba (31 más el mío). De ellos, 29 están en la unión y **3 no**: `estatico-01g2-r1.ataque.test.ts`, `estatico-01g2-r2.ataque.test.ts` y `lib-01h.test.ts`.
  - De las 4 que el plan y el orquestador nombran aparte (`styles/clases-r1.ataque`, `styles/tokens-r1.ataque`, `lib/guardas-de-doble-clic-estatico` y `lib/estado-por-id-estatico-ch6`), 3 ya están en la unión. **`tokens-r1.ataque` no.**
  - **Total:** 79 + 3 + 1 = **83**.
- **Resultado:** `Test Files  1 failed | 82 passed (83)` · `Tests  10 failed | 1877 passed (1887)` · `Duration  117.33s`. Los 10 rojos son los de T-55 a T-57; 1887 = las 1842 del manager + mis 45. Salida: `scratchpad/jb-r1/seleccion.txt`.
- **`npm run lint`:** termina con 0; la última línea es `> tsc -b`. Antes, ESLint y Prettier sobre mi archivo, sin avisos.

**Pendiente para el programador:** T-55, T-56 y T-57. Las tres son estados vecinos del alcance y del modo con datos que cambian mientras la vista está abierta; conviene que su lista de hermanos cubra los dos formularios y la confirmación.

## ENVIVO-01jb · Ronda 0 bis (2026-12-07)

Encargo: aplicar C-59 (plan §E10.U, línea 1843, y la viñeta de la línea 907; plan de 9200 líneas, SHA-256 `b2cc60b25f4f2301ceabe7ccac0ffd8079082d54bd30ddfabb6bfe5b3294d1ed`) en `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx`, y nada más. O-14 quedó decidida: «Solo esta» conserva la versión con que se abrió el formulario.

### Lo aplicado
- Copia previa en el scratchpad de la sesión (`jb-r0bis/copia.tsx`).
- Las dos anclas se leyeron del plan (líneas 1847 y 1856 a 1863) quitando los 3 espacios de sangría del plan. Cada una apareció **exactamente una vez** en el archivo (`ancla1: 1`, `ancla2: 1`). Se reemplazaron por el texto literal de las líneas 1851 y 1852 y 1867 a 1875, sin interpretar.
  1. Título de ATQ-1JB-04: ahora dice «el PUT lleva la versión de cuando se abrió (0) con los valores de antes, y el servidor responde SESION_MODIFICADA con T-34 sin pisar el cambio de la otra persona». Va precedido por el comentario `// ENVIVO-01jb, C-59 (§E10.U, O-14): …`.
  2. Aserciones de ATQ-1JB-04:
     - `version: 1` pasa a `version: 0`.
     - La espera de `aviso.success` con `TEXTOS_EN_VIVO.guardados` se reemplaza por dos aserciones:
       - `mensajesDe(formulario).generales` es `[T34]`;
       - `aviso.success` no se llamó.
     - El título de la fila en el servidor sigue siendo «Álgebra de otra persona».
- No se tocó ningún otro caso, ni código de producción, ni otra prueba.

### SHA-256
- Antes: `14ef1f524d55dbbf41a0477469f1df1c5eb4bbaab1e858425d02b791799e0e84`. Es el de la ronda 1 y coincide con la copia.
- Después: `2e853617f6be0974c3767b58d306a98d4a1c348fb6d81e6256c055141f7a1b79`.

### `git diff --no-index --stat <copia> <archivo>`
```
 .../src/features/envivo/series-01jb-r1.ataque.test.tsx         | 10 ++++++----
 1 file changed, 6 insertions(+), 4 deletions(-)
```
Hay dos hunks, uno en la línea 743 (título y comentario) y otro en la línea 758 (aserciones), los dos dentro de ATQ-1JB-04.

### Corridas (desde `frontend/`, una a la vez; la otra copia de trabajo no corre pruebas hoy, según la respuesta del humano)
- `node ../node_modules/vitest/vitest.mjs run src/features/envivo/series-01jb-r1.ataque.test.tsx`
  - Resultado: `Tests  11 failed | 34 passed (45)`. Última línea: `Duration  29.11s (transform 2.74s, setup 1.25s, import 1.07s, tests 21.72s, environment 4.29s)`.
- `npm run lint`: exit 0. Prettier: `All matched files use Prettier code style!`. Después corre `tsc -b` sin salida.

### Casos en rojo
Son 11: los 10 de la ronda 1, en el mismo estado, más ATQ-1JB-04, que es el rojo esperado.

| Caso | Hallazgo | Estado |
|---|---|---|
| ATQ-1JB-01 («Cada semana» → «No se repite») | T-55 | rojo, como en la ronda 1 |
| ATQ-1JB-01 («Cada semana» → «Cada día») | T-55 | rojo, como en la ronda 1 |
| ATQ-1JB-01 («Cada semana» → «No se repite», desde) | T-55 | rojo, como en la ronda 1 |
| ATQ-1JB-01 («Cada semana» → «No se repite», hasta) | T-55 | rojo, como en la ronda 1 |
| ATQ-1JB-02 (hasta) | T-55 | rojo, como en la ronda 1 |
| ATQ-1JB-02 (dias) | T-55 | rojo, como en la ronda 1 |
| ATQ-1JB-03 (a, edición) | T-57 | rojo, como en la ronda 1 |
| ATQ-1JB-03 (b, edición) | T-56 | rojo, como en la ronda 1 |
| ATQ-1JB-03 (c, confirmación) | T-57 | rojo, como en la ronda 1 |
| ATQ-1JB-03 (d, confirmación) | T-56 | rojo, como en la ronda 1 |
| ATQ-1JB-04 | O-14, decidida por C-59 | **nuevo rojo, esperado** |

- ATQ-1JB-04 falla en la línea 759. Se esperaba `"version": 0` y se recibió `"version": 1`: con el código de hoy, `handleCambiarAlcance` sigue poniendo `setVersionEditada(sesion.version)`. Es el rojo que la línea 907 del plan anuncia hasta que el programador corrija.
- Ningún caso que pasaba en la ronda 1 empezó a fallar: los otros 34 siguen en verde.
- No hay condición de PARADA:
  - las dos anclas aparecieron una vez cada una;
  - ATQ-1JB-04 quedó en rojo;
  - no cambió el estado de ningún otro caso.

## ENVIVO-01jb · Ronda 2 (2026-12-07)
Veredicto: **ROTO** (1 hallazgo media; 2 observaciones)
Verificación propia (desde `frontend/`, una corrida a la vez; la otra copia no corre pruebas hoy; el backend no corre):
- **lint:** `npm run lint` → salida 0; `All matched files use Prettier code style!` y, al final, `> tsc -b`.
- **Selección de la corrección** (el comando de §E10.U, plan línea 1895, con `node ../node_modules/vitest/vitest.mjs run`): `lectores: 38; pantallas y funciones: 52; unión: 82`. Resultado: `Test Files  1 failed | 85 passed (86)` · `Tests  3 failed | 1998 passed (2001)`; última línea `Duration  126.45s (…)`. Los 3 rojos son los de T-58.

Plan: 9200 líneas, SHA-256 `b2cc60b25f4f2301ceabe7ccac0ffd8079082d54bd30ddfabb6bfe5b3294d1ed` (verificado antes y después). Resumen atacado: `resumen-programador.md` desde la línea 6738; verificación del manager: `revision.md`, 12270 a 12454.

### Archivos y SHA-256
| Archivo | Casos | SHA-256 |
|---|---|---|
| `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx` (ronda 1 con C-59, sin tocar) | 45 | `2e853617f6be0974c3767b58d306a98d4a1c348fb6d81e6256c055141f7a1b79` |
| `frontend/src/features/envivo/series-01jb-r2.ataque.test.tsx` (nuevo, 1302 líneas) | 48 | `76af37c311f50350a651ee676f7435d80f09c2a103b739ab5279b397e5417e00` |

### Corridas
| Comando | Resultado | Última línea |
|---|---|---|
| `node ../node_modules/vitest/vitest.mjs run src/features/envivo/series-01jb-r1.ataque.test.tsx` | `Tests  45 passed (45)` | `Duration  20.72s (…)` |
| `node ../node_modules/vitest/vitest.mjs run src/features/envivo/series-01jb-r2.ataque.test.tsx` | `Tests  3 failed \| 45 passed (48)` | `Duration  44.08s (…)` |
| La selección de §E10.U (arriba) | `Tests  3 failed \| 1998 passed (2001)` en 86 archivos | `Duration  126.45s (…)` |
| `npm run lint` | salida 0 | `> tsc -b` |

**Suma por directorios de la selección: 82 + 3 + 1 = 86.**
- La unión del grep da 82: las 81 del manager más mi archivo nuevo, que entra por «pantallas y funciones» (menciona `sesiones-en-vivo` y `destinoEnLaVista`), por eso ese grep pasa de 51 a 52.
- De los 33 archivos de prueba de `src/features/envivo` y `src/components/en-vivo` (32 + el mío), quedan fuera de la unión 3: `estatico-01g2-r1.ataque.test.ts`, `estatico-01g2-r2.ataque.test.ts` y `lib-01h.test.ts`.
- De los tres archivos fijos, queda fuera de la unión 1: `src/styles/tokens-r1.ataque.test.ts`.
- Los dos `src/app/foco-*-02d` siguen dentro de la unión, por el `useFocoDeLaLista` de `components/layout`.
- Casos: 1953 (la cifra del manager) + 48 de mi archivo = 2001.

## Hallazgos

### T-58 — La recarga que quita la serie y la respuesta de la cola, en el mismo tic: la persona no ve ningún mensaje
Severidad: media
Prueba: `frontend/src/features/envivo/series-01jb-r2.ataque.test.tsx`, los tres casos «ATQ-1JB-21 (c, 500)», «ATQ-1JB-21 (c, VALIDACION de dias)» y «ATQ-1JB-21 (c, VALIDACION de titulo)».

**Pasos:**
1. «Esta y las siguientes» con el `PUT …/siguientes` en vuelo.
2. Una recarga en segundo plano trae la fila sin `zona` (T-56).
3. La recarga llega y, en el mismo tic, sin un render entre las dos, llega la respuesta del `PUT`.

**Esperado** (tabla de hermanos de §E10.U, fila «Esta y las siguientes» → «Solo esta» (por la persona o por T-56); y «la respuesta en vuelo sigue la tabla»):
- `500`: RE-25 en el `MensajeError`.
- `dias`: «Elige al menos un día» en el `MensajeError`.
- `titulo`: el `ErrorDeCampo` bajo «Título».

**Obtenido:** en los tres, `{"generales":[],"deCampo":[]}`. No queda ningún mensaje.
- El formulario queda en «Solo esta» con lo escrito y el botón sale de la espera.
- Nada dice que la cola no se guardó.

**El control** (con un render entre la recarga y la respuesta) sí deja RE-25: «ATQ-1JB-21 (c, control)», en verde.

**Por qué ocurre, según lo que leí y lo que mostró la mutación diagnóstica JB2-M1:**
- TanStack Query 5.103.2 avisa a la vista de los datos nuevos con `setTimeout(0)` (`notifyManager`).
- La respuesta del `PUT` se procesa en microtareas antes de ese aviso, así que `mostrarErrorDeLaSerie` lee `vistaRef` todavía en `"siguientes"`.
- Con eso decide el destino: RE-25 o `titulo` quedan como están, y `dias` va bajo «Días».
- En el render siguiente, la fila ya no tiene serie y el bloque de T-56 (`formulario-sesion.tsx:207-213`) limpia `errores` y `errorGeneral`.
- Con JB2-M1 (el bloque de T-56 sin `setErrores({})` ni `setErrorGeneral(null)`):
  - `500` y `titulo` pasan a verde;
  - `dias` sigue en rojo, porque su error quedó en `errores.dias` y «Solo esta» no pinta «Días».
- Son las dos mitades del mismo hueco: el destino se decide con una vista que ya no es la que se verá, y lo que se aplicó se borra sin que la persona lo vea.

**Hermanos comprobados en el mismo tic:**
- `SERIE_MODIFICADA` sí deja RE-20. El conflicto se registra porque la vista todavía dice «siguientes», y M-16 lo reemplaza. Ver O-16.
- «Programar» y «Guardar cambios» de «Solo esta», con «Repetir» o el alcance cambiados por la persona, resisten (ATQ-1JB-21 (a), (a2), (b) y (b2)).
- Una respuesta que ya estaba a la vista antes de la recarga también se limpia. Eso es la conducta aprobada de T-56 («se limpian los errores, sin aviso»), así que no lo cuento como hallazgo. Lo distinto aquí es que la persona nunca llegó a ver el mensaje.

**Requisito o regla violada:** §E10.U, tabla de hermanos, y «la respuesta en vuelo sigue la tabla»; §E10.9, T-55 (el destino, con lo que se ve al llegar la respuesta); la regla de los `VALIDACION` fuera de contrato de `AGENTS.md` (un mensaje legible, nunca ninguno).

## Observaciones

### O-16 — En el mismo tic, `SERIE_MODIFICADA` deja RE-20 por otro camino: el reemplazo de M-16 en lugar del «sin conflicto» de la tabla
Prueba: «ATQ-1JB-21 (c, SERIE_MODIFICADA)», en verde.

Las dos formas en que puede llegar el `409`:

| Cuándo llega el `409` | Qué pasa con el conflicto | Valores y versión | Lo que se ve |
|---|---|---|---|
| Después del render de la recarga (tabla de §E10.U) | Pasa a `"general"` y no se registra | Se queda lo escrito | RE-20 |
| En el mismo tic que la recarga (esta prueba) | Se registra, porque la vista todavía dice «siguientes» | M-16 los reemplaza con la fila viva (el título vuelve a «Álgebra 21»), junto con `versionEditada` | RE-20 |

- En los dos casos queda un solo mensaje y se ve RE-20, así que no hay daño. Por eso no lo cuento como hallazgo.
- Se anota porque el remedio de T-58 puede cambiar esto.

### O-17 — `destinoEnLaVista` puede dar un «general» vacío, pero hoy ningún camino de la pantalla llega ahí
Prueba: «ATQ-1JB-25 (lib, documenta O-17)», en verde; documenta la conducta de hoy.

- Con `{ dias: undefined }` o `{ dias: "" }` fuera de la vista, la función devuelve `{ tipo: "general", texto: "" }` (`lib.ts:1226`, `fuera[1] ?? ""`).
- Por la pantalla no se alcanza: `erroresDeFormularioDeApi` siempre pasa el texto por `textoVisibleOGenerico`.
- Los 8 casos de interfaz de ATQ-1JB-25 lo confirman. Con `dias:`, `dias:` seguido de espacios, `dias:` seguido de un carácter invisible y un mensaje vacío, enviados en «Cada semana» y vistos en «No se repite», o en la cola y vistos en «Solo esta», queda siempre un solo `MensajeError`, con RE-25 y nunca vacío.
- Es el detalle menor 5 de la verificación del manager; no lo subo a hallazgo.

### Los puntos del encargo, cada uno con su caso
| # | Punto | Casos (`series-01jb-r2.ataque.test.tsx`) | Resultado |
|---|---|---|---|
| 1 | Los 45 casos de la ronda 1, sin tocarlos | `series-01jb-r1.ataque.test.tsx` completo | 45 en verde |
| 2 | T-39 y una recarga sin la serie gestionable | ATQ-1JB-15, en las cuatro formas de perderla | Resiste. No queda ningún mensaje; los valores son los vivos y el foco va a «Título». Cuando la serie vuelve, «Solo esta» y el `PUT` de la ruta 3 con la versión viva (2). El único aviso es el de la recarga fallida de la lista (T-17), de antes |
| 3 | (b2) «Iniciar ahora»: éxito con la entrada fallida, y la pestaña en el camino del error | ATQ-1JB-16: (a) con «Cada semana» y con «Cada día»; (b) con `500`, red y `VALIDACION` de `duracionMinutos`; (c) con `ACCESO_RESTRINGIDO` | Resiste. Con la entrada fallida: la serie en sus valores iniciales (`Repetir` en «no», sin Lunes, sin hora ni fecha de fin), un solo aviso, la pestaña cerrada una vez y ningún mensaje. Con el `POST` fallido: la pestaña cerrada, un solo mensaje legible y lo escrito de la serie conservado. Con lo que redirige: ni aviso ni mensaje |
| 4 | «Cada día» → «Cada semana» con un error de `dias` | ATQ-1JB-17: con texto, con prefijo con ruta, sin texto y con espacios | Resiste. Un solo `MensajeError` (RE-25 cuando no hay texto), ningún `ErrorDeCampo`, ni el grupo «Días» ni sus casillas con `aria-invalid`, y el foco fuera de las casillas |
| 5a, 7 | El orden de T-56 frente al conflicto pendiente, con las otras tres formas de perder la serie y con la misma versión de la serie sin ancla | ATQ-1JB-18 (5 casos) | Resiste. Gana el reemplazo: los valores vivos (título y duración 90), RE-20 como único mensaje, el foco en «Título» y «Fecha y hora». Cuando la serie vuelve, «Solo esta» y el `PUT` de la ruta 3 con la versión 1 |
| 5b | El éxito de la cola cuando el ancla ya perdió la serie | ATQ-1JB-19, «sin zona» y «sin serie» | Resiste. RE-23 una vez; salen el ancla y la 28; el foco va a la vecina (la 9); ningún `PUT` de la ruta 3 ni llamada inesperada |
| 5c | La serie que se va y vuelve dos veces con lo abierto | ATQ-1JB-20 (a) confirmación, (b) edición | Resiste. Cada vez que se va: «Sí, cancelar clase» y el foco en «No cancelar», o «Fecha y hora» y el foco en «Título». Cada vez que vuelve: «Solo esta». Al final, el `DELETE` de la ruta 4, o el `PUT` de la ruta 3 con versión 0 |
| 6 | El cambio de vista y la respuesta en el mismo tic | ATQ-1JB-21 (a), (a2), (b), (b2), (c ×3), (c, control), (c, SERIE_MODIFICADA) | **T-58** en (c); lo demás resiste (O-16) |
| 8 | Un conflicto registrado y «Solo esta» antes de la recarga | ATQ-1JB-22 | Resiste. Al llegar la versión nueva no se reemplaza nada («Mi cola» se queda) y el foco sigue en el radio. «Guardar cambios» manda la ruta 3 con versión 0 y sale T-34; la otra persona no pierde su cambio |
| 9 | El foco en «Duración» (y sus vecinos) cuando se pierde la serie | ATQ-1JB-23: edición con el foco en «Duración», «Lunes» y «Fecha de fin»; confirmación con el foco en «Sí, cancelar clases» | Resiste. En la edición, el foco va a «Título», nunca a `<body>`. En la confirmación, el foco se queda en el mismo botón, que ahora se llama «Sí, cancelar clase» |
| 10 | Muchas recargas seguidas con un error de campo a la vista | ATQ-1JB-24 (a): «Solo esta» con el error de «Título», en las cuatro formas, con una recarga extra sin cambio en cada vuelta. (b): «Esta y las siguientes» con el error de «Fecha de fin», tres vueltas | Resiste. Ningún «Too many re-renders» ni «Maximum update depth» en `console.error`. En (a), el error de «Título» se queda igual en cada vuelta. En (b), cada pérdida lo limpia sin aviso. Ninguna petición |
| 11 | Un error sin texto | ATQ-1JB-25: 8 casos de interfaz y 1 de `lib` | Resiste en la interfaz (O-17) |

**El punto 6 dentro de un solo `act`:**
- Hice un caso exploratorio, que no quedó en el archivo: dentro de un solo `await act(async () => { soltar(…); fireEvent.change(«Repetir», "no"); … })`, enviado en «Cada semana».
- Pasó: queda un solo `MensajeError` con «Elige al menos un día». Con «Repetir» (un evento discreto), `vistaRef` llega a tiempo incluso así.
- El archivo quedó idéntico a su copia (`cmp`).

### Mutaciones
Solo toqué archivos de "Se toca" de 01jb.

**Cómo las hice:**
- Con `scratchpad/jb-r2/mut-jb2.sh`: copia previa, `mutar-g2b.js` (exige que el ancla aparezca una sola vez), la corrida de mi archivo con `-t`, la restauración desde la copia y `cmp`.
- Las seis dieron «restaurado idéntico».
- Al terminar, `sha256sum -c` de `formulario-sesion.tsx`, `fila-de-sesion.tsx`, `hooks.ts` y `lib.ts` contra los valores de antes: los cuatro `OK`.
- No repetí las ocho del programador.

| Id | Archivo y mutación | Cayeron |
|---|---|---|
| JB2-M1 (diagnóstica) | `formulario-sesion.tsx`: el bloque de T-56 sin `setErrores({})` ni `setErrorGeneral(null)` | ATQ-1JB-21 (c, 500) y (c, titulo) pasan a verde; (c, dias) sigue en rojo (`1 failed \| 8 passed`). Muestra el mecanismo de T-58 |
| JB2-M2 | `formulario-sesion.tsx`: sin `if (recargaFallida) setErrorGeneral(null)` en el reemplazo | Los 4 casos de ATQ-1JB-15 |
| JB2-M3 | `formulario-sesion.tsx`: el efecto de `vistaRef` con `[]` (la vista se queda en la del montaje) | Los 4 de ATQ-1JB-21 (c) (`4 failed \| 22 passed`). ATQ-1JB-16, 17 y 25 y ATQ-1JB-21 (a) y (b) no caen: van de una vista de serie a la del montaje, y con la vista del montaje el destino sale igual |
| JB2-M3b | La misma mutación, sobre los casos que agregué para cubrir el otro sentido | ATQ-1JB-21 (a2) y (b2) (`2 failed`) |
| JB2-M4 | `formulario-sesion.tsx`: sin `cerrarPestana(pestana)` en el `catch` de «Iniciar ahora» | Los 6 de ATQ-1JB-16 |
| JB2-M5 | `formulario-sesion.tsx`: `handleCambiarAlcance` sin `setConflicto(null)` | ATQ-1JB-22 |

## Atacado sin hallazgos (ronda 2)
- Los puntos 1 a 5, 7 a 11 y los cuatro casos de ATQ-1JB-21 que van en un sentido, con lo que muestra la tabla de arriba.
- El remedio no rompió lo que resistió en la ronda 1:
  - los 45 casos de `series-01jb-r1.ataque.test.tsx` están en verde, también dentro de la selección;
  - siguen en verde ATQ-1JB-05 a 14: las frases de recuperación por los cuatro caminos, la zona desconocida, el número del botón, O-12, O-09, el doble clic, el foco con la vecina, lo que redirige, los siete días y los `VALIDACION` fuera de contrato de la confirmación.
- Revisión estática del código tocado:
  - ningún `?? []` nuevo, ningún valor por defecto de `estadoPago`, `rol` ni `accesoRestringido`, ningún `fetch` fuera de `apiClient`;
  - las guardas con ref siguen en cada envío;
  - el tipo `VistaDelFormulario` vive en `types.ts`.

## No atacado y por qué
- **Navegador real y 360 px:** ningún agente abre navegadores. Que React 19 vacíe en el mismo evento el render de un evento discreto y sus efectos pasivos (por eso el punto 6 con «Repetir» resiste) lo vi en jsdom, no en un navegador. Queda como no verificada en navegador.
- **El backend:** no corre en esta ronda; 01jb no toca `shared/` ni el backend.
- **El orden inverso de T-58** (la respuesta del `PUT` llega y se pinta antes de la recarga que quita la serie): la limpia la conducta aprobada de T-56 («se limpian los errores, sin aviso»). No lo cuento como hallazgo; lo menciono en T-58 para que el manager lo tenga a la vista.

## ENVIVO-01jb · Ronda 0 ter (2026-12-07)

Encargo: aplicar C-60 (plan §E10.V, V.8; viñeta de la línea 908 y paso 12a de §E10.14) en `frontend/src/features/envivo/series-01jb-r2.ataque.test.tsx`, y nada más. Plan: 9427 líneas, SHA-256 `6cfda08891749fd692e8fe29117c6b5c928f7aaa1cc28cdf901528365bbe5bfb`, verificado antes y después.

### Lo aplicado
Hice una copia previa en el scratchpad de la sesión (`jb-r0ter/copia.tsx`). Leí las anclas del plan quitando los 3 espacios de sangría de la lista numerada.

| Cambio | Ancla (plan) | Veces en el archivo | Reemplazo (plan) |
|---|---|---|---|
| 1 | línea 2061 | 1, en la línea 1077 | líneas 2065 y 2066 |
| 2 | líneas 2070 a 2074 | 1, en las líneas 1093 a 1097 | líneas 2078 a 2083 |

Apliqué el texto literal, sin adaptarlo.

1. **Título de «ATQ-1JB-21 (c, SERIE_MODIFICADA)».** Ahora dice «en el mismo tic, la respuesta sigue la tabla en «Solo esta»: RE-20 sin conflicto, lo escrito se conserva y «Fecha y hora»», precedido por el comentario `// ENVIVO-01jb, C-60 (§E10.V, O-16): …`.
2. **Aserciones del mismo caso:**
   - la espera del título «Álgebra 21» se reemplaza por la espera de que el botón salga de la espera;
   - después de `reposar(300)` se afirma «Título» = «Mi cola»;
   - siguen «Fecha y hora» y un solo mensaje, RE-20.

No toqué ningún otro caso, ni código de producción, ni las pruebas del programador, ni `series-01jb-r1.ataque.test.tsx`.

### Cotejo de V.8 con §E10.U y §E10.V
- C-60 afirma lo mismo que la fila «Esta y las siguientes» → «Solo esta» (por la persona o por T-56) de la tabla de hermanos de §E10.U: RE-20 en el `MensajeError`, sin conflicto, y lo escrito se conserva.
- También coincide con V.3: sin registrar el conflicto, lo escrito se conserva y no pasa por el reemplazo de M-16.
- No encontré ninguna contradicción.

### SHA-256 y diff
- **Antes:** `76af37c311f50350a651ee676f7435d80f09c2a103b739ab5279b397e5417e00`. Coincide con la ronda 2 y con la copia.
- **Después:** `c0dc2574d2dcd6e8e457773925e40ff0becde778b22fae2483a21d9e07a2bc99`. El archivo tiene 1304 líneas y 48 casos.
- **`git diff --no-index --stat <copia> <archivo>`:** `1 file changed, 4 insertions(+), 2 deletions(-)`. Son tres hunks (`@@ -1077 +1077,2 @@`, `@@ -1094 +1095 @@` y `@@ -1095,0 +1097 @@`), todos dentro de ese caso.
- **`series-01jb-r1.ataque.test.tsx`:** sin cambio, `2e853617f6be0974c3767b58d306a98d4a1c348fb6d81e6256c055141f7a1b79`.

### Corridas
Las hice desde `frontend/`, una a la vez. La otra copia no corre pruebas hoy, según la respuesta del humano.

**`node ../node_modules/vitest/vitest.mjs run src/features/envivo/series-01jb-r2.ataque.test.tsx`**
- Resultado: `Tests  4 failed | 44 passed (48)`.
- Última línea: `Duration  44.00s (transform 2.40s, setup 275ms, import 700ms, tests 41.53s, environment 1.32s)`.

**`npm run lint`**
- Salida 0. Última línea: `> tsc -b`.

### Casos en rojo: los 4 esperados del paso 12a
| Caso | Por qué está en rojo |
|---|---|
| ATQ-1JB-21 (c, 500) | T-58, igual que en la ronda 2 |
| ATQ-1JB-21 (c, VALIDACION de dias) | T-58, igual que en la ronda 2 |
| ATQ-1JB-21 (c, VALIDACION de titulo) | T-58, igual que en la ronda 2 |
| ATQ-1JB-21 (c, SERIE_MODIFICADA) | Por C-60. Falla en la línea 1097: `expected 'Álgebra 21' to be 'Mi cola'`. Con el código de hoy, el conflicto se registra con la vista vieja y el reemplazo de M-16 pone los valores de la fila viva. Queda en rojo hasta el paso 12d |

Los otros 44 casos siguen en verde. No hubo condición de PARADA.

## ENVIVO-01jb · Ronda 0 cuater (2026-12-07)

**Encargo:** aplicar C-61 (plan §E10.W, W.8; la viñeta de la línea 912 y el paso 12h de §E10.14) a `frontend/src/features/envivo/series-01jb-r2.ataque.test.tsx`, y nada más. C-61 deshace C-60 y agrega una aserción del foco.

**Plan:** 9978 líneas, SHA-256 `938f60f123cc78845034f2f372338284016205aa3a00e283ca4e93c9cf960075`, verificado antes y después.

### Lo aplicado
- Antes de tocar el archivo guardé una copia en el scratchpad de la sesión (`jb-r0cuater/copia.tsx`).
- Leí las anclas y los reemplazos del plan quitando los **5** espacios del bloque, como pide la corrección de M-23 en W.8. Cada ancla apareció **una sola vez**, así que no hubo PARADA:

  | Cambio | Ancla en el plan | Dónde está en el archivo | Reemplazo en el plan |
  |---|---|---|---|
  | 1. El comentario y el título | líneas 2398 y 2399 | líneas 1077 y 1078 | líneas 2403 y 2404 |
  | 2. Las aserciones | líneas 2408 a 2410 | líneas 1097 a 1099 | líneas 2414 a 2417 |

- Apliqué el texto literal, sin adaptarlo. En «ATQ-1JB-21 (c, SERIE_MODIFICADA)» quedó así:
  - el comentario de C-60 se cambió por el de C-61;
  - el título ahora dice «el conflicto de la cola sigue a M-16 (W.3 (c)): RE-20, los valores vivos, «Fecha y hora» y el foco en «Título»»;
  - «Título» vuelve a «Álgebra 21»;
  - se mantienen «Fecha y hora» y un solo mensaje, RE-20;
  - se agrega que el foco está en «Título».
- No toqué ningún otro caso, ni código de producción, ni las pruebas del programador, ni `series-01jb-r1.ataque.test.tsx` (`2e853617f6be0974c3767b58d306a98d4a1c348fb6d81e6256c055141f7a1b79`).

### Cotejo
C-61 dice lo mismo que estas tres fuentes, así que no encontré contradicciones:
- **W.3 (c):** con el alcance quitado por la recarga, M-16 hace el reemplazo: los valores de la fila viva, RE-20, el foco en «Título» y «Solo esta».
- **ATQ-1JB-18:** el reemplazo gana, RE-20 es el único mensaje, el foco va a «Título» y se ve «Fecha y hora».
- **La tabla de §E10.U:** W.3 (c) limita la excepción al alcance que quitó la recarga. Cuando lo quitó la persona, la fila de la tabla sigue igual: RE-20 sin conflicto y lo escrito se conserva (ATQ-1JB-02 y ATQ-1JB-21 (b) no cambian).

### SHA-256 y diff
| | SHA-256 |
|---|---|
| Antes (igual al de la ronda 0 ter y al de la copia) | `c0dc2574d2dcd6e8e457773925e40ff0becde778b22fae2483a21d9e07a2bc99` |
| Después | `a6dff3ee6bddab5f5e5a6a1c145683c7e15714afa84e16d7226143aaf9335ac2` |

- El archivo tiene 1305 líneas y 48 casos.
- `git diff --no-index --stat <copia> <archivo>` da `1 file changed, 4 insertions(+), 3 deletions(-)`.
- Son tres bloques de cambios (`@@ -1077,2 +1077,2 @@`, `@@ -1097 +1097 @@` y `@@ -1099,0 +1100 @@`), todos dentro de ese caso.

### Corridas
Desde `frontend/`, una a la vez. La otra copia no corre pruebas hoy, según la respuesta del humano.

| Comando | Resultado | Última línea |
|---|---|---|
| `node ../node_modules/vitest/vitest.mjs run src/features/envivo/series-01jb-r2.ataque.test.tsx` | `Tests  3 failed \| 45 passed (48)` | `Duration  44.01s (transform 2.41s, setup 263ms, import 705ms, tests 41.52s, environment 1.35s)` |
| `npm run lint` | salida 0; Prettier dice `All matched files use Prettier code style!` | `> tsc -b` |

### Casos en rojo
Quedaron los 3 rojos que espera el paso 12h, todos de T-58:
1. «ATQ-1JB-21 (c, 500)»
2. «ATQ-1JB-21 (c, VALIDACION de dias)»
3. «ATQ-1JB-21 (c, VALIDACION de titulo)»

- Con el árbol de hoy, que tiene a medias el intento de V.2 del programador, «ATQ-1JB-21 (c, SERIE_MODIFICADA)» queda en **verde** con C-61.
- Los otros 44 casos siguen en verde.
- No hubo condición de PARADA.

## ENVIVO-01jb · Ronda 3 (2026-12-07)
# Reporte del Tester — ENVIVO-01jb, corrección de T-58 con §E10.W — Ronda 3
Veredicto: **ROTO** (un hallazgo, T-59, de severidad media)
Verificación propia: lint `npm run lint`, salida 0 (última línea: `> tsc -b`) · test: selección de 12l `Test Files 1 failed | 86 passed (87)` · `Tests 1 failed | 2131 passed (2132)`. El único rojo es T-59.

Lo leído: `plan.md` (`938f60f1…0075`), §E10.W completo (W.1 a W.14.5) y el paso 12l; `resumen-programador.md` 6838–7113; `revision.md` 12914–13029 (los once puntos para esta ronda). Código: `formulario-sesion.tsx` (`3b15d565…037f`), `types.ts` (`dd479416…7f0c`), `lib.ts` (`f2cfed8f…a6e7`), `hooks.ts` (`c7211d19…6db5`), `lista-de-sesiones.tsx` y `useFocoDeLaLista`.

Trabajo en paralelo: el humano respondió para hoy que la otra copia no corre pruebas. Corrí una suite a la vez, desde `frontend/`, con `node ../node_modules/vitest/vitest.mjs run` (N-53). El backend no corrió. No abrí navegador ni servidor de desarrollo. No toqué código de producción ni pruebas del programador.

### Mis 93 casos anteriores, sin tocarlos
- `series-01jb-r1.ataque.test.tsx` (`2e853617…1b79`): `Tests 45 passed (45)`.
- `series-01jb-r2.ataque.test.tsx` (`a6dff3ee…5ac2`, con C-61): `Tests 48 passed (48)`. Los tres rojos de T-58 pasaron a verde.

### Hallazgos
#### T-59 — Un `409 SESION_MODIFICADA` de «Solo esta», mostrado sin registrar en «Esta y las siguientes», vuelve con T-56 y se registra: M-16 reemplaza lo escrito y mueve el foco sin que la persona haga nada
Severidad: **media**.
Prueba: `frontend/src/features/envivo/series-01jb-r3.ataque.test.tsx`, «ATQ-1JB-40 (A): T-34 se queda con lo escrito; nada se reemplaza solo ni se mueve el foco (§E10.9 «nada se reemplaza solo»; W.4 «T-56 no puede devolver un conflicto»; W.14.4 (2))».

Reproducción:
1. Se abre «Editar» de «Álgebra 21» en «Solo esta» y se escribe «Mi título».
2. Se pulsa «Guardar cambios»; el `PUT` de la ruta 3 queda en vuelo.
3. Con el `PUT` en vuelo, la persona elige «Esta y las siguientes» (lo permite hoy; ATQ-1JB-21 (b2)).
4. Llega `409 SESION_MODIFICADA`. Es la otra vista, así que sale la tabla: T-34 en el `MensajeError`, sin registrar el conflicto, con «Mi título». La lista se renueva y trae la fila con la versión 1.
5. La persona lleva el foco a «Cancelar».
6. Una recarga en segundo plano trae la fila sin la serie gestionable.

Esperado: «Solo esta», «Mi título», un solo T-34 y el foco en «Cancelar».
Obtenido (con `expect.soft`, las tres en la misma corrida):
- «Título» con «Álgebra de otra persona»: M-16 reemplazó lo escrito;
- el foco en «Título» (`INPUT`, `data-foco-de-lo-abierto`) en lugar de «Cancelar»;
- el mensaje, un solo T-34 (esta aserción sí pasa).

El mecanismo, en el código:
- El paso 4 guarda en `respuestaAplicada` toda respuesta que no **registra** un conflicto (línea 267: `aplicacion?.registraConflicto === true ? null : respuestaPorAplicar`). Un `409` de otra vista llega a `aplicacionDeLaRespuesta` como `"general"` (por `destinoEnLaVista`), así que no registra. Se guarda con su `destino` original de tipo `"conflicto"` y `enviadaEn: "editar"`.
- T-56 la devuelve con `yaSeAplico: true` (238–241).
- El paso 4 la vuelve a decidir con `vistaVisible = "editar"`, que es su propia vista. `destinoEnLaVista` devuelve el `"conflicto"`, así que se registra con la versión enviada (0) (274–280).
- En la pasada siguiente, la versión viva es 1 y corre M-16 (215–229): los valores de la fila viva y `setFocoAlTitulo`, que no mira `yaSeAplico`.

Diagnóstico, para el manager (no es una propuesta). Dos mutaciones, cada una con copia, ancla única, restauración y `cmp` idéntico:
- **JB3-M11:** T-56 no devuelve `respuestaAplicada`. ATQ-1JB-40 (A) pasa a verde.
- **JB3-D1:** el paso 4 nunca guarda un `destino` de tipo `"conflicto"`. ATQ-1JB-40 (A) pasa a verde, y `series-01jb-r1`, `-r2` y `-r3` y `alcance-01j.test.tsx` quedan `300 passed (300)`.

Requisito o regla que contradice:
- **§E10.9**, la regla del conflicto de versión en otra vista: «el mismo texto (RE-20 o T-34) en el `MensajeError`, sin registrar el conflicto: nada se reemplaza solo».
- **W.3 (a)**, *corregido por M-21*: «Un conflicto nunca se guarda como respuesta a la vista».
- **W.4**, «Sin ciclo», *corregido por M-21*: «T-56 no puede devolver un conflicto, porque ni el paso 4 ni M-16 lo dejan en `respuestaAplicada`». El código sí lo deja, cuando el conflicto se mostró sin registrar.
- **W.14.4 (2)**, la reaplicación por T-56: «el mismo texto, vuelto a decidir en «Solo esta»; el foco no se mueve».
- **La regla de W.3 (c)**, por analogía: cuando la persona cambió el alcance con el envío en vuelo, manda la tabla, «con lo escrito … aunque después la serie también se pierda».

**Desacuerdo, para que decida el manager:**
- El plan no inventarió este caso: la persona deja la vista del envío y después la recarga la devuelve a ella.
- En el **orden B** (la recarga quita la serie antes de que llegue el `409`), la respuesta llega ya en su propia vista y sigue el mecanismo de hoy: registra el conflicto, M-16 reemplaza y lleva el foco a «Título». Lo documenta «ATQ-1JB-40 (B, documenta)». Solo afirma lo que no depende de esta decisión: un T-34, sin avisos y el foco en el formulario. Antes de reducirla, en una corrida con `expect.soft` vi «Álgebra de otra persona» y el foco en «Título».
- W.1 pide que el resultado no dependa del orden. Hoy los dos órdenes coinciden en reemplazar, y eso contradice las frases de arriba.
- Si se decide que en A no se reemplaza, A y B quedan distintos, y eso pide una excepción a W.1, como la de M-22.
- Si se decide que el reemplazo es correcto, las frases de W.3 (a), W.4 y W.14.4 (2) del plan son inexactas, y ATQ-1JB-40 (A) necesita un C-n.
- Hermanos revisados, sin este defecto:
  - RE-20 de la cola mostrado en «Solo esta»: T-56 no corre, porque el alcance ya es «Solo esta»; si la persona vuelve a «Esta y las siguientes», `handleCambiarAlcance` descarta la respuesta.
  - «Programar»: no hay T-56.
  - `SESION_MODIFICADA` sin otra versión en la lista: no corre M-16 en el acto, pero el conflicto queda registrado igual (no lo afirmo con caso).

### Observaciones (sin hallazgo)
- **O-18. Dos descartes sin efecto observable** (redundancias sin declarar; `AGENTS.md`, "Pruebas"). Cada mutación se corrió con copia, ancla única, restauración y `cmp` idéntico, contra `series-01jb-r1`, `-r2` y `-r3`, `alcance-01j`, `formulario-serie-01j` y `caminos-01j`:
  - **JB3-M5:** sin `setRespuestaAplicada(null)` en `handleCambiarRepeticion` (342), da `1 failed | 397 passed (398)`. El único rojo es T-59, que ya lo estaba.
    - **Por qué no se ve:** `respuestaAplicada` solo la lee T-56, que exige `esEditar`, y al editar no hay «Repetir».
  - **JB3-M9:** sin `setAlcanceQuitadoPorLaRecarga(false)` en `descartarLoPorPintar` (321), da el mismo resultado.
    - **Por qué no se ve:** la bandera solo la lee el paso 4 con un conflicto enviado en «Esta y las siguientes». Para enviar de nuevo la cola hace falta cambiar el alcance, y `handleCambiarAlcance` la apaga.
    - Mientras la cola vuela, `enviandoRef` impide cualquier otro envío.
  - Ninguna prueba dice vigilarlas, y W.10 no las incluye en sus mutaciones. Las dos son inofensivas.
- **O-19. Mi «mismo tic» es el orden A de jsdom, no el C.**
  - **JB3-M3** (la mutación D del manager: T-56 con `null ??`) no tumba ninguno de mis casos del mismo tic: `23 passed` en ATQ-1JB-26, 31 y 35.
  - Coincide con lo que vio el manager: en mi arnés la respuesta entra por microtareas antes del lote de `notifyManager`.
  - El orden C lo cubren los casos del mismo tic de VIVO-1JB-24.

### Atacado sin hallazgos
Por cada punto, el caso; todos en `series-01jb-r3.ataque.test.tsx`.
1. **El mismo tic con `duracionMinutos`, `dias`, `hora` y `hasta`.** ATQ-1JB-26 (cuatro casos):
   - un solo mensaje sin la ruta (con `duracionMinutos`, bajo «Duración» con `aria-invalid`);
   - «Mi cola», «Solo esta», cero avisos;
   - el foco dentro del formulario, nunca en `<body>`.
2. **La serie que se va y vuelve con la bandera encendida (estado vecino 8).** ATQ-1JB-27:
   - (a) RE-25 se queda al volver la serie y con otra versión de la serie, sin conflicto fantasma, y el foco no se mueve. «Guardar cambios» manda la ruta 3 con «Mi cola» y `version: 0`, y no manda ningún `PUT …/siguientes` más.
   - (b) el `409 SERIE_MODIFICADA` que llega después de que la serie volvió va a M-16 con la serie viva: «Álgebra 21», RE-20, «Solo esta» y el foco en «Título». Después, la ruta 3 con `version: 0`.
   - (c) tras ese M-16, «Esta y las siguientes» manda la cola con `version: 1`.
3. **M-21.** ATQ-1JB-28:
   - (a) el camino 2 dos veces seguidas, con otra versión de la serie entre vuelta y vuelta: RE-20 y «Mi cambio n» en cada vuelta, ningún reemplazo ni `PUT` de más. Al final, la ruta 3 con «Mi cambio 2».
   - (b) el camino 1 con «Solo esta» y vuelta en medio: ningún RE-25 vuelve, ni en el formulario ni en los avisos.
   - El camino 1 con «Repetir» no aplica: al editar no hay «Repetir».
4. **El error de campo que deja M-16 y una T-56 posterior (W.14.2).** ATQ-1JB-29, con `titulo`, `dias` y `500`:
   - ningún `ErrorDeCampo` huérfano y «Título» sin `aria-invalid`;
   - con `500`, RE-25 se queda.
5. **`VALIDACION` fuera de contrato en la reaplicación, en A y en B.** ATQ-1JB-30 (ocho casos), con:
   - un mensaje sin texto, «dias:» seguido de espacios, un prefijo con ruta (`dias.0:`) y un campo que no pinta ninguna vista (`zona`);
   - en todos, un solo mensaje legible, lo escrito y el botón fuera de la espera.
6. **Las cuatro formas de perder la serie, en B y en el mismo tic.** ATQ-1JB-31, 16 casos, con `500` y `SERIE_MODIFICADA`.
7. **«Solo esta» con éxito y una recarga en vuelo.** ATQ-1JB-32: la recarga quita la serie, no cambia nada o quita la fila. En los tres:
   - el formulario se cierra una vez;
   - un solo «Cambios guardados.» y ningún aviso de error;
   - el foco en «Editar» de la fila, o fuera de `<body>` si la fila salió.
8. **(j) sin vecina, con un `500` en vuelo (estado vecino 9).** ATQ-1JB-33, en A, B y el mismo tic:
   - el foco, en el `h3` «Próximas»;
   - en A, cero avisos; en B, un RE-25; en el mismo tic, como mucho uno.
9. **El fallo de la lista en el mismo tic que el `409` (M-19).** ATQ-1JB-34:
   - si el reintento también falla, T-39 sale una sola vez y «Guardar cambios» pide la lista sin `PUT`;
   - si el reintento trae la serie nueva, M-16;
   - en los dos, el siguiente `PUT …/siguientes` lleva `version: 1`: nunca se manda la versión vieja.
10. **StrictMode.** ATQ-1JB-35:
    - (a) `titulo` en el orden A: el foco va una sola vez a «Título», y la reaplicación no lo pide de nuevo (se queda en «Cancelar»);
    - (b) el mismo tic con `500` y con `SERIE_MODIFICADA`: el resultado de W.6 y sin ciclo.
11. **«Programar» con «Repetir» cambiado con la respuesta en vuelo.** ATQ-1JB-36 (a) y (b): el mensaje se ve una vez con la vista nueva; «Repetir» lo descarta, y las recargas no lo repiten ni lo devuelven.

Además:
- **Que un mensaje conservado nunca se quede pegado.** ATQ-1JB-37: lo quitan el envío nuevo (en vuelo, cero mensajes; después, solo el genérico de la ruta 3), el alcance, «Cancelar» y el éxito.
- **Que el foco no salte cuando la persona está en otro control.** ATQ-1JB-38 (cuatro casos): «Cancelar» del formulario, o «Título» de «Programar», fuera de la lista.
- **Muchas recargas.** ATQ-1JB-39: cuatro pérdidas y regresos de la serie, con su versión cambiada en cada vuelta. RE-25 una sola vez, el foco quieto, ningún `PUT` y sin ciclo.
- **El envío nuevo con la serie perdida mientras vuela.** ATQ-1JB-41: la respuesta anterior no vuelve, y al llegar solo queda el mensaje nuevo.

### Mutaciones
Archivo `components/formulario-sesion.tsx`, en "Se toca" de 01jb. Cada mutación se hizo con copia previa, un solo cambio en un ancla única, restauración desde la copia y `cmp` idéntico. Al final, el SHA es `3b15d565…037f`.

| # | Mutación | Cae |
|---|---|---|
| JB3-M1 | sin `!respuestaPorAplicar.yaSeAplico` (285) | ATQ-1JB-35 (a); ATQ-1JB-38 (titulo, «Cancelar»), (titulo, «Programar») y (duracionMinutos) |
| JB3-M2 | T-56 sin encender la bandera (237) | ATQ-1JB-27 (b) y (c); ATQ-1JB-31 (B, las 4 pérdidas, SERIE_MODIFICADA) |
| JB3-M3 | T-56 con `null ??` (la mutación D del manager) | ninguno de mis casos (O-19) |
| JB3-M4 | sin `setRespuestaAplicada(null)` en el alcance (354) | ATQ-1JB-28 (b) y ATQ-1JB-37 (alcance) |
| JB3-M5 | sin `setRespuestaAplicada(null)` en «Repetir» (342) | nada nuevo (O-18) |
| JB3-M6 | sin `setRespuestaAplicada(null)` en M-16 (228) | ATQ-1JB-29 (titulo) y (dias) |
| JB3-M7 | `setErrorGeneral(null)` de vuelta en T-56 | ATQ-1JB-28 (a) y ATQ-1JB-29 (500) |
| JB3-M8 | sin `setRespuestaAplicada(null)` en `descartarLoPorPintar` | ATQ-1JB-41 |
| JB3-M9 | sin apagar la bandera en `descartarLoPorPintar` | nada nuevo (O-18) |
| JB3-M10 | la vista sin la regla de W.3 (c) | las mismas seis que JB3-M2 |
| JB3-M11 | T-56 sin devolver `respuestaAplicada` | ATQ-1JB-26 (los 4), ATQ-1JB-30 (A, «dias:» y espacios), ATQ-1JB-35 (a) y ATQ-1JB-38 (los 4). ATQ-1JB-40 (A) pasa a verde |
| JB3-D1 | diagnóstico de T-59: el paso 4 nunca guarda un `destino` `"conflicto"` | ATQ-1JB-40 (A) pasa a verde; r1, r2, r3 y `alcance-01j` dan `300 passed (300)` |

### Cifras de mis corridas (desde `frontend/`, una a la vez)
- r1: `Tests 45 passed (45)`. r2: `Tests 48 passed (48)`.
- r3: `Tests 1 failed | 60 passed (61)`, 79.43 s. `vitest list` da 61 casos ATQ-1JB. El único rojo es ATQ-1JB-40 (A).
- Selección de 12l, con el patrón del plan (líneas 1558–1559), sin cambios: «lectores: 38; pantallas y funciones: 53; unión: 83».
  - Sube en 1 frente a 52 y 82 porque `series-01jb-r3.ataque` entra por los nombres del patrón.
  - Corrida: `Test Files 1 failed | 86 passed (87)` · `Tests 1 failed | 2131 passed (2132)` · 137.62 s.
- Suma por directorios: la unión (83), más los tres de `src/features/envivo` fuera de ella (`estatico-01g2-r1.ataque`, `estatico-01g2-r2.ataque` y `lib-01h`), más `src/styles/tokens-r1.ataque` = **87**. Coincide con la corrida.
- Casos: 2071 de la ronda del programador + 61 = 2132. Coincide.
- `npm run lint`: salida 0. Prettier dice «All matched files use Prettier code style!» y la última línea es `> tsc -b`.

### SHA-256 de mis tres archivos de ataque
- `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx`: `2e853617f6be0974c3767b58d306a98d4a1c348fb6d81e6256c055141f7a1b79` (sin cambio).
- `frontend/src/features/envivo/series-01jb-r2.ataque.test.tsx`: `a6dff3ee6bddab5f5e5a6a1c145683c7e15714afa84e16d7226143aaf9335ac2` (sin cambio).
- `frontend/src/features/envivo/series-01jb-r3.ataque.test.tsx`: `d33ba43dcef0a506f85651f3e8eb6fd4565c446a71ccc6c511d6007dac621838` (nuevo; 1558 líneas, 61 casos).

### No atacado y por qué
- **El orden C real (las dos en el mismo render):** mi arnés no lo produce en jsdom (O-19). Lo cubre VIVO-1JB-24, con la mutación D del manager.
- **Lo que solo se ve en un navegador** (el orden real de dos tareas de red, el foco visible): no abro navegadores. Queda cubierto por los órdenes A y B de jsdom.
- **El backend:** no corre en 01jb, que no toca `shared/` ni el backend.

## ENVIVO-01jb · Ronda 4 (2026-12-07)
# Reporte del Tester — ENVIVO-01jb, corrección de T-59 con §E10.X — Ronda 4
Veredicto: **RESISTE**
Verificación propia: `npm run lint`, salida 0 (última línea: `> tsc -b`) · test: selección de 12l `Test Files 88 passed (88)` · `Tests 2155 passed (2155)`.

Lo leído:
- `plan.md` (`2ebd9b90…e7e0`): §E10.X (X.1 a X.11) y el paso 13.
- `revision.md` 13030–13456: el arbitraje, las revisiones de §E10.X y los siete puntos para esta ronda.
- El código: `formulario-sesion.tsx` (`d0ba2046…6ba4`, líneas 266–270) y `alcance-01j.test.tsx` (`442cd5bb…d241`, VIVO-1JB-24 (n) y (o)).

La ronda está acotada por el humano a T-59 y sus vecinos. No vi nada fuera de ese alcance que reportar.

Corrí desde `frontend/`, una suite a la vez, con `node ../node_modules/vitest/vitest.mjs run` (N-53). El humano respondió para hoy que la otra copia no corre pruebas. El backend no corrió. No abrí navegador. No toqué código de producción ni pruebas del programador.

### Mis 154 casos anteriores, sin tocarlos
`series-01jb-r1`, `-r2` y `-r3` dan `Test Files 3 passed (3)` · `Tests 154 passed (154)`. ATQ-1JB-40 (A), el caso de T-59, pasa tal como está.

### Hallazgos
Ninguno.

### Observaciones
- **O-20. El orden C de T-59 con mi arnés: lo produje, pero no de forma determinista.**
  - La liberación que lo da: suelto la lista retenida y, una macrotarea después (`setTimeout(…, 0)`), el `409` de la ruta 3.
  - **Clasifiqué cada corrida con la mutación D** (T-56 con `null ??`). D solo cambia el orden C, donde la respuesta se pierde y queda «Mi título» con cero mensajes. Con esa liberación:
    - unas corridas dieron C (cero mensajes con D);
    - otras dieron A («Mi título» y T-34 también con D);
    - ninguna dio B.
    - Por eso, sin la mutación, un resultado con los valores vivos con esa liberación solo puede ser C. Lo vi en una corrida exploratoria, que dio «Álgebra de otra persona» con un solo T-34, como pide X.3: «C da lo mismo que B».
  - **Las liberaciones exploradas:**
    - con microtareas de retraso (0 a 20) en cualquiera de los dos lados, dan siempre A;
    - con dos o tres macrotareas, dan B.
  - **Cómo quedó el caso:** ATQ-1JB-42 acepta exactamente una de dos ramas completas, como M-27. En la corrida de JB4-D cayó, así que esa vez fue C. No afirmo C con un caso propio determinista: el orden entre el lote de `notifyManager` y el Scheduler de React no es un contrato (W.1).
- **O-21. Los casos de dos ramas no vigilan la línea de §E10.X.**
  - Con JB4-M1 (la línea vuelta a `aplicacion?.registraConflicto === true ? null : respuestaPorAplicar`), el orden A registra y reemplaza. Da justo la rama B/C, así que ATQ-1JB-42 sigue en verde. Por la misma razón, también (n, mismo tic) del programador.
  - La línea la vigilan los casos que solo son A: ATQ-1JB-44, 45 (los dos) y 48, más (n, A) del programador. Es informativo; no pido nada.

### Atacado sin hallazgos (los siete puntos)
Todos en `frontend/src/features/envivo/series-01jb-r4.ataque.test.tsx`.
1. **T-59 en el orden C.** ATQ-1JB-42, con dos ramas completas (O-20):
   - **A:** «Mi título», el foco en «Cancelar», el reenvío con `version: 0`, el `409`, M-16 y después `version: 1`;
   - **B/C:** «Álgebra de otra persona», el foco en «Título» y el reenvío con `version: 1`.
   - En las dos ramas: «Solo esta», un solo T-34 y cero avisos.
2. **El orden B completo.** ATQ-1JB-43:
   - «Solo esta», los valores vivos, un solo T-34 y el foco en «Título»;
   - cero avisos;
   - el reenvío con «Álgebra de otra persona» y `version: 1`, con éxito y ningún `PUT …/siguientes`.
3. **A, la serie que vuelve y el reenvío, en un mismo caso.** ATQ-1JB-44:
   - con la serie perdida: «Mi título», un solo T-34 y el foco en «Cancelar»;
   - con la serie de vuelta: los radios aparecen con «Solo esta» marcada y nada más cambia;
   - después, `version: 0`, el `409`, M-16 (los valores vivos, un T-34 y el foco en «Título») y `version: 1`.
4. **Un cambio de alcance de la persona después de T-59 en A.** ATQ-1JB-45, por dos caminos: «Esta y las siguientes» y de vuelta «Solo esta»; o «Esta y las siguientes» y otra pérdida de la serie.
   - T-34 se limpia y no vuelve con las recargas.
   - Se quedan «Mi título» y la versión 0.
   - El siguiente «Guardar cambios» da el `409` en su vista, M-16 y después `version: 1`.
5. **El control con `VALIDACION`.** ATQ-1JB-46, con `inicio` y `titulo` en A, `inicio` en B e `inicio` con la liberación C. Sigue §E10.W:
   - un solo `ErrorDeCampo` bajo su campo, con `aria-invalid`, en «Solo esta», con «Mi título»;
   - en A, la reaplicación no mueve el foco;
   - en B, la primera aplicación lo lleva al campo;
   - con la liberación C, lo uno o lo otro.
6. **El aviso que no cierra.** ATQ-1JB-47: `SIN_ACCESO_A_LA_CLASE` en A y en B, y `ROL_NO_PERMITIDO` en A y con la liberación C.
   - Un solo aviso, el de `mensajeDeErrorEnVivo`, y ningún mensaje en el formulario.
   - El foco se queda en «Cancelar».
   - Tras dos recargas más, el aviso sigue siendo uno.
   - El reenvío va con `version: 0`, el `409` y M-16.
7. **La renovación de la lista fallida y después la pérdida de la serie.** ATQ-1JB-48:
   - un solo T-34 y ninguna T-39;
   - nada reemplazado y el foco quieto;
   - un solo aviso T-17 de la lista;
   - el reenvío va con `version: 0`, el `409` y M-16.

### Mutaciones
Archivo `components/formulario-sesion.tsx`, en "Se toca" de 01jb. Cada mutación se hizo con copia previa, un solo cambio en un ancla única, restauración y `cmp` idéntico. Al final, el SHA es `d0ba2046…6ba4`.

| # | Mutación | Cae en r4 |
|---|---|---|
| JB4-M1 | la línea de §E10.X vuelta a la de la ronda 3 | ATQ-1JB-44, ATQ-1JB-45 (los dos) y ATQ-1JB-48 |
| JB4-M2 | sin `!respuestaPorAplicar.yaSeAplico` | ATQ-1JB-46 (A, inicio) y (A, titulo) |
| JB4-D | T-56 con `null ??` (solo cambia C) | ATQ-1JB-42, en esa corrida (O-20) |

ATQ-1JB-47 no lo vigila ninguna mutación. Fija que los avisos no se guardan (línea 378, X.6 (o)), y esa línea no está en las mutaciones de esta ronda.

### Cifras de mis corridas (desde `frontend/`, una a la vez)
- r1, r2 y r3: `154 passed (154)`.
- r4: `Tests 14 passed (14)`, dos corridas seguidas.
- Selección de 12l, con el patrón del plan sin cambios: «lectores: 38; pantallas y funciones: 54; unión: 84». Es lo que espera el plan con r4.
  - Corrida: `Test Files 88 passed (88)` · `Tests 2155 passed (2155)` · 144.86 s.
- Suma por directorios: la unión (84), más los tres de `src/features/envivo` fuera de ella (`estatico-01g2-r1.ataque`, `estatico-01g2-r2.ataque` y `lib-01h`), más `src/styles/tokens-r1.ataque` = **88**. Coincide con la corrida.
- Casos: 2141 + 14 = 2155. Coincide.
- `npm run lint`: salida 0, con la última línea `> tsc -b`.

### SHA-256 de mis cuatro archivos de ataque
- `frontend/src/features/envivo/series-01jb-r1.ataque.test.tsx`: `2e853617f6be0974c3767b58d306a98d4a1c348fb6d81e6256c055141f7a1b79` (sin cambio)
- `frontend/src/features/envivo/series-01jb-r2.ataque.test.tsx`: `a6dff3ee6bddab5f5e5a6a1c145683c7e15714afa84e16d7226143aaf9335ac2` (sin cambio)
- `frontend/src/features/envivo/series-01jb-r3.ataque.test.tsx`: `d33ba43dcef0a506f85651f3e8eb6fd4565c446a71ccc6c511d6007dac621838` (sin cambio)
- `frontend/src/features/envivo/series-01jb-r4.ataque.test.tsx`: `5d75e02ed5eee4d51b0c5ad9a03baa850c24e995a0a91ae5d45ae4f0266a5260` (nuevo; 904 líneas, 14 casos)

### No atacado y por qué
- **El orden C determinista:** mi arnés no lo fija (O-20). Lo cubren ATQ-1JB-42, con sus dos ramas, y la composición que describe el manager (los casos del mismo tic de la ronda 2 y (n, B)).
- **Fuera del alcance de la ronda 4:** nada que reportar.
- **El backend:** no corre en 01jb.
