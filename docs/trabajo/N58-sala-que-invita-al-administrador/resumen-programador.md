# Resumen del programador — N-58 · la sala de prueba que invita al administrador

Plan: docs/trabajo/N58-sala-que-invita-al-administrador/plan.md (SHA-256 `9c94b8ee…c0949b`, comprobado antes de empezar)
C-1 del tester comprobado: `backend/test/cupo-01d2a-r1.ataque.test.ts` SHA-256 `05bcac8fc4d854ebe4df0bf887bfb30c3bd29d235eeeb565ed21161bbdc46959` (igual al inicio y al final; no lo toqué).
Pasos completados: 4 de 4 del programador (pasos 2 a 5 del plan; el 1 es del tester y el 6 y 7, del tester y el manager).
Archivos modificados (solo "Se toca"):
- backend/test/ayudas-envivo.ts — `datosDeSalaDePrueba` (interna), guarda N-58 en `crearSalaDePrueba`, `conSalaQueSeRevierte` nueva; `Ejecutor` importado como tipo de `../src/adapters/db/cliente.js`.
- backend/test/envivo-cupo-01d2.integracion.test.ts — VIVO-1D2A-03 sin el admin en `usuarioIds` y título ajustado; nuevo `describe` con N58-02, N58-03 y N58-04; importa `contarGrupoDeLaSala`.
- backend/test/envivo-salas.integracion.test.ts — N58-01 en el `describe` de edición.

## Verificación (desde backend/)
- Selección: el bloque literal del plan («Selección de cada ronda»), en Git Bash con `export MSYS_NO_PATHCONV=1` y sus guardas. Cifras impresas: `41`, `9`, `44` (las esperadas). Corrida `node ../node_modules/vitest/vitest.mjs run $SEL`, código de salida 0, últimas líneas:
  - ` Test Files  44 passed (44)`
  - `      Tests  748 passed (748)`
  - En el log de la corrida, `grep -c '"statusCode":500'` = 0.
- lint: `npm run lint`, código de salida 0 (corrido después de la selección). Última línea: `> tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json` (sin errores; antes, `All matched files use Prettier code style!`).
- build: n/a (no se tocó `shared/` ni `src/`). prisma validate: n/a.
- Docker: antes de cada corrida `docker ps` mostró solo `postgres:17.11-trixie` y `minio`; cuando quedaba el `testcontainers/ryuk` de mi corrida anterior, esperé a que saliera solo (bucle de sondeo), sin terminarlo.

## Pruebas requeridas
- N58-01 → `test/envivo-salas.integracion.test.ts` › «VIVO-1C04 y VIVO-1C30: editar una sala» › «N58-01: editar una sala invitando a la administración, sola o junto a una persona válida ⇒ 400 VALIDACION «Hay una clase o una persona que ya no se puede invitar.» sin escribir»
- N58-02 → `test/envivo-cupo-01d2.integracion.test.ts` › «N58: la sala que invita a la administración nunca se confirma» › «N58-02: con la administración invitada en una sala que se revierte, el grupo no la cuenta; otra conexión no ve la sala mientras vive y no queda nada al terminar»
- N58-03 → mismo archivo y describe › «N58-03: crearSalaDePrueba rechaza a la administración en usuarioIds sin escribir ni registrar»
- N58-04 → mismo archivo y describe › «N58-04: conSalaQueSeRevierte propaga un error de leer que no es el suyo y no deja la sala»
- VIVO-1D2A-03 (cambio de la lista cerrada) → `test/envivo-cupo-01d2.integracion.test.ts` › «VIVO-1D2A-03: el cupo de una sala» › «VIVO-1D2A-03: cuenta una vez a la invitada directa que es alumna de una clase invitada, a los maestros de la clase invitada y no a los alumnos de una clase invitada archivada ni a las cuentas dadas de baja; el doble recibe ese cupo (el grupo de 3 más 3 lugares; DH-60 a) y la entrada del invitado decide con él». Aserciones sin cambio (total 3, cupo 6).
- ATQ-1D2A-05c (C-1, del tester): sin cambio mío; verde en la selección.
- Títulos confirmados con `npx vitest list test/envivo-cupo-01d2.integracion.test.ts test/envivo-salas.integracion.test.ts | grep -a "N58"` (4 líneas, N58-01 a N58-04).

