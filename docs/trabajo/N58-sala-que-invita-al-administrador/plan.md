# Plan — N-58 · la sala de prueba que invita al administrador
Estado: LISTO
Carril: normal (solo pruebas de `backend/test`; no es trivial porque cambia una `*.ataque` con un C-n del tester y pide dos mutaciones temporales de "No se toca"; no es sensible: ni middleware, ni auth, ni migración, ni `infra/`)
Requisitos: RF-75 (salas del administrador), DH-30 a / DH-57 a (el grupo de una sala). Origen: N-58 (`docs/ESTADO.md`, fila de N-58; `ENVIVO-01-clases-en-vivo/revision.md`, «N-58» y «Revisión final — ENVIVO-01ja», sección 5). Rama: `fix/n58-sala-que-invita-al-administrador` desde `main` = `074c316` (base de "No se toca"). Sin comprobación humana en navegador: solo pruebas.

## Preguntas bloqueantes
Ninguna. Para el humano, junto con la aprobación: **DH-1** (abajo, "Riesgos y desacuerdos") y las autorizaciones **SA-1** y **SA-2** ("Pruebas requeridas").

## Suposiciones
- S-1. El `500` de VIVO-1D2B-03 viene solo de una invitación **confirmada** a la administración: `aSala` (`salas.ts:135-158`) llama a `comoRolDeInvitado` por cada persona de cada sala que lee `listarSalas` (`salas.ts:491-501`), y la lista toma toda sala con `clase_id IS NULL` (próximas o anteriores: no hay ventana que la deje fuera). Lo confirma el log citado por el manager.
- S-2. Ningún otro escritor de `backend/test` deja esa invitación (verificado por grep, "Acceso a datos").
- S-3. Las 3 cuentas de `usuarioIds` con el admin que hoy existen son las que dijo el orquestador (`rg -n "usuarioIds:.*admin" backend/test`: `cupo-01d2a-r1.ataque:344`, `envivo-cupo-01d2:285`, `envivo-salas:159`). Comprobado.

## Alcance
Entra: (A) una prueba de la edición con el administrador invitado ⇒ `400`; (B) que ninguna prueba confirme en la base una sala que invita a la administración, sin perder la vigilancia de `u.rol <> 'admin'` en el conteo del grupo; (C) una defensa en `crearSalaDePrueba`; (D) la comprobación determinista.
No entra: ningún archivo de `backend/src`, `shared/`, `frontend/`, `infra/`, migraciones ni `schema.prisma`; `comoRolDeInvitado` se queda como está (el `throw` ante un dato imposible es correcto); el resto de la limpieza final de ENVIVO (O-12, O-17, `useCallback`, O-18, la constante duplicada, el comentario de `series-en-vivo.ts:278`, `esperarFormadas`), el adaptador del MP4 y EXAMENES.

## Diseño
Salidas comparadas para (B):

| Salida | ¿Cierra la ventana? | Cobertura |
|---|---|---|
| 1. Quitar al admin de los dos escenarios, sin más | Sí | Pierde la única vigilancia de `AND u.rol <> 'admin'` (`proximas.ts:83`) en el grupo de la sala |
| 2. Conservar el dato **sin confirmarlo** (transacción que se revierte) | Sí, por aislamiento: otra conexión nunca ve filas sin confirmar | Solo donde la aserción corre en la misma conexión: el conteo del adaptador, no la entrada por HTTP (`app.inject` usa otra conexión) |
| 3. Borrar la sala al final del mismo caso (`try/finally`) | No: la sala vive confirmada durante la entrada HTTP | Conserva todo |
| 4. Crear la sala fuera de la ventana que listan | No existe esa ventana (S-1) | — |
| 5. Que VIVO-1D2B-03 no lea salas ajenas | No: la lista del admin es global y hay 9 archivos de prueba que la piden (`rg -l "/admin/salas\|urlSalas\|listarSalas" backend/test --glob '*.test.ts'`) | — |

