# Revisión del Manager — N-58 · la sala de prueba que invita al administrador — plan
Veredicto: CAMBIOS REQUERIDOS (dos correcciones de texto en el plan; el diseño queda aprobado)
Verificación propia: modo plan, sin `lint`, `test` ni `build` (por instrucción: sin suites ni Docker en esta revisión). Todo lo de abajo sale de `grep`/`rg` y de leer el código en `c5bdb22` (mismo árbol que `074c316`).

## Problemas que bloquean
### M-01 — El bloque de la selección, en Git Bash, da 10 archivos en lugar de 44 y la guarda no lo ve
Dónde: plan, "Selección de cada ronda", línea 90 (el primer `rg`) y línea 91 (la guarda).
Lo corrí tal cual desde `backend/`:
- El primer `rg` no lleva `MSYS_NO_PATHCONV=1`. Git Bash convierte `--path-separator /` en `C:/Program Files/Git/` y `rg` termina con `error parsing flag --path-separator`. Los 41 archivos que importan `ayudas-envivo` desaparecen de la lista sin que nada lo avise. Quedan solo 10 archivos (las 9 víctimas más `higiene`).
- La guarda `[ -n "$SEL" ]` no puede fallar nunca: el `echo test/higiene-de-pruebas…` siempre aporta una línea.
- Con `MSYS_NO_PATHCONV=1` en el primer `rg`, la cifra es la del plan: **44** (41 + 2 que no importan la ayuda, `sesiones-y-cadena.ataque` y `lecturas-fx-r1.ataque`, + `higiene`).

Por qué importa: la ronda correría sin los 16 archivos que llaman a `crearSalaDePrueba`, que es justo el camino que cambia. Además, la guarda de lista no vacía que pide `AGENTS.md` ("Suites por ronda") quedaría solo de adorno.
Qué se espera: un bloque que, copiado en Git Bash, dé 44. Además, una guarda que falle si cualquiera de las dos búsquedas sale vacía o con error, y no solo si sale vacía la unión. Por ejemplo, `MSYS_NO_PATHCONV=1` en los dos `rg` (o exportado una vez), cada parte guardada en su variable y comprobada por separado.

### M-02 — SA-1 anuncia un resultado que no es el que da el código
Dónde: plan, "Mutaciones", SA-1 (línea 69) y R-2.
Con la mutación, `comprobarInvitados` deja pasar al administrador. Pero `editarSala` lee la sala editada **dentro de la misma transacción** (`leerSalaCon(tx, …)`, `salas.ts:385`). Esa lectura pasa por `aSala` → `comoRolDeInvitado`, que lanza. Resultado: la respuesta es **500 `ERROR_INTERNO`**, no 200, y la transacción se revierte, así que no se confirma nada. N58-01 sí cae, que es lo que importa, pero por otra cifra.
Por qué importa: el programador reporta las mutaciones contra lo que dice el plan. Una cifra distinta lo lleva a una PARADA o a un "cayó, pero no como se esperaba" que confunde al humano.
Qué se espera: SA-1 debe decir «debe caer: 500 en lugar de 400; la transacción se revierte y no queda la sala». Hay que quitar de SA-1 la frase «la edición confirma una sala que invita al admin» y, de R-2, a SA-1 (R-2 queda solo para M-3).

## Problemas que no bloquean
- **N-01 — Una línea de `conSalaQueSeRevierte` no tiene quién la vigile.** «Si no hubo resultado, lanza» no se alcanza: `revertir` solo se lanza después de guardar el resultado de `leer`. Ninguna mutación la puede tumbar. Si el resultado se marca por `=== undefined`, un `leer` que devuelve `undefined` daría un falso error. Lo que se espera es una de dos:
  - un diseño sin esa línea (por ejemplo, que `revertir` lleve el valor y el `catch` lo saque);
  - o que el plan la declare como estrechamiento de tipo, sin caso, y marque el resultado con una bandera y no por `undefined`.

  Las demás líneas nuevas sí tienen quien las vigile:
  - la guarda: N58-03 con M-3;
  - el `throw revertir`: N58-02 con M-4;
  - el `catch` que solo traga lo suyo: N58-04;
  - la creación de la sala dentro de la transacción: N58-02 («dentro, 1»);
  - `datosDeSalaDePrueba`: los 16 archivos que llaman a la ayuda.

  La rama «`usuarioIds` vacío ⇒ no consultar» es una mutación equivalente (un `IN ()` vacío cuenta 0); basta con decirlo.

