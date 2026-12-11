# Reporte del Tester — N-58 · la sala de prueba que invita al administrador

> **Nota de transcripción (orquestador, 2026-12-10):** el entorno rechazó que el tester creara este archivo («Subagents should return findings as text»). El texto de la sección «Paso 1» es el que entregó el tester en su mensaje final, transcrito tal cual, sin cambios de contenido (`AGENTS.md`, "Transcripción con cotejo"). Cotejo del orquestador: el SHA-256 de `backend/test/cupo-01d2a-r1.ataque.test.ts` es el que reporta el tester y `git diff 074c316` de ese archivo muestra solo los dos hunks de C-1 (3 inserciones y 2 borrados).

## Paso 1 — C-1 aplicado (2026-12-10)

Plan: `plan.md` (SHA-256 `9c94b8eee028bb69429c742d3f5fed3796af051df43f243323521fad34c0949b`, verificado), "Cambios por capa", punto 4. DH-1, opción (a). Antes de editar, `backend/test/cupo-01d2a-r1.ataque.test.ts` era idéntico a `074c316` (`git diff --quiet 074c316` sin diferencias); su SHA-256 era `fa1ee3855e19398b001253f6fbe7cb2e58a089c294f31b86d61a2d8e05ff6a56`.

### Anclas (`grep -c -F`, desde `backend/`)

| Ancla | Texto buscado | Antes | Después |
|---|---|---|---|
| 1 (`:323`) | `  // ENVIVO-01d2a ronda 1 bis (C-56, §E-01d2.T; DH-60 a): el grupo es 3 y el cupo, 3 + 3 = 6.` | 1 | 1: se conserva, y debajo queda la línea nueva `  // N-58 (C-1): sin la administración invitada, … en una transacción que se revierte.`, que cuenta 1 |
| 2 (`:324`) | `la administración invitada, el maestro dado de baja` | 1 | 0: queda `el maestro dado de baja` |
| 3 (`:344`) | `      usuarioIds: [repetida.id, maestra.id, adminId, restringido.id],` | 1 | 0: queda `      usuarioIds: [repetida.id, maestra.id, restringido.id],`, que cuenta 1 |

`adminId` sigue en `creadoPor`. La aserción del cupo, `[6]`, no cambió. No cambió nada más del archivo.

### `git diff --stat 074c316 -- backend/test/cupo-01d2a-r1.ataque.test.ts`

```
 backend/test/cupo-01d2a-r1.ataque.test.ts | 5 +++--
 1 file changed, 3 insertions(+), 2 deletions(-)
```

### Corrida

- **Antes de correr:** `docker ps` mostraba solo `postgres:17.11-trixie` y `quay.io/minio/minio:RELEASE.2025-09-07T16-13-09Z` (`campus-dev-postgres-1` y `campus-dev-minio-1`). El humano confirmó, a través del orquestador, que la otra copia de trabajo no corría suites.
- **Comando (desde `backend/`):** `node ../node_modules/vitest/vitest.mjs run test/cupo-01d2a-r1.ataque.test.ts`
- **Salida final (código de salida 0):**