**Recomendada: 1 + 2.** Los dos escenarios confirmados dejan de invitar al admin (sus cifras no cambian: el admin nunca contaba, grupo 3 y cupo 6), y la exclusión del admin pasa a **N58-02**, que invita al admin dentro de una transacción que se revierte y cuenta con `contarGrupoDeLaSala(salaId, tx)`, la misma función y sentencia que llama la entrada de la sala. Lo que se pierde es solo "por HTTP" en lugar de "por el adaptador" para esa cláusula; lo decide el humano en DH-1.

**Que no vuelva (C):** `crearSalaDePrueba` rechaza, antes de escribir, un `usuarioIds` con una cuenta de rol `admin` (una consulta `count` por id, antes del `create`). La única forma de invitar al admin en una prueba queda en una ayuda nueva que nunca confirma. No recomiendo una prueba de higiene que lea `backend/test`: el admin aparece con muchos nombres (`adminId`, `e.adminId`, `admin.id`, `await idDelAdmin()`), así que un grep sería frágil, y la guarda en tiempo de ejecución cubre todos.

## Cambios por capa
### shared/, backend/src (core, adapters, handlers, workers), prisma/, infra/ y .env.example, frontend/
Sin cambios.

### backend/test/ (Se toca: 4 archivos)
1. `backend/test/ayudas-envivo.ts` (programador):
   - `datosDeSalaDePrueba(opciones)` (interna): el `data` y el `meetingId` que hoy arma `crearSalaDePrueba` (`:265-284`), sin cambiar valores por omisión.
   - `crearSalaDePrueba`: si `usuarioIds` no está vacío, `obtenerDb().usuario.count({ where: { id: { in: [...usuarioIds] }, rol: "admin" } })`; si es > 0, `throw new Error("crearSalaDePrueba (N-58): una sala confirmada no invita a la administración; la lista de salas de otro archivo la leería y respondería 500. Usa conSalaQueSeRevierte.")`, sin escribir ni registrar. Lo demás, igual.
   - Nueva `export const conSalaQueSeRevierte = async <T>(opciones: OpcionesSalaDePrueba, leer: (tx: Ejecutor, sala: { id: string; meetingId: string }) => Promise<T>): Promise<T>`: dentro de la función, una clase local de cada llamada `class Revertida extends Error { constructor(readonly valor: T) { super("revertir (N-58)") } }`; después, `return obtenerDb().$transaction(async (tx): Promise<never> => { crea la sala con datosDeSalaDePrueba; throw new Revertida(await leer(tx, sala)) }, { timeout: 10_000, maxWait: 5_000 }).catch((error: unknown) => { if (error instanceof Revertida) return error.valor; throw error })`. El valor viaja en el error que revierte: no hay rama «sin resultado» ni marca por `undefined` (un `leer` que devuelve `undefined` funciona), y el `catch` solo traga su propia `Revertida` (N-01 del manager). No registra el id (nunca se confirma). Es la única ayuda que acepta al admin en `usuarioIds`. `Ejecutor` se importa como tipo de `../src/adapters/db/cliente.js` (nunca el cliente generado). Comentario del porqué: N-58.
2. `backend/test/envivo-salas.integracion.test.ts` (programador): **N58-01** dentro de `describe("VIVO-1C04 y VIVO-1C30: editar una sala")`, con su `editar`.
3. `backend/test/envivo-cupo-01d2.integracion.test.ts` (programador):
   - VIVO-1D2A-03: `:285` `usuarioIds: [directa, bajaDirecta, adminId],` → `usuarioIds: [directa, bajaDirecta],`; en el título (`:254`), `a los maestros de la clase invitada y no a la administración, a los alumnos` → `a los maestros de la clase invitada y no a los alumnos`; comentario sobre la sala: «N-58: la administración invitada la vigila N58-02, sin confirmar». Las aserciones (`total 3`, cupo 6) no cambian.
   - Nuevo `describe("N58: la sala que invita a la administración nunca se confirma")` con **N58-02**, **N58-03** y **N58-04**; importa `contarGrupoDeLaSala` de `../src/adapters/db/proximas.js` (ya importa de ahí).