## Detalles menores
- Inventario 7: el `rg` da **29** líneas, no 28. La conclusión no cambia: ninguna lee `backend/test` y `src` no cambia. La cifra se corrige en la enmienda.

## Lo que verifiqué y está bien
- **Alcance (punto 1):** solo 4 archivos de `backend/test` y nada de `src`, `shared/`, `frontend/`, `infra/` ni `prisma/`. Ningún cambio de comportamiento y solo N-58; el resto de la limpieza queda fuera de forma explícita. Cumple la decisión del humano del 2026-12-10.
- **Premisas (punto 2):**
  - **S-1:** `aSala` (`salas.ts:135-158`) llama a `comoRolDeInvitado` por cada persona. `listarSalas` (`:491-501`) toma toda sala con `claseId: null`, sin ventana.
  - **S-2:** los únicos escritores de invitaciones son `ayudas-envivo.ts:278` y `migracion-envivo-01:210,214`, que es una sesión de clase.
  - **S-3:** `rg "usuarioIds:.*admin"` da exactamente las 3 líneas que nombra el plan.
  - **Un solo administrador:** hay un índice de administrador único (`admin-unico.*`), así que la guarda por `rol: "admin"` equivale a «es el administrador».
  - **La otra conexión de N58-02 es válida:** `PrismaPg` usa un pool de `pg` (10 conexiones por omisión, sin límite en la configuración de pruebas). La transacción interactiva retiene una conexión y `obtenerDb()` toma otra. Por MVCC, la lectura no se bloquea; ya hay precedentes en `ayudas-concurrencia.ts`.
  - **La misma sentencia que la entrada:** `contarGrupoDeLaSala(salaId, ejecutor: Ejecutor = obtenerDb())` (`proximas.ts:85-95`) acepta la transacción. La entrada la llama sin transacción (`handlers/envivo/salas.ts:170,183`), con la misma sentencia.
  - **Las cifras no cambian:** el administrador entra como moderador por su relación (`rolEnLaSala`: `relacion === "admin"`), no por estar invitado. La sentencia ya lo excluía. VIVO-1D2A-03 (total 3, cupo 6) y ATQ-1D2A-05c (cupo 6) quedan igual; `adminId` sigue en `creadoPor`.
  - **R-1:** en `src`, los bloqueos sobre `usuarios` son `FOR SHARE` o `FOR NO KEY UPDATE`, compatibles con el `FOR KEY SHARE` de la llave foránea.
- **Anclas (punto 3), con `grep -c -F`:**
  - C-1: ancla 1, ancla 2 y ancla 3, **1** cada una.
  - VIVO-1D2A-03: la línea `:285` y el título `:254`, **1** cada una.
  - SA-1 (`salas.ts:200`): **1**.
  - SA-2 (`proximas.ts:83`, con la comilla invertida final): **1**.
- **Mutaciones (punto 4):**
  - SA-2: el administrador invitado cuenta y da 2 en lugar de 1; N58-02 cae.
  - M-3: N58-03 deja de lanzar y cae.
  - M-4: la sala se confirma; N58-02 cae en «fuera, 0».
  - SA-1 cae, pero con otra cifra (M-02).
- **Selección (punto 5):** con la corrección de M-01 da 44 y cubre a los 16 archivos que llaman a `crearSalaDePrueba` y a las 9 víctimas de la lista. No falta ninguno de los que ejercitan la edición o la lista de salas. El único archivo con salas que queda fuera es `guarda-sala.integracion.test.ts`, que prueba la guarda de rutas con apps sueltas: no lista salas ni usa la ayuda, así que no hace falta.
- **Inventarios y lista cerrada (punto 6):**
  - Son 50 pruebas que leen el código, y solo `higiene` recorre `backend/test`, en busca de `LOCK TABLE`. La regla del `$transaction` único mira solo `src`, así que `conSalaQueSeRevierte` no la rompe.
  - La lista cerrada (solo VIVO-1D2A-03) es correcta. C-1 lo aplica el tester antes del paso 2, con PARADA si falta.
  - N58-01 no se solapa con nada que ya exista: ATQ-VIVO-C04 y VIVO-1C35b fijan la llamada de la edición a `comprobarInvitados` por clases, no el filtro de rol.