## Mutaciones
Copias previas en `C:/Users/Carlos/AppData/Local/Temp/claude/cbc20defe2ff00dc/af34580f-db0f-4e17-b8f4-34eb4bf290b3/scratchpad/n58/`. Una a la vez, cada caso solo (`node ../node_modules/vitest/vitest.mjs run <archivo> -t "<caso>"`), sin otra corrida a la vez; restauración con `cp` desde la copia; nunca `git checkout/restore/stash`.
- **M-3** (`test/ayudas-envivo.ts`, Se toca). Ancla `    if (admins > 0) {` — `grep -c -F` = 1. Cambio: `if (admins > 999) {` (la guarda nunca salta). Caso: `test/envivo-cupo-01d2.integracion.test.ts -t "N58-03"`, salida 1. Cayó en `:722` (`rejects.toThrow(/N-58/)`): `AssertionError: promise resolved "{ …(2) }" instead of rejecting`; `Tests  1 failed | 9 skipped (10)`. Restaurado; `cmp` idéntico.
- **M-4** (`test/ayudas-envivo.ts`, Se toca). Ancla `        throw new Revertida(await leer(tx, sala))` — `grep -c -F` = 1. Cambio: `        return (await leer(tx, sala)) as never`. Caso: `-t "N58-02"`, salida 1. Las aserciones de dentro pasaron y cayó en `:708` («fuera, 0»): `AssertionError: expected 1 to be +0`; `Tests  1 failed | 9 skipped (10)`. La sala quedó confirmada solo en el contenedor desechable de esa corrida. Restaurado; `cmp` idéntico.
- **SA-1** (`backend/src/adapters/db/salas.ts`, No se toca, autorizada por el humano). `git diff --quiet 074c316 -- backend/src/adapters/db/salas.ts` antes = 0. Ancla `            rol: { in: ["estudiante", "maestro"] },` — `grep -c -F` = 1 (`:200`). Cambio: `            rol: { in: ["estudiante", "maestro", "admin"] },`. Caso: `test/envivo-salas.integracion.test.ts -t "N58-01"`, salida 1. Cayó en `:260` con el primer caso (`{"usuarioIds":[<admin>]}`): `{"error":{"codigo":"ERROR_INTERNO","mensaje":"Ocurrió un error inesperado."}}: expected 500 to be 400`; `Tests  1 failed | 26 skipped (27)`. Es el resultado que anuncia el plan (500 en lugar de 400). Restaurado; `cmp` idéntico; `git diff --quiet 074c316 -- backend/src/adapters/db/salas.ts` después = **0**.
- **SA-2** (`backend/src/adapters/db/proximas.ts`, No se toca, autorizada por el humano). `git diff --quiet` antes = 0. Ancla ``  WHERE u.activo AND u.rol <> 'admin'` `` — `grep -c -F` = 1 (`:83`). Cambio: ``  WHERE u.activo` ``. Caso: `test/envivo-cupo-01d2.integracion.test.ts -t "N58-02"`, salida 1. Cayó en `:706`: `AssertionError: el grupo no cuenta a la administración: expected 2 to be 1`; `Tests  1 failed | 9 skipped (10)`. Restaurado; `cmp` idéntico; `git diff --quiet 074c316 -- backend/src/adapters/db/proximas.ts` después = **0**.
- Sin caso, por equivalente (plan): la rama «`usuarioIds` vacío ⇒ no consultar» de la guarda.

## D-3 (al cerrar, desde la raíz)
`rg -n --glob '!**/.env' --glob '!**/.env.*' "invitacionDeSala\.(create|createMany|upsert|update|updateMany)|INSERT INTO invitaciones_de_sala|invitaciones: \{" backend/test`:
```
backend/test\ayudas-envivo.ts:280:      invitaciones: {
backend/test\migracion-envivo-01.integracion.test.ts:210:        obtenerDb().invitacionDeSala.create({ data: { sesionId, ...destino } }),
backend/test\migracion-envivo-01.integracion.test.ts:214:    const { id } = await obtenerDb().invitacionDeSala.create({
```
(la línea de la ayuda pasó de `:278` a `:280` por la función nueva; es la misma, ahora dentro de `datosDeSalaDePrueba`, que usan `crearSalaDePrueba` y `conSalaQueSeRevierte`).