4. `backend/test/cupo-01d2a-r1.ataque.test.ts` (**tester**, C-1; el programador no lo toca):
   - Ancla 1 (`:323`, una sola vez): `  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): el grupo es 3 y el cupo, 3 + 3 = 6.` → la misma línea y debajo `  // N-58 (C-1): sin la administración invitada, que una sala confirmada mostraba a la lista de salas de otros archivos (500); la vigila N58-02 (envivo-cupo-01d2), en una transacción que se revierte.`
   - Ancla 2 (`:324`, una sola vez): `la administración invitada, el maestro dado de baja` → `el maestro dado de baja`.
   - Ancla 3 (`:344`, una sola vez): `      usuarioIds: [repetida.id, maestra.id, adminId, restringido.id],` → `      usuarioIds: [repetida.id, maestra.id, restringido.id],`. `adminId` sigue en `creadoPor`; `cupo 6` no cambia.
   - Si un ancla no aparece exactamente una vez: PARADA.

**No se toca:** todo lo demás, en particular `backend/src/adapters/db/salas.ts` y `proximas.ts` (salvo SA-1/SA-2, temporales), `envivo-listas-01d2.integracion.test.ts` (la víctima), las otras `*.ataque`, `test/setup.ts`, `test/global-setup.ts`, `vitest.config.ts`, `shared/`, `frontend/`, `infra/`, `backend/prisma/`.

## Acceso a datos
- La guarda de `crearSalaDePrueba`: un `count` sobre `usuarios` por PK (`id IN (…)`), fuera de ciclos. `conSalaQueSeRevierte`: un `create` anidado (como hoy) y lo que haga `leer`, en una transacción con `timeout` explícito; sin `LOCK TABLE`.
- Bloqueos de N58-02: el `INSERT` de la invitación toma `FOR KEY SHARE` sobre la fila del admin (la llave foránea) durante milisegundos; ya lo hace hoy toda sala de prueba por `creado_por`. Solo choca con `FOR UPDATE` o un `DELETE` de esa fila.
- Escritores de invitaciones en `backend/test` (`rg -n --glob '!**/.env' --glob '!**/.env.*' "invitacionDeSala\.(create|createMany|upsert|update|updateMany)|INSERT INTO invitaciones_de_sala|invitaciones: \{" backend/test`): `ayudas-envivo.ts:278` (la ayuda) y `migracion-envivo-01.integracion.test.ts:210,214` (una sesión **de clase**, con un alumno; `listarSalas` filtra `clase_id IS NULL`). Nada más.

## Autorización
Sin cambios: ninguna ruta nueva ni cambiada. N58-01 usa la ruta de edición con el token del admin, como VIVO-1C04.