- **Carril (punto 7):** **normal**, confirmado. No toca middleware, auth, migraciones, `infra/` ni el estado de pago; el `*.ataque` va por un C-n del tester. Son 4 archivos: no hay corte.

## Desacuerdos arbitrados
Ninguno.

## Documentos a actualizar
- Al cerrar: la fila de N-58 en `docs/ESTADO.md`. Nada en `ARCHITECTURE*` ni en `DESIGN.md`.

## Para el humano
- **DH-1 — recomiendo (a).** La cláusula `u.rol <> 'admin'` pasa a vigilarse con la misma función que usa la entrada, dentro de una transacción que nunca se confirma. Lo que se pierde, «por HTTP» en vez de «por el adaptador», es mínimo: la entrada llama a esa misma función sin transformarla, y VIVO-1D2A-03 sigue vigilando todo lo demás del cupo por HTTP. (b) deja abierta la intermitencia; (c) deja la cláusula sin prueba.
- **SA-1 — recomiendo autorizarla**, ya con el resultado corregido (M-02). Prueba que N58-01 cae por el filtro de rol y no por otra razón. Es temporal y se comprueba con `git diff --quiet 074c316 -- backend/src/adapters/db/salas.ts`.
- **SA-2 — recomiendo autorizarla; es la más valiosa.** Después del cambio, N58-02 es la única prueba de que el grupo de una sala no cuenta a la administración, y SA-2 es lo único que demuestra que de verdad la vigila. Es temporal y se comprueba con `git diff --quiet 074c316 -- backend/src/adapters/db/proximas.ts`.

---

# Revisión del Manager — N-58 — verificación de la corrección del plan
Veredicto: APROBADO
Verificación propia: sin suites (instrucción del orquestador). Corrí el diff completo contra la copia y el bloque de la selección, solo hasta los conteos.

## Cotejo del diff
- La copia de antes tiene SHA-256 `e4d664e3…9707`, que coincide con `aprobacion.md`.
- `git diff --no-index` completo contra esa copia: cada hunk corresponde a una viñeta de «Correcciones tras la revisión del manager (2026-12-10)». Son estos:
  - `conSalaQueSeRevierte` (N-01);
  - SA-1 (M-02);
  - M-4 reescrita, más la nota de la mutación equivalente (N-01);
  - el inventario 7, de 28 a 29 líneas;
  - el bloque de la selección (M-01);
  - R-2 (M-02);
  - la sección final.
- No cambió nada más. Las anclas, N58-01 a N58-04, la lista cerrada, DH-1, SA-2 y los pasos quedan iguales.

## M-01 — cerrado
- El bloque, corrido tal cual desde `backend/` en Git Bash, da **41, 9 y 44**, y sale con 0.
- Cada guarda salta cuando debe:
  - Si se quita `MSYS_NO_PATHCONV`, `rg` falla por `--path-separator` y el bloque se detiene con «rg de ayudas-envivo falló o salió vacío: detente», salida 1.
  - Si la primera búsqueda no encuentra nada, `rg` sale con 1 y el bloque se detiene igual.
  - La segunda búsqueda tiene la misma forma, `VAR=$(rg …) || { …; exit 1; }`, así que se detiene en los mismos casos.
  - La guarda `[ -n … ]` queda como respaldo.

## M-02 — cerrado
- SA-1 dice ahora «500 en lugar de 400, nada confirmado», citando `leerSalaCon(tx, …)` en `salas.ts:385`, que es lo que da el código.
- R-2 queda para M-3 y M-4, las únicas dos mutaciones que confirman el dato.

## N-01 — cerrado
- `Revertida` es una clase local de cada llamada y lleva el valor. Ya no existe la rama «sin resultado», y un `leer` que devuelve `undefined` funciona.
- El `catch` solo traga su propia `Revertida`, por `instanceof` de la clase de esa llamada; cualquier otro error se propaga, y eso lo vigila N58-04.
- Prisma revierte y relanza el mismo error que lanzó el callback, sin envolverlo, así que el `instanceof` funciona.
- **M-4 en su forma nueva tumba N58-02.** Con `return (await leer(tx, sala)) as never`, el callback termina sin lanzar y Prisma confirma la transacción. Las aserciones de dentro siguen en verde: dentro de la transacción la invitación cuenta 1, el grupo cuenta 1, y la otra conexión aún no ve la sala. Pero la sala y sus invitaciones quedan guardadas, así que «fuera, 0» cae. Corre sola, como dice el plan.
- La rama de `usuarioIds` vacío queda declarada como mutación equivalente, que es lo que pedí.

