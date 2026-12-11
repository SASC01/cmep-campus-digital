> **Nota del orquestador (2026-12-10):** texto literal del humano que abrió el cambio de hoja de ruta y el encargo de exámenes (sus puntos 1 a 4), extraído de la transcripción de la sesión de forma mecánica, sin retocar. Su punto 5 es el documento del cliente, en `documento-del-cliente.md`.

CAMBIO DE HOJA DE RUTA (decisión del cliente, comunicada por el humano el 2026-12-10) Y ENCARGO NUEVO: EXAMENES

1. QUÉ CAMBIA
El cliente dio luz verde para pausar lo que resta de ENVIVO y pidió avanzar con el módulo de exámenes antes de la limpieza y del DEPLOY.
Queda en pausa, sin perderse: el adaptador del MP4 (sigue esperando la API del proveedor), la limpieza final de ENVIVO (N-58 incluida), las comprobaciones humanas de 01g2c, 01i, 01d2 y 01jb, y el PR final.
Orden nuevo: EXAMENES → encargo de UX/UI (ESTADO.md §2b) → limpieza final de ENVIVO, retiro de compatibilidad e higiene de pruebas → DEPLOY. Lo que venía después de DEPLOY (NOTIFICACIONES, ADMIN-02) no cambia, salvo lo que EXAMENES necesite adelantar. El adaptador del MP4 entra cuando llegue la API.
Registra este cambio en ESTADO.md (hoja de ruta y §2b) como decisión del 2026-12-10, sin borrar las filas pendientes de ENVIVO de la §3.

Reglas de siempre: plan del arquitecto antes de código, PARADA antes de migraciones, un commit por subentrega que hago yo, los agentes no hacen commit ni push, merge commits (nunca squash), `.env` nunca entra al repositorio, nada de dependencias ni proveedores nuevos sin mi aprobación.

2. PASO 0 · RESPÓNDEME ESTO PRIMERO, SIN TOCAR NADA
0.1 La rama. `feat/envivo-02-grabaciones-y-recurrentes` lleva 11 commits sin llegar a `main` y dos migraciones (`envivo_01d2_cerrada_en`, `envivo_01j_series`) que campus_dev ya tiene aplicadas. Dame tu recomendación entre:
  (a) un PR de ENVIVO-02 ahora, tal como está, con lo pendiente anotado en ESTADO.md (N-58, la limpieza, las comprobaciones humanas y el MP4), y EXAMENES en una rama nueva desde `main`;
  (b) EXAMENES en una rama que sale de la punta de ENVIVO-02, y el PR de ENVIVO-02 se hace después;
  (c) EXAMENES desde `main` sin fusionar ENVIVO-02. Mi asesor la descarta por el desfase de migraciones con campus_dev; dime si ves otra razón.
  Di qué pasa en cada una con N-58, que yo había decidido arreglar «antes del PR final».
0.2 `git status` muestra sin rastrear `.claude/skills/` (19 skills de emilkowalski/skills, commit f2a50de, MIT; son para el encargo de UX, no para este) y `.agents/`. Dime qué contiene `.agents/` y propón si entran en un commit `chore` o van a `.gitignore`. `docs/trabajo/DEPLOY-investigacion-vps.md` sigue sin rastrear a propósito.
0.3 Los requisitos de abajo son nuevos. Dime cómo se registran según el proceso (enmienda a PRD.md con un DOCS, como DOCS-04, o dentro del propio encargo) y qué RF y RN de PRD.md ya hablan de exámenes, si alguno.

3. LO QUE MI ASESOR YA VIO EN EL REPOSITORIO (verifícalo)
- `schema.prisma` no tiene ciclo escolar, materia ni parcial; hoy solo existe `Clase`. El documento del cliente los da por existentes. El plan debe decir cómo se representan (¿una clase es una materia en un ciclo?) y qué migración piden.
- NOTIFICACIONES no está construido: los eventos se encolan (`core/eventos`, `adapters/queue/colas.ts`) pero no hay consumidores ni campana. El documento pide avisar al maestro y a la administración del inicio, de las salidas y de los cierres. El plan debe proponer lo mínimo para EXAMENES (por ejemplo, un panel de seguimiento del examen para el maestro y el administrador) y qué se deja encolado para NOTIFICACIONES, como decisión mía.
- Ya existen y se pueden reutilizar: autenticación y permisos por rol, MinIO con `Archivo` para las imágenes, y el worker de pg-boss (candidato para cerrar los intentos al vencer el plazo aunque el navegador esté cerrado).
- La cámara (`getUserMedia`) solo funciona en contexto seguro: en desarrollo sirve en `127.0.0.1` y `localhost`; en producción exige HTTPS, que llega con DEPLOY.
- El navegador de mi asesor no tiene cámara ni micrófono: las comprobaciones de cámara las hago yo en Chrome. Tenlo en cuenta al escribir las comprobaciones humanas.

4. QUÉ PIDO
- Un plan del arquitecto SIN código, en subentregas chicas, con el modelo de datos y el SQL a la vista antes de cualquier migración.
- Las «decisiones que requieren confirmación» del documento (su sección 4), más las que salgan del punto 3, como DH numeradas con sus consecuencias y tu recomendación. Ninguna política que afecte calificaciones se programa antes de que yo la decida.
- Por cada subentrega, una comprobación en navegador de 7 puntos como máximo, diciendo cuáles necesitan cámara.
- Si algo del documento no se puede cumplir tal cual en un navegador (detectar salidas, bloquear copiar y pegar, distinguir recarga de cierre de pestaña, teléfono bloqueado), dilo en el plan con lo que sí se puede garantizar.