`rg -n --glob '!**/.env' --glob '!**/.env.*' "usuarioIds:.*admin" backend/test`:
```
backend/test\envivo-cupo-01d2.integracion.test.ts:695:      { creadoPor: adminId, titulo: `N58-02 ${randomUUID()}`, usuarioIds: [alumno, adminId] },
backend/test\envivo-cupo-01d2.integracion.test.ts:721:      crearSalaDePrueba(idsSalas, { creadoPor: adminId, titulo, usuarioIds: [alumno, adminId] }),
backend/test\envivo-salas.integracion.test.ts:159:      { usuarioIds: [e.adminId] },
backend/test\envivo-salas.integracion.test.ts:251:      { usuarioIds: [e.adminId] },
backend/test\envivo-salas.integracion.test.ts:252:      { claseIds: [e.claseId], usuarioIds: [e.directa.id, e.adminId] },
```
Coincide con lo que pide el plan: `envivo-salas` (VIVO-1C03b `:159` y N58-01 `:251-252`, por HTTP con 400) y `envivo-cupo-01d2` (N58-02 revertida `:695`; N58-03 rechazada `:721`). Ya no aparecen `cupo-01d2a-r1.ataque:344` ni `envivo-cupo-01d2:285`.

## Estado final
`git status --short`:
```
 M backend/test/ayudas-envivo.ts
 M backend/test/cupo-01d2a-r1.ataque.test.ts
 M backend/test/envivo-cupo-01d2.integracion.test.ts
 M backend/test/envivo-salas.integracion.test.ts
 M docs/ESTADO.md
 M docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md
?? .agents/
?? .claude/skills/
?? docs/trabajo/DEPLOY-investigacion-vps.md
?? docs/trabajo/N58-sala-que-invita-al-administrador/
```
(`cupo-01d2a-r1.ataque`, `docs/ESTADO.md`, `aprobacion.md` y los `??` ya estaban así al empezar; no son míos.) `git diff --quiet 074c316 -- backend/src shared frontend infra backend/prisma` = 0.

SHA-256:
- `fbc2762093696e4d052bb76f88d19ddaff621f1797b20a07849d0a21be910803`  backend/test/ayudas-envivo.ts
- `a81b874a8886fddcae3009b45ca644c43af147d8cdd975136d9bd48c0f453632`  backend/test/envivo-cupo-01d2.integracion.test.ts
- `c30484ae9a7e53c42c093ac76f3bf155ddde9b2c96f4fb75528a075c1c009fe6`  backend/test/envivo-salas.integracion.test.ts

## Desviaciones del plan (menores)
1. `datosDeSalaDePrueba` lleva el tipo de retorno `{ data: DatosDeSesionEnVivo; meetingId: string }`, con `DatosDeSesionEnVivo = Parameters<ReturnType<typeof obtenerDb>["sesionEnVivo"]["create"]>[0]["data"]` (alias local de `ayudas-envivo.ts`), para no importar tipos del cliente generado fuera de `adapters/`. Los valores por omisión no cambian.
2. En `conSalaQueSeRevierte`, la sala se arma como `const sala = { id, meetingId }` antes de `throw new Revertida(await leer(tx, sala))`, para que el ancla de M-4 sea literalmente la del plan.
3. N58-02 pasa además un título único (`N58-02 <uuid>`) a `conSalaQueSeRevierte`; las aserciones de «fuera, 0» van por el id de la sala que devuelve `leer`.
4. Corrí `npm run lint` dos veces: una antes de la selección (para que la selección corriera ya con tipos y formato limpios; con `npx prettier --write` acotado a los tres archivos tocados, que solo reformateó `envivo-cupo-01d2.integracion.test.ts`) y otra después, que es la reportada.
5. Además de la selección, corrí una vez `npx vitest list` sobre los dos archivos para confirmar los títulos (levantó un Ryuk que esperé a que saliera antes de la siguiente corrida).

## Pendiente o fuera de alcance
- Nada nuevo. La suite completa del backend (D-4) la corre el manager al cerrar.