## Lo que queda abierto
- Nada bloquea.
- Hay un detalle de uso, sin cambio en el plan: los `exit 1` del bloque cierran la terminal si se pega en una sesión interactiva. En la herramienta Bash de los agentes, cada llamada es un proceso nuevo, así que no afecta a la ronda.
- Las recomendaciones al humano no cambian: (a) en DH-1, y autorizar SA-1 y SA-2.

---

# Verificación del resumen — N-58 (subentrega única) — implementación
Resultado: **ACEPTADO**. El tester puede atacar.
Verificación propia, desde `backend/`, una corrida a la vez; antes de cada una, `docker ps` mostró solo `postgres:17.11-trixie` y `minio`.

## Mis cifras junto a las del resumen
| Qué | Resumen | Mi corrida |
|---|---|---|
| Bloque de la selección, literal del plan | 41 · 9 · 44 | 41 · 9 · 44 |
| `node ../node_modules/vitest/vitest.mjs run $SEL` | `Test Files  44 passed (44)` · `Tests  748 passed (748)` | `Test Files  44 passed (44)` · `Tests  748 passed (748)`, salida 0, ninguno saltado |
| `"statusCode":500` en el log | 0 | 0 |
| `npm run lint` | salida 0; `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` | salida 0; la misma última línea, con «All matched files use Prettier code style!» antes |
| `npm run build` | n/a | salida 0 (`tsc -p tsconfig.json`) |
| `git diff --stat 074c316 -- backend` | 4 archivos, 153 inserciones y 23 borrados | lo mismo |
| D-3 (los dos greps) | 5 líneas · 3 líneas | idénticas, línea por línea |
| SHA-256 de los 3 archivos y del `*.ataque` | `fbc27620…`, `a81b874a…`, `c30484ae…`, `05bcac8f…` | iguales |

## Pruebas requeridas
- N58-01 a N58-04 existen con el título exacto del resumen, en el archivo y el `describe` que dice.
- VIVO-1D2A-03 cambió solo en lo que manda la lista cerrada: el admin salió de `usuarioIds`, el título y el comentario cambiaron, y las aserciones siguen en 3 y 6.
- ATQ-1D2A-05c lleva el C-1 del tester. El programador no lo tocó: el hash es el mismo.
- Ninguna prueba termina sin aserción. Los `throw` de «Precondición» fallan, no retornan.
- La transacción de `conSalaQueSeRevierte` lleva `timeout: 10_000` y `maxWait: 5_000`.

## Diff contra el plan
- **`ayudas-envivo.ts`:** `datosDeSalaDePrueba`, la guarda y `conSalaQueSeRevierte` son las del plan corregido:
  - una `Revertida` local que lleva el valor;
  - un `catch` que solo la traga a ella;
  - sin registrar el id;
  - `Ejecutor` como tipo de `cliente.js`.
- **N58-01:** son los dos casos del plan. Cada uno lleva su título nuevo y `version: 0`, y comprueba las invitaciones, la versión, el título y el trabajo después de cada caso.
- **N58-02:** las tres aserciones de dentro, más «fuera, 0» para la sala y sus invitaciones.
- **N58-03:** comprueba el conteo por título y `idsSalas.length`.
- **N58-04:** el error ajeno se propaga y la sala no queda.
- **Las cinco desviaciones son aceptables:**
  1. El alias local del tipo de `data` evita importar el cliente generado (regla 1).
  2. `const sala` deja literal el ancla de M-4.
  3. El título único de N58-02 solo refuerza la prueba.
  4. El `prettier --write` se acotó a los tres archivos, que es más estrecho que el paquete.
  5. El `vitest list` solo confirma títulos.
- **Mutaciones:**
  - SA-1 y SA-2: `git diff --quiet 074c316 -- backend/src/adapters/db/salas.ts` y `… proximas.ts` dan 0 los dos. Las caídas que reporta el resumen (SA-1 con 500 en `:260`, SA-2 con «expected 2 to be 1» en `:706`) son las que anuncia el plan.
  - M-3 y M-4: no las repetí. Lo que reporta el resumen coincide con mi análisis del código.