## Pruebas requeridas
- **N58-01** (`envivo-salas.integracion.test.ts`): «N58-01: editar una sala invitando a la administración, sola o junto a una persona válida ⇒ 400 VALIDACION «Hay una clase o una persona que ya no se puede invitar.» sin escribir». Sala por `crearPorLaApi(e, salaValida({ claseIds: [e.claseId] }))`. Casos `{ usuarioIds: [e.adminId] }` y `{ claseIds: [e.claseId], usuarioIds: [e.directa.id, e.adminId] }`, cada uno con `version: 0` y un título nuevo: `400`, `codigoDe` `VALIDACION`, `mensajeDe` `TEXTOS.invitados`; después, `leerInvitacionesDb(sala.id)` igual a `[{ claseId: e.claseId, usuarioId: null }]`, `leerSesionDb(sala.id)` con `version` 0 y el título de antes, y `trabajosDeSesion(sala.id)` con los estados `["created"]`.
- **N58-02** (`envivo-cupo-01d2`): «N58-02: con la administración invitada en una sala que se revierte, el grupo no la cuenta; otra conexión no ve la sala mientras vive y no queda nada al terminar». Un alumno activo (`cuentasDePrueba(1)`); `conSalaQueSeRevierte({ creadoPor: adminId, usuarioIds: [alumno, adminId] }, …)`; dentro: `tx.invitacionDeSala.count({ where: { sesionId, usuarioId: adminId } })` = 1 (el dato existe), `contarGrupoDeLaSala(sesionId, tx)` = 1 y `obtenerDb().sesionEnVivo.count({ where: { id: sesionId } })` = 0 (otra conexión no la ve); fuera: la sala y sus invitaciones, 0.
- **N58-03** (`envivo-cupo-01d2`): «N58-03: crearSalaDePrueba rechaza a la administración en usuarioIds sin escribir ni registrar». `rejects.toThrow(/N-58/)` con `usuarioIds: [alumno, adminId]` y un título único; `sesionEnVivo.count({ where: { titulo } })` = 0 y `idsSalas.length` igual que antes.
- **N58-04** (`envivo-cupo-01d2`): «N58-04: conSalaQueSeRevierte propaga un error de leer que no es el suyo y no deja la sala». `leer` lanza `new Error("otro")`: `rejects.toThrow("otro")` y la sala, 0 (busca por un título único).
- Sin cambio de aserciones: VIVO-1D2A-03 y ATQ-1D2A-05c (C-1) siguen en grupo 3 y cupo 6.
- **Mutaciones** (copia previa, un solo cambio en un ancla que aparece una vez, el caso corre **solo**, sin otra suite a la vez, restauración desde la copia y comparación byte a byte):
  - **SA-1 (pide autorización al humano; "No se toca"):** `backend/src/adapters/db/salas.ts`, ancla `            rol: { in: ["estudiante", "maestro"] },` (`:200`, única) → `            rol: { in: ["estudiante", "maestro", "admin"] },`. Se corre `-t "N58-01"` en `test/envivo-salas.integracion.test.ts`: debe caer: **500 en lugar de 400**. La validación deja pasar al admin, pero `editarSala` relee la sala en su propia transacción (`leerSalaCon(tx, …)`, `salas.ts:385`), `aSala` llama a `comoRolDeInvitado` y este lanza; la transacción se revierte y no queda nada confirmado (las aserciones de «sin escribir» siguen en verde; cae la del estado). Comprobación: `git diff --quiet 074c316 -- backend/src/adapters/db/salas.ts`.
  - **SA-2 (pide autorización al humano; "No se toca"):** `backend/src/adapters/db/proximas.ts`, ancla ``  WHERE u.activo AND u.rol <> 'admin'` `` (`:83`, única) → ``  WHERE u.activo` ``. Se corre `-t "N58-02"`: debe caer (2 en lugar de 1). Nada se confirma. Comprobación: `git diff --quiet 074c316 -- backend/src/adapters/db/proximas.ts`.
  - **M-3 (Se toca, sin preguntar):** quitar la guarda de `crearSalaDePrueba` ⇒ N58-03 cae (la sala que se confirma está en `idsSalas` y la borra el `afterAll`).
  - **M-4 (Se toca, sin preguntar):** en `conSalaQueSeRevierte`, `throw new Revertida(await leer(tx, sala))` pasa a `return (await leer(tx, sala)) as never` ⇒ la transacción se confirma y N58-02 cae en «fuera, 0». La sala queda confirmada hasta que se destruye el contenedor: correr solo.
  - Sin caso, por equivalente: la rama «`usuarioIds` vacío ⇒ no consultar» de la guarda (un `IN ()` vacío cuenta 0 igual).
  - Las cuatro las corre el programador y las reporta; el tester puede repetirlas. Sin la autorización de SA-1 o SA-2, esa mutación no se hace y se reporta como no verificada.