```
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

ATQ-1D2A-05c está entre los 9 casos en verde, con el cupo 6. El reportero no imprime los títulos de los casos: lo deduzco de 9 de 9 en verde.

**PA-07 en la salida de este archivo:**

| Término | Conteo |
|---|---|
| `40P01` | 0 |
| `deadlock detected` | 0 |
| `could not serialize` | 0 |
| `too many clients` | 0 |
| `"Error no controlado"` | 0 |
| `"code":"P2028"` | 0 |

El control positivo corresponde a la corrida completa y no aplica a un solo archivo.

### Archivo resultante

SHA-256 de `backend/test/cupo-01d2a-r1.ataque.test.ts`: `05bcac8fc4d854ebe4df0bf887bfb30c3bd29d235eeeb565ed21161bbdc46959`

No toqué ningún otro archivo. No hice commit ni usé checkout, restore o stash.

Al terminar la corrida, `docker ps` mostraba además `testcontainers/ryuk:0.14.0`. Es el contenedor de limpieza que arrancó esta misma corrida; se apaga solo y no lo terminé.

---

# Ronda 1 (2026-12-10)

Veredicto: **RESISTE**

Verificación propia, desde `backend/`:
- `lint`: `npm run lint`, código de salida 0. Últimas líneas: `All matched files use Prettier code style!` y `tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json`, sin errores.
- Selección: el bloque literal del plan, «Selección de cada ronda», corrido como script en el mismo shell para que `rg` resuelva. Imprimió las cifras **42, 10 y 45** (antes eran 41, 9 y 44). La diferencia es mi archivo nuevo, `test/n58-r1.ataque.test.ts`, que entra en las dos búsquedas porque importa `ayudas-envivo` y `urlSalasAdmin`. Resultado: `Test Files  45 passed (45)` · `Tests  763 passed (763)` (748 + mis 15).
- Selección con los archivos en orden aleatorio, como apoyo del punto 5: el mismo bloque con `--sequence.shuffle.files --sequence.seed=20261210` dio `Test Files  45 passed (45)` · `Tests  763 passed (763)`. VIVO-1D2B-03 queda en verde, con 0 respuestas `"statusCode":500` en la salida.
- Base de la ronda (SHA-256 sin cambios al empezar y al terminar):

| Archivo | SHA-256 |
|---|---|
| `ayudas-envivo.ts` | `fbc27620…0803` |
| `envivo-cupo-01d2` | `a81b874a…3632` |
| `envivo-salas` | `c30484ae…9fe6` |
| `cupo-01d2a-r1.ataque` | `05bcac8f…6959` |

  `backend/src` no se tocó.

**PA-07 en la salida de la selección del módulo:** la misma cifra en la corrida normal y en la aleatoria.

| Término | Conteo |
|---|---|
| `40P01` | 0 |
| `deadlock detected` | 0 |
| `could not serialize` | 0 |
| `too many clients` | 0 |
| `"Error no controlado"` | 0 |
| `"code":"P2028"` | 1 |

El `P2028` es `POST /api/clases/:claseId/publicaciones`, con la llamada `tx.claseVinculada.findMany()` (`publicaciones.ts:209`), «A query cannot be executed on an expired transaction… timeout 15000 ms», que respondió 503. Lo provoca a propósito ATQ-1E2-09 de `recursos-01e2-r2.ataque.test.ts` («duplicar retiene V1 más de 15 s… 503 SERVICIO_OCUPADO»), que entra en la selección porque importa `ayudas-envivo`. No tiene relación con N-58. El cotejo con el inventario y los permitidos es de la corrida completa del manager.

Pruebas nuevas: `backend/test/n58-r1.ataque.test.ts`, 15 casos, SHA-256 `46ac5e6ea508238573ddef96dab82495f5f11d377706b3a7fcfd3181fb41f799`. Corrido solo: `Test Files  1 passed (1)` · `Tests  15 passed (15)`. Ninguno confirma una sala que invite a la administración. Cuando el dato hace falta, vive en `conSalaQueSeRevierte`; cuando se espera un rechazo, el caso comprueba además que no quedó nada escrito.

## Hallazgos
Ninguno.

## Observaciones
### O-01 — `conSalaQueSeRevierte` no avisa cuando `leer` pasa el `timeout` sin volver a tocar la transacción
Severidad: baja (ayuda de pruebas; no confirma nada).
Prueba: `n58-r1.ataque.test.ts` › «ATQ-N58-02h».
- Si `leer` tarda más de 10 s y después no usa `tx`, la ayuda resuelve normalmente con su valor. Una sonda temporal en ese caso, `expect(desenlace).toBe("rechazo")`, cayó con `expected 'resolvio' to be 'rechazo'`.
- Causa: Prisma ya revirtió la transacción por el tiempo agotado; la `Revertida` que se lanza después llega al `catch` y se traga como si fuera la reversión normal.
- La sala nunca se confirma: el caso afirma 0 salas y 0 invitaciones. En cambio, si `leer` usa `tx` después del tiempo agotado, el error sí se propaga (ATQ-N58-02g).
- Consecuencia: una lectura de otra conexión hecha dentro de `leer` después del vencimiento (como `vistaDeOtraConexion` de N58-02) daría 0 por la razón equivocada. Para eso N58-02 tendría que tardar más de 10 s. El coordinador esperaba que «el error de tiempo agotado se propaga»: solo ocurre si `leer` vuelve a usar `tx`.

### O-02 — La selección ahora es de 42, 10 y 45
Mi archivo nuevo entra en las dos búsquedas. Si el manager compara con 41, 9 y 44, la diferencia es solo esa.

### O-03 — D-3 suma líneas de mi archivo
`rg -n "usuarioIds:.*admin" backend/test` ahora muestra también `n58-r1.ataque.test.ts`. En todas esas líneas el admin va en una llamada que la guarda rechaza (ATQ-N58-01a) o en `conSalaQueSeRevierte` (ATQ-N58-02*). Ninguna confirma el dato.

## Atacado sin hallazgos
1. **`conSalaQueSeRevierte` nunca confirma** (ATQ-N58-02a a 02i). En todos los casos, la sala y la invitación de la administración quedan en 0:
   - `leer` que devuelve `undefined`: resuelve `undefined`.
   - Un error que imita a la reversión (mismo mensaje, con `valor`): se propaga tal cual (`rejects.toBe`), porque el `catch` solo traga su propia clase.
   - Lanzar `undefined` o una cadena: se propaga lo mismo que se lanzó.
   - Anidadas: la interna devuelve su valor y la externa el suyo; el error del `leer` interno sale por la externa sin confundirse con ninguna reversión.
   - Tres a la vez: cada una devuelve su propio título.
   - `leer` que pasa el `timeout` y después usa `tx`: rechaza.
   - `leer` que lanza con la administración invitada: propaga `"otro"`.
2. **La guarda de `crearSalaDePrueba`** (ATQ-N58-01a y 01b):
   - Rechaza con `/N-58/` y no escribe ni registra cuando la administración va sola, repetida, al final o al inicio de 20 cuentas reales, o junto con una clase invitada.
   - Formas del id que PostgreSQL acepta (mayúsculas, sin guiones, entre llaves): rechaza y no queda sala.
   - ATQ-N58-01c es el control: sin la administración, la ayuda sí confirma y registra.
3. **N58-01 cae solo por la administración** (ATQ-N58-03a): los dos cuerpos de N58-01 sin el admin, con título nuevo, el mismo inicio y versión 0, responden 200. Por la API, el id del admin en mayúsculas responde 400 `VALIDACION` al crear y al editar, nunca 500, y no escribe (ATQ-N58-03b). N58-04 con la administración invitada: ATQ-N58-02i.
4. **Lo central: ningún otro camino confirma una sala que invite a la administración.**
   - Por grep en `backend/test`, los escritores de invitaciones son solo `ayudas-envivo.ts:280` (dentro de `datosDeSalaDePrueba`) y `migracion-envivo-01:210,214`, que trabaja sobre una sesión **de clase** con un alumno.
   - Los `sesionEnVivo.update` y `updateMany` de las pruebas no anidan invitaciones ni ponen `claseId: null`. El `createMany` de `envivo-cierre-01d2:412` no puede anidarlas. `crearSesionDePrueba` exige `claseId: string`. Ningún SQL crudo inserta en `invitaciones_de_sala` ni en `sesiones_en_vivo`, ni cambia el `rol` de una cuenta (solo `activo`, `nombre` y `debe_cambiar_contrasena`).
   - Una segunda cuenta `admin` es imposible: `usuarios_un_solo_admin_idx`.
   - `sesiones_en_vivo.clase_id` es `ON DELETE CASCADE`: borrar una clase no convierte su sesión en sala.
   - En producción, los dos únicos escritores (`crearSala` y `editarSala`) pasan por `comprobarInvitados`.
   - ATQ-N58-04a afirma por SQL que, al final del archivo, no hay ninguna invitación confirmada de una sala a una cuenta que no sea alumno ni maestro, y que `GET /api/admin/salas`, en «próximas» y en «pasadas», responde 200.
5. **Mutaciones propias**, cada una con copia previa en `scratchpad/n58/ayudas-envivo.tester-copia.ts`, un ancla única, una sola corrida, restauración con `cp` y `cmp` idéntico:
   - **M-A:** `    if (admins > 0) {` → `    if (admins > 999) {`. Corrido el archivo completo, solo. Cayeron ATQ-N58-01a (`promise resolved … instead of rejecting`), 01b, 02a, 02i y 04a (`expected 2 to be +0`): 5 de 15.
   - **M-B:** `      if (error instanceof Revertida) return error.valor` → la misma comparación por mensaje (`error instanceof Error && error.message === "revertir (N-58)"`). Corrido `-t "ATQ-N58-02b"`: cayó con `promise resolved "'no soy la reversión'" instead of rejecting`.

## No atacado y por qué
- **SA-1 y SA-2:** no las repetí. Las corrió el programador con los resultados que anuncia el plan, y no hacía falta tocar de nuevo «No se toca».
- **M-3 y M-4:** el programador ya las reportó, y M-A y M-B las cubren desde mis casos.
- **La suite completa del backend:** la corre el manager al cerrar.