- **Líneas sin caso:**
  - Solo las opciones `timeout` y `maxWait`. Son configuración, no conducta, y no las exijo.
  - La rama de `usuarioIds` vacío es equivalente, como declara el plan.
  - Lo demás tiene caso: `admins > 0` (M-3), el mensaje `/N-58/` (N58-03), `throw new Revertida` (M-4), `return error.valor` (N58-02 usa el valor devuelto) y `throw error` (N58-04).
- **«No se toca»:** `git diff --quiet 074c316 -- backend/src shared frontend infra backend/prisma` da 0. En `backend/`, solo los 4 archivos de «Se toca». Ninguna otra `*.ataque` cambió.

## Puntos para el tester
1. `conSalaQueSeRevierte` nunca confirma:
   - con un `leer` que tarda cerca del `timeout`, el P2028 tiene que propagarse y la sala no debe quedar;
   - con un `leer` que devuelve `undefined`;
   - con un `conSalaQueSeRevierte` anidado dentro de `leer`: la `Revertida` de la llamada interna no debe confundirse con la externa.
2. La guarda de `crearSalaDePrueba` no se esquiva:
   - el admin solo, repetido o al final de una lista larga;
   - su id en mayúsculas;
   - junto con `claseIds`.
3. N58-01 cae solo por el admin. N58-04 con el admin invitado no deja nada.
4. Opcional: la selección con un orden de archivos distinto (`--sequence.shuffle`). VIVO-1D2B-03 tiene que salir en verde. Lo que vale como prueba es D-1; esta corrida es solo de apoyo.

---

# Revisión del Manager — N-58 · la sala de prueba que invita al administrador — final
Veredicto: **APROBADO.** Nada bloquea el commit.
Verificación propia: lint 0 · build 0 · suite completa del backend 375 archivos y 4725 casos en verde · PA-07 limpia.

## 1. Corridas (desde `backend/`, una a la vez)
Antes de cada corrida, `docker ps` mostró solo `postgres:17.11-trixie` y `minio`. La otra copia de trabajo no corría suites (confirmado por el humano).

| Qué | Comando | Última línea | Salida |
|---|---|---|---|
| lint | `npm run lint` | `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` | 0 |
| build | `npm run build` | `> tsc -p tsconfig.json` | 0 |
| **Suite completa** | `node ../node_modules/vitest/vitest.mjs run` | **`Test Files  375 passed (375)` · `Tests  4725 passed (4725)`**, `Duration  284.38s` | 0 |

- **Contra el cierre de ENVIVO-01ja** (374 archivos y 4706 casos):
  - archivos: 375 = 374 + 1 (`n58-r1.ataque`);
  - casos: 4725 = 4706 + 19 (N58-01 a N58-04 y los 15 del tester).
  - El frontend no corrió porque no cambió.
- **N-58 en esta corrida:**
  - VIVO-1D2B-03 (`envivo-listas-01d2`) está en verde: los 375 archivos pasan.
  - Hay **0** respuestas `500` de las salas y **0** líneas con `comoRolDeInvitado` o «no es alumno ni maestro».