- **Comprobación determinista de que la intermitencia cerró (D):**
  - D-1: N58-02 afirma, con otra conexión y mientras la transacción vive, que la sala no se ve: el aislamiento lo garantiza, no el orden de los archivos.
  - D-2: N58-03 (con M-3) prueba que la ayuda confirmada no puede escribir el dato.
  - D-3: los dos greps de "Acceso a datos" y `rg -n --glob '!**/.env' --glob '!**/.env.*' "usuarioIds:.*admin" backend/test` dan, al cerrar, solo: `envivo-salas` (VIVO-1C03b y N58-01, por HTTP y con `400`) y `envivo-cupo-01d2` (N58-02, revertida; N58-03, rechazada). El resumen trae la salida.
  - D-4 (apoyo, no prueba): la suite completa del cierre con VIVO-1D2B-03 en verde.
  - No se escribe una prueba que reproduzca el `500`: necesitaría confirmar el dato, que es justo lo que se quita; el mecanismo ya está en el log del manager.

### Inventarios (`AGENTS.md`), a la escala del encargo
1. Pruebas que leen el código: de las 50 que usan `readFileSync|readdirSync|readdir(|readFile(|import.meta.glob|printRoutes`, solo `higiene-de-pruebas.integracion.test.ts` recorre `backend/test` (busca `LOCK TABLE` sin `NOWAIT`); el encargo no agrega ninguno. `envivo-01a-r2` lee `test/setup.ts`, que no cambia. Ningún conteo ni lista exacta cambia.
2. Conducta con la vista desmontada o por conteo de peticiones: no aplica (backend). `cupo-01d2a-r1` cuenta llamadas a `contarGrupoDeLaSala` con `vi.mock`, pero ATQ-1D2A-05c no las afirma.
3 a 6 y 8 (mutaciones de otros módulos, claves de caché, listas paginadas, foco, orden de respuesta y recarga): no aplican; no hay interfaz ni rutas que cambien.
7. Conjuntos exactos: `rg -n "matchAll\(/|\.filter\(\(\[, (texto|codigo)\]\) =>|rutasCon\(" --glob '*.test.*' backend/test` da 29 líneas; ninguna lee `backend/test` (leen `backend/src`, `shared/src` o cuerpos de respuesta), y `src` no cambia. Ninguna consulta al catálogo cambia (sin migración).
- **Lista cerrada de pruebas normales que el programador cambia:** VIVO-1D2A-03 (`envivo-cupo-01d2.integracion.test.ts:254` y `:285`). Nada más. De los 16 archivos de prueba que llaman a `crearSalaDePrueba` (`rg -l --glob '*.test.ts' "crearSalaDePrueba" backend/test`), fuera de los dos de arriba ninguno pasa al admin, y no cambian.

### Selección de cada ronda (Git Bash, desde `backend/`)
```bash
export MSYS_NO_PATHCONV=1   # Git Bash convertiría `--path-separator /` y `/admin/salas` en rutas de Windows (M-01)
AYUDA=$(rg -l --path-separator / --glob '!**/.env' --glob '!**/.env.*' --glob '*.test.ts' "ayudas-envivo" test) || { echo "rg de ayudas-envivo falló o salió vacío: detente"; exit 1; }
LISTA=$(rg -l --path-separator / --glob '!**/.env' --glob '!**/.env.*' --glob '*.test.ts' "/admin/salas|urlSalas|listarSalas" test) || { echo "rg de las salas falló o salió vacío: detente"; exit 1; }
[ -n "$AYUDA" ] && [ -n "$LISTA" ] || { echo "Una búsqueda salió vacía: detente"; exit 1; }
SEL=$(printf '%s\n%s\ntest/higiene-de-pruebas.integracion.test.ts\n' "$AYUDA" "$LISTA" | sort -u)
echo "$AYUDA" | wc -l; echo "$LISTA" | wc -l; echo "$SEL" | wc -l    # hoy 41, 9 y 44 (41 + 2 víctimas que no importan la ayuda + higiene); si cambia, el resumen dice por qué
node ../node_modules/vitest/vitest.mjs run $SEL
npm run lint
```
La selección cubre a todos los que llaman a `crearSalaDePrueba` (el camino que cambia) y a las 9 víctimas. La suite completa del backend corre una vez, en la verificación del manager al cerrar. Antes de cada corrida, el orquestador confirma con el humano que la otra copia de trabajo no corre una suite.