- **PA-07**, sobre la salida completa (`grep -a -c -F`):
  - `40P01` 0 · `deadlock detected` 0 · `could not serialize` 0 · `too many clients` 0 · `"23503"` 0 · `55P03` 0 · `maxWait` 0 · `Unable to start a transaction` 0;
  - `"Error no controlado"` 10 · `"code":"P2028"` 6 · respuestas `500`: 11.
  - Los atribuí por `pid` y `requestId`, buscando hacia atrás la línea con su `url`. Es el mismo inventario de 01d2a, 01d2b y 01ja.
  - **Los 6 `P2028`:**
    - el **control positivo** de `servicio-ocupado`, presente con sus tres rutas: `POST /api/auth/cambiar-contrasena` (`tx.sesion.findFirst`), `POST /api/auth/refrescar` (`tx.sesion.updateMany`) y `POST /api/clases/:id/publicaciones/:id/comentarios` (`$queryRawUnsafe`);
    - los dos de `cuentas-r3`: `POST /api/auth/login` (`tx.sesion.create`) y `POST /api/auth/restablecer` (`tx.tokenCuenta.updateMany`);
    - el de ATQ-1E2-09: `POST /api/clases/:id/publicaciones` (`tx.claseVinculada.findMany`).
  - **Los 10 «Error no controlado»**, todos del inventario:
    - 6 de `POST /api/auth/login` (los fallos simulados de la base);
    - 3 `ZodError` del almacén (`POST …/archivos`, `POST …/archivos/:id/descarga` y `GET …/publicaciones`);
    - 1 «boom» (`GET /api/prueba/error-comun`).
  - **Las 11 respuestas `500`:** las 10 de arriba y el `DELETE …/foros/:id/participaciones/:id` de FORO-01. Ninguna es de las salas.
  - Los dos casos de más de 10 s del tester (ATQ-N58-02g y 02h) no dejan líneas de `P2028` en el log: llaman a la ayuda directamente, no por la app.
  - **Limpia.**

## 2. El árbol y "No se toca" (contra `074c316`)
- **Lo que difiere en git** son 6 archivos modificados: los 4 de «Se toca» (`ayudas-envivo.ts`, `envivo-cupo-01d2.integracion.test.ts`, `envivo-salas.integracion.test.ts` y `cupo-01d2a-r1.ataque.test.ts`, este último con el C-1) y los dos del orquestador (`docs/ESTADO.md` y `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md`).
- **Lo nuevo:** `backend/test/n58-r1.ataque.test.ts` y la carpeta del encargo (`plan.md`, `aprobacion.md`, `resumen-programador.md`, `reporte-tester.md` y `revision.md`).
- `git diff --quiet 074c316 -- backend/src shared frontend infra backend/prisma` da 0.
- **Hashes:** son los mismos que coteja el orquestador: `fbc27620…0803`, `a81b874a…3632`, `c30484ae…9fe6`, `05bcac8f…6959` y `46ac5e6e…f799`.
- **Ninguna otra `*.ataque` cambió:** en `backend/` hay 148 en la base y 149 ahora.
- **Ajenos y sin rastrear, fuera del commit:** `.agents/`, `.claude/skills/` y `docs/trabajo/DEPLOY-investigacion-vps.md`.

## 3. Contra el plan y la definición de terminado
- **Se hizo lo planeado, solo lo planeado y todo lo planeado:**
  - (A) N58-01;
  - (B) los dos escenarios sin el administrador, más N58-02;
  - (C) la guarda y `conSalaQueSeRevierte`;
  - (D) D-1 a D-4, con D-4 confirmado en esta corrida.
- **Definición de terminado:**
  - cumple lo que el humano encargó para N-58 (2026-12-10);
  - capas y middleware: sin cambios en `src`;
  - `lint`, `build` y `test` en verde;
  - sin endpoint nuevo, migración ni configuración;
  - documentos: solo `docs/ESTADO.md` (punto 5).
- **Las reglas que no se rompen** no aplican, salvo higiene de pruebas: la nueva transacción de prueba lleva `timeout` y no hay `LOCK TABLE`; `higiene-de-pruebas` está en verde.

## 4. `n58-r1.ataque.test.ts` con la regla central del encargo
- **Ningún caso puede dejar confirmada una sala que invite a la administración.**
  - Cuando un caso necesita ese dato, lo crea solo dentro de `conSalaQueSeRevierte`: ATQ-N58-02a a 02f y 02i.
  - Los casos de 01a y 01b llaman a `crearSalaDePrueba` con la administración. La guarda los rechaza antes de escribir.
    - Si la guarda faltara, la sala quedaría registrada y la borraría el `afterAll`. Es justo la mutación M-A del tester, que se corre sola.
    - En 01b, con las tres formas del id (mayúsculas, sin guiones y entre llaves), la ayuda lanza y no queda sala: el caso lo afirma por título y por invitaciones. Si una forma pasara la guarda y llegara a escribir, el caso caería, y la sala, registrada, la borraría el `afterAll`.
  - ATQ-N58-02g y 02h invitan a un alumno, no a la administración.
- **ATQ-N58-04a comprueba por SQL, para toda la base**, que no haya ninguna invitación confirmada de una sala a una cuenta que no sea alumno ni maestro.
  - Hoy ningún archivo escribe ese dato, así que no es frágil.
  - Si un archivo futuro lo escribiera, caería. Es lo que pide N-58.
- **Toda prueba tiene aserción.** En 02h, el resultado de la ayuda no se afirma a propósito (O-01), pero la sala y la invitación sí.
- **Toda transacción lleva `timeout`:** las únicas son las de `conSalaQueSeRevierte` (10 s). ATQ-N58-02g y 02h llevan además un límite de 30 s por caso.

## 5. Desacuerdos arbitrados
**O-01 — `conSalaQueSeRevierte` resuelve normalmente cuando `leer` pasa el `timeout` sin volver a usar `tx`.** Decisión: **se queda como observación.** No pide otra vuelta del programador ni un comentario. Por qué:
- **El contrato de N-58 se cumple:** la sala nunca se confirma. Prisma ya revirtió por el tiempo agotado y ATQ-N58-02h lo fija.
- **El caso no se da en la práctica:** solo ocurre si `leer` tarda más de 10 s, y ningún uso se acerca (N58-02 tarda milisegundos).
- **Aun así, ningún resultado sale falso.** Si pasara en N58-02, las dos lecturas que usan `tx` fallarían, como en 02g. Una lectura de otra conexión daría 0, que también es lo cierto: la sala no está confirmada.

O-02 y O-03: las cifras de la selección (42, 10 y 45) y de D-3 cambian solo por el archivo del tester. Aceptadas.

## 6. Documentos a actualizar
Solo `docs/ESTADO.md` (los textos van abajo). No cambian `AGENTS.md`, `CLAUDE.md`, `ARCHITECTURE*`, `DESIGN.md` ni `backend/src/*/README.md`: no hay cambio de conducta, de comandos ni de decisiones. Las ayudas de prueba no están documentadas fuera de `docs/trabajo/`.

### 6.1 `docs/ESTADO.md`, sección 2
Ancla exacta (`grep -c -F` = 1):
```
**En curso: N-58 · la sala de prueba que invita al administrador** (solo pruebas del backend, sin cambios de comportamiento; carpeta `docs/trabajo/N58-sala-que-invita-al-administrador/`; rama propia desde `main` = `074c316`; plan aprobado por el manager el 2026-12-10, pendiente de la aprobación del humano; 4 archivos de `backend/test`, carril normal). **Siguen:** el `chore` de las skills, DOCS-06 (requisitos de exámenes) y EXAMENES.
```
Reemplazo:
```
**N-58 · la sala de prueba que invita al administrador, cerrada el 2026-12-10 con la revisión final del manager, APROBADO; confirmada con el commit de N-58** (solo pruebas del backend, sin cambios de comportamiento; rama `fix/n58-sala-que-invita-al-administrador` desde `main` = `074c316`; carpeta `docs/trabajo/N58-sala-que-invita-al-administrador/`; 4 archivos de `backend/test` y una `*.ataque` nueva; carril normal): ninguna prueba confirma ya una sala que invite a la administración (`crearSalaDePrueba` la rechaza antes de escribir; la única forma de invitarla es `conSalaQueSeRevierte`, una transacción que nunca se confirma), la edición de una sala con la administración invitada queda fijada en `400` (N58-01) y que el grupo de una sala no la cuente se vigila con `contarGrupoDeLaSala` dentro de esa transacción (N58-02; DH-1 (a)). Recorrido: plan devuelto una vez por el manager (M-01 y M-02; N-01); aprobado por el humano con SA-1 y SA-2; C-1 del tester en `cupo-01d2a-r1.ataque`; sin PARADA; r1 RESISTE (O-01 a O-03). Suite completa del manager: backend 375 archivos y 4725 casos; `lint` y `build` en verde; PA-07 limpia; VIVO-1D2B-03 en verde y ningún `500` de las salas. **Siguen:** el `chore` de las skills, DOCS-06 (requisitos de exámenes) y EXAMENES.
```