## Puntos de ataque para el Tester
- Aplicar C-1 primero (paso 1) y correr `cupo-01d2a-r1.ataque.test.ts` solo.
- Que `conSalaQueSeRevierte` no confirme nunca: un `leer` que resuelve, uno que lanza, uno que tarda cerca del `timeout`.
- Que la guarda de `crearSalaDePrueba` no se esquive: el admin solo, repetido o al final de una lista larga.
- Que N58-01 no pase por otra razón que el admin (el título y el inicio son válidos; la versión es 0).

## Riesgos y desacuerdos
- **DH-1 — Dónde se vigila que el grupo de la sala no cuenta a la administración.** (a) **Recomendada:** en N58-02, con la función del adaptador que usa la entrada (`contarGrupoDeLaSala`) dentro de una transacción que se revierte; ATQ-1D2A-05c y VIVO-1D2A-03 dejan de invitar al admin. Consecuencia: la cláusula se vigila por el adaptador, no por la petición HTTP de entrar; la suite deja de ser intermitente por N-58. (b) Dejar al admin en esos dos casos y borrar la sala al final de cada uno: la ventana se achica pero sigue abierta (la sala vive confirmada durante la entrada HTTP); la intermitencia puede volver. (c) Quitar al admin sin N58-02: la cláusula `u.rol <> 'admin'` se queda sin prueba.
- R-1: N58-02 bloquea la fila del admin `FOR KEY SHARE` unos milisegundos; las retenciones `FOR UPDATE` de usuarios en `backend/test` toman cuentas propias de cada prueba. Riesgo bajo, igual al de hoy por `creado_por`.
- R-2: bajo M-3 y M-4 se confirma el dato durante la corrida de la mutación; por eso cada una corre sola (SA-1 y SA-2 no confirman nada, y también corren solas por la regla general de las mutaciones).

## Pasos de implementación
1. Tester: aplica C-1 en `cupo-01d2a-r1.ataque.test.ts` y corre ese archivo solo (verde, cupo 6). Si el programador encuentra C-1 sin aplicar, PARADA.
2. Programador: `ayudas-envivo.ts` (`datosDeSalaDePrueba`, la guarda, `conSalaQueSeRevierte`).
3. Programador: VIVO-1D2A-03 sin el admin; N58-02, N58-03 y N58-04 en `envivo-cupo-01d2.integracion.test.ts`.
4. Programador: N58-01 en `envivo-salas.integracion.test.ts`.
5. Programador: la selección y `npm run lint`; M-3 y M-4; SA-1 y SA-2 solo con la autorización que traiga el orquestador; D-3 con su salida en el resumen.
6. Tester: ataca (Puntos de ataque). 7. Manager: suite completa del backend al cerrar y veredicto.

## Correcciones tras la revisión del manager (2026-12-10)
- **M-01** ("Selección de cada ronda"): `export MSYS_NO_PATHCONV=1` antes de los dos `rg`; cada búsqueda en su variable (`AYUDA`, `LISTA`) con su guarda (falla si `rg` da error o sale vacío) antes de unirlas con higiene; se imprimen las tres cifras (41, 9 y 44).
- **M-02** (SA-1 y R-2): verificado en `salas.ts:345-388` que `editarSala` relee con `leerSalaCon(tx, …)` (`:385`) dentro de su transacción: bajo SA-1, N58-01 cae con `500` en lugar de `400` y nada se confirma. R-2 queda para M-3 y M-4.
- **N-01** (`conSalaQueSeRevierte`, "backend/test/", punto 1): el valor viaja en una `Revertida` local de cada llamada; desaparece la línea «si no hubo resultado, lanza». M-4 se reescribe sobre la forma nueva; se declara equivalente la rama de `usuarioIds` vacío.
- **Inventario 7**: 29 líneas, no 28.
- Ni DH-1 ni SA-2 cambian. SA-1 cambia solo en el resultado esperado (`500`, sin dato confirmado); el ancla y lo que se pide autorizar son los mismos.