### 6.2 `docs/ESTADO.md`, sección 3 (la fila de N-58)
Ancla exacta, el inicio de la celda «Destino» (`grep -c -F` = 1):
```
| **Desde el 2026-12-10 (decisión del humano, Paso 0): sale de la limpieza final y se arregla ahora, y solo N-58
```
Reemplazo: se antepone el texto «hecho» y se conserva el resto de la celda tal cual.
```
| **Hecho en N-58 (2026-12-10, commit de N-58):** `crearSalaDePrueba` rechaza a la administración y `conSalaQueSeRevierte` es la única forma de invitarla, sin confirmar; VIVO-1D2A-03 y ATQ-1D2A-05c (C-1) ya no la invitan; N58-01 fija el `400` de la edición y N58-02 la exclusión del grupo; la suite completa del cierre, sin ningún `500` de las salas (`docs/trabajo/N58-sala-que-invita-al-administrador/revision.md`, «final»). **Desde el 2026-12-10 (decisión del humano, Paso 0): sale de la limpieza final y se arregla ahora, y solo N-58
```

### 6.3 `docs/ESTADO.md`, sección 1
**No procede ahora:** la sección 1 dice «Todos fusionados en `main` de `origin`», y N-58 solo tendrá commit en su rama. Cuando se fusione, se agrega esta fila al final de la tabla:
```
| N-58 · la sala de prueba que invita al administrador (solo pruebas del backend) | `fix/n58-sala-que-invita-al-administrador` | #<PR> (merge `<hash>`) | `docs/trabajo/N58-sala-que-invita-al-administrador/` |
```
La línea «Última actualización» la actualiza el orquestador, como siempre.

## 7. Commit
**Archivos** (todo lo demás queda fuera, en particular `.agents/`, `.claude/skills/` y `docs/trabajo/DEPLOY-investigacion-vps.md`):
```
backend/test/ayudas-envivo.ts
backend/test/cupo-01d2a-r1.ataque.test.ts
backend/test/envivo-cupo-01d2.integracion.test.ts
backend/test/envivo-salas.integracion.test.ts
backend/test/n58-r1.ataque.test.ts
docs/trabajo/N58-sala-que-invita-al-administrador/
docs/ESTADO.md
docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md
```
`docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md` es el registro del orquestador del PR #42 y de las decisiones del Paso 0 que originan N-58. Va en este commit porque es el primero después del merge. Si el orquestador prefiere separarlo, puede quitarlo sin tocar nada más.

**Mensaje propuesto:**
```
fix(envivo): N-58, ninguna prueba confirma una sala que invita al administrador

- crearSalaDePrueba rechaza a la administración en usuarioIds antes de escribir;
  conSalaQueSeRevierte crea la sala en una transacción que nunca se confirma.
- VIVO-1D2A-03 y ATQ-1D2A-05c (C-1) dejan de invitar al administrador; N58-02
  vigila con contarGrupoDeLaSala que el grupo de una sala no lo cuenta.
- N58-01: editar una sala invitando al administrador responde 400 sin escribir.
- n58-r1.ataque: 15 casos del tester. Sin cambios en backend/src.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
```

## 8. Resumen para el humano (máximo 15 líneas)
1. N-58 queda cerrado: APROBADO por el manager, listo para el commit.
2. La falla intermitente venía de dos pruebas que guardaban en la base una sala que invitaba al administrador. Si otro archivo pedía la lista de salas mientras esa sala existía, la lista respondía con error 500.
3. Ahora ninguna prueba puede guardar ese dato: la ayuda de pruebas lo rechaza antes de escribir.
4. La única forma de invitar al administrador en una prueba es dentro de una transacción que nunca se guarda.
5. Siguen probadas dos reglas: que editar una sala invitando al administrador responde 400, y que el grupo de una sala no cuenta a la administración.
6. Las dos pruebas originales conservan sus cifras (grupo 3, cupo 6).
7. El código de la plataforma no cambió: solo pruebas del backend (4 archivos más uno nuevo del tester).
8. Suite completa del backend: 375 archivos y 4725 casos en verde; `lint` y `build` en verde.
9. La prueba que fallaba (VIVO-1D2B-03) pasó, y no hubo ningún error 500 de las salas.
10. La revisión de esperas y errores del servidor (PA-07) salió limpia, con el mismo inventario de siempre.
11. Las mutaciones que autorizaste (SA-1 y SA-2) cayeron como se esperaba, y los dos archivos quedaron idénticos.
12. El tester no encontró fallas. Su única observación (O-01) se queda como nota, porque nunca deja una sala guardada.
13. Siguen: el `chore` de las skills, DOCS-06 y EXAMENES.
