# Plan — ENVIVO-01 · clases en vivo con BigBlueButton
Estado: **LISTO, Enmienda 5 (2026-11-23)**: 01c cerrada (`3b70f0f`); la corrección ENVIVO-01c2 (§E5) va antes de 01d; §E5 manda en lo que toca. Antes: **LISTO, Enmienda 4 (2026-11-23)**: 01b cerrada (`601332e`); 01c lista con §E4, que manda sobre §E3, §E2 y §E1 en lo de 01c. Antes: **LISTO, Enmienda 3 (2026-11-18)**: aprobado por escrito por el humano el 2026-11-17 (PB-1 a, PB-2 a y las DH en a); 01a cerrada (`fff958a`); 01b lista con §E3, que manda sobre §E2 y §E1; 01d condicionada a las comprobaciones 2 y 3 (PARADA si fallan). Antes: **BLOQUEADO (parcial), Enmienda 2 (2026-11-17)** (§E2 manda sobre §E1); antes, Enmienda 1 (2026-11-17) sobre la revisión del manager; lo vigente para la aprobación está en §E1.1 a §E1.3. Antes (versión original): ENVIVO-01a, 01b y 01c están **LISTOS** y pueden aprobarse y arrancar ya. ENVIVO-01d espera **PB-1** y el resultado de las tres comprobaciones (§D-1); ENVIVO-01e espera **PB-2**. Las subentregas de frontend (01f a 01i) dependen de las de backend y llevan una enmienda corta de arranque (§D-R0). Las DH-01 a DH-18 traen una opción por omisión y no bloquean: el plan está escrito con la recomendada.
Carril: **sensible** (migración de Prisma en 01b; `middleware/` en 01c, por el sexto paso de las salas; `infra/` en 01a, por el retiro de LiveKit; restricción de acceso: el alumno restringido no obtiene entrada ni grabaciones). Aprobación **explícita y por escrito** del humano.
Requisitos: RF-20 y RF-22 (en parte, abajo), RF-23, RF-40, RF-41, RF-42 (en parte), RF-63 (el bloque de grabaciones), RF-75, RF-76, RF-77; RN-03 (alumno restringido), RN-10 (clase archivada y borrado definitivo), RN-12; RNF-06, RNF-09, RNF-10; PRD §6 (vistas "Desde DOCS-05"); PRD §11, preguntas 7, 9 y 18 a 22 (las que cierra este plan, en "Preguntas bloqueantes" y "Decisiones para el humano").

Rama: `feat/envivo-01-clases-en-vivo`, creada desde `main` = **`21de3c3`** (merge de FORO-01, PR #40). Base de "No se toca": **`21de3c3`**, fuera de los paquetes y, dentro de ellos, para 01a; para las siguientes, dentro de los paquetes, el commit de la subentrega anterior (`AGENTS.md`, "Commits y cierre de subentregas"). El plan se leyó contra el árbol de `d03368b`; los paquetes no cambiaron entre `d03368b` y `21de3c3` (dato del orquestador). `docs/trabajo/DEPLOY-investigacion-vps.md` es del humano y `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md` es del orquestador: este plan no los toca.

**Proveedor (regla 11), aprobación escrita del humano, literal:** "Apruebo Aulas en Vivo como proveedor alojado de BigBlueButton para desarrollo, con su plan gratuito. Para producción siguen pendientes la aprobación del gasto por el cliente y la cuenta a nombre del colegio; no la doy por aprobada." Así, en este plan Aulas en Vivo está aprobado **solo para desarrollo**. Nada del plan da por aprobada la producción ni propone pasos contra `prod`: la cuenta del colegio, su URL y su secreto en el servidor, el aviso de grabación lista conectado a la URL pública y la grabación de punta a punta son de DEPLOY, como pendientes (§"Documentos a actualizar", fila de `ESTADO.md` §3). `BBB_URL` y `BBB_SECRET` de la cuenta de prueba ya están en `backend/.env`, puestos por el humano; ningún agente los lee, los pide ni los escribe.

Prefijo de los ids de las pruebas: **`VIVO-`** (las del programador, `VIVO-1A01`…; las del tester, `ATQ-VIVO-…`). `rg "\b(ENV|VIVO|EV1)-[0-9A-Z]" backend frontend shared` no da ninguna coincidencia hoy.

Entrada de diseño aprobada: `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` (citada como "inv. §n"). Decisiones que este plan no reabre: BigBlueButton por su API con un proveedor alojado detrás de `adapters/live` (D-33); LiveKit descartado y retirado en la primera subentrega (DH-03 a de DOCS-05); las grabaciones se copian a nuestro almacenamiento y quedan ligadas a su clase; nada se borra automáticamente y solo el administrador borra grabaciones; la clase vinculada recibe las grabaciones en cuanto están listas; en `dev` no hay URL pública y las grabaciones se recuperan por sondeo; la plataforma sale sin NOTIFICACIONES; fuera de `prod` no sale un correo real y las pruebas nunca llaman al proveedor.

## §E5. Enmienda 5 (2026-11-23)

Enmienda corta: **ENVIVO-01c2 · corrección del adaptador de BigBlueButton tras la comprobación 2**, sobre **`3b70f0f`** (01c cerrada), por el diagnóstico de `aprobacion.md` ("Comprobación 2 del paso cero…" hasta "Segunda pasada del guion de diagnóstico", 2026-11-23). Copia previa: 1544 líneas, `fd126ba2…4502`. **§E5 manda sobre lo anterior en lo que toca** (el adaptador, el paso cero y VIVO-1A03/1A04). No cambia el SQL, las rutas, los textos, los códigos, el puerto ni ninguna decisión del humano. Búsquedas con la exclusión de §E1.4.

**Lo que el humano aprueba, en llano:** el proveedor rechaza la firma de una llamada cuando un nombre lleva espacios escritos como `%20`, y la acepta cuando van como `+`; además, su lista de grabaciones viene envuelta en otra etiqueta. Por eso hoy fallaría entrar a cualquier clase en vivo con el proveedor real (las pruebas usan un doble y no lo ven). Esta corrección cambia solo esas dos cosas del adaptador, en un commit propio de 4 archivos, sin decisiones nuevas. Después repites `crear` en tu terminal para confirmar.

**Estado del plan:** **LISTO.** ENVIVO-01c2 arranca cuando el manager verifique esta enmienda y el humano la apruebe. 01d sigue esperando la comprobación 2 y la 3 (§E5.5). Sin decisiones para el humano en esta enmienda.

| Punto | Qué cambia | Dónde |
|---|---|---|
| 1 | Subentrega ENVIVO-01c2, base `3b70f0f`, 4 archivos, un commit | §E5.1 |
| 2 | `codificar`: el espacio sale como `+`; la regla exacta del alfabeto de salida | §E5.2; VIVO-1A03, VIVO-1A04 |
| 3 | `pedir`: la raíz `response` o `root`, en toda llamada; las dos o ninguna, 503; lo de la lista de grabaciones va a 01d | §E5.3 |
| 4 | Lista cerrada (VIVO-1A03 y VIVO-1A04), casos nuevos VIVO-1A30 a VIVO-1A37 y C-21 (ATQ-VIVO-03) | §E5.4 |
| 5 | El paso cero después de la corrección | §E5.5; §D-1 |
| 6 | Riesgo R-21 (un proveedor que se aparta del estándar); la forma `+` sirve también para BigBlueButton estándar | §E5.6 |
| 7 | Documentos: `adapters/README.md` y `comprobaciones.md` | §E5.7 |

### §E5.1. ENVIVO-01c2: alcance, "Se toca" y "No se toca"
**"Se toca" (4 archivos, por grep: `rg -n --glob '!**/.env*' "%20|sin returncode|_\.~%&=|response>" backend/src/adapters/live backend/src/scripts backend/test` y lectura de `bbb.ts`):**
1. `backend/src/adapters/live/bbb.ts` (`codificar`, `pedir` y el comentario de cabecera).
2. `backend/src/adapters/live/bbb.test.ts` (lista cerrada de §E5.4 y los casos nuevos, al final).
3. `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts` (**C-21**, del tester).
4. `backend/src/adapters/README.md` (la línea 22 de la codificación y una de la raíz).

Más `docs/trabajo/ENVIVO-01-clases-en-vivo/comprobaciones.md`, que escribe el programador al cerrar cada comprobación (no cuenta).

**No se toca:** todo lo demás; en particular `core/envivo/proveedor.ts` (el puerto no cambia), `adapters/live/index.ts`, `scripts/comprobar-bbb.ts` (el script usa `firmar` y `pedir` del adaptador: hereda la corrección sin cambiar), el doble, `config/`, `test/setup.ts`, las demás `*.ataque` de `adapters/live/` y `scripts/` (vigiladas, §E5.4) y todo lo de 01b y 01c.

**Un commit propio**, `fix(envivo): ENVIVO-01c2, espacio como + en la firma y raíz <root> de BigBlueButton`. Suites: la del backend completa al cerrar (Docker y red, PA-3); no toca `shared/` ni el frontend.

### §E5.2. `codificar`
- **Regla:** `encodeURIComponent(valor)`, después `!'()*` como `%XX` en mayúsculas (como hoy) y, al final, cada `%20` como `+`. La salida solo tiene `A-Za-z0-9`, `-`, `_`, `.`, `~`, `%XX` con hexadecimales en mayúsculas y `+`.
- **Por qué no hay ambigüedad ni inyección:** un `+` escrito por la persona sale como `%2B` y un `%` como `%25` antes del reemplazo, así que el `+` de la salida solo puede venir de un espacio, y un «%20» escrito por la persona sale como `%2520` (el reemplazo no lo toca). `&` y `=` siguen como `%26` y `%3D`.
- **`!'()*` siguen codificados:** el proveedor los acepta de las dos formas (segunda pasada), y codificados son lo que `fetch` no reescribe; así lo firmado sigue siendo lo enviado.
- **`join` usa el mismo `firmar`:** el enlace de entrada lleva `fullName` con `+`, y el navegador lo envía tal cual.
- **Comentario de cabecera** (líneas 16 y 17 de `bbb.ts`), que pasa a decir: «La consulta se firma exactamente como se envía: los valores se codifican con encodeURIComponent, más los caracteres que deja pasar y que fetch o el navegador volverían a codificar (!'()*), y el espacio como + (ENVIVO-01c2: el proveedor rechaza la firma con %20; la forma + es la de los ejemplos de BigBlueButton y vale también para un servidor estándar).»

### §E5.3. `pedir`: la raíz `response` o `root`
- **Para toda llamada:** de las claves de primer nivel del XML leído, se toma la que sea `response` o `root`. **Exactamente una** de las dos y que sea un nodo (no una lista ni un texto): se usa. **Ninguna, las dos, o repetida** (dos `response`, dos `root`, una de cada): `503` «XML sin returncode», como hoy. Una declaración `<?xml …?>` no cuenta.
- **No se debilita nada:** el `returncode`, el `messageKey` y la causa se leen igual del nodo elegido; la lista cerrada de claves (T-01) y la barrera de lo sensible (T-05) se aplican igual; `redirect: "error"` (T-02) no cambia; los límites de entidades del lector, tampoco.
- **Pendiente para la enmienda de arranque de 01d:** la forma de la lista de grabaciones dentro de `<root>` (si va en `recordings/recording`, como en BigBlueButton estándar). Solo se verá con una grabación real (comprobación 2 y 3). Hasta entonces, `listarGrabaciones` lee `recordings/recording` del nodo elegido, como hoy.

### §E5.4. Pruebas
**Lista cerrada de pruebas normales** (grep de §E5.1; las cambia el programador):
- `bbb.test.ts:123-136` (VIVO-1A03): `CONSULTA_CREATE` y `CONSULTA_JOIN` pasan cada `%20` a `+` (`…name=Matem%C3%A1ticas+%26+F%C3%ADsica+%3D+1+%28O%27Brien%29…` y `…fullName=Jos%C3%A9+P%C3%A9rez…`), y los cuatro valores de `VECTORES` se recalculan **aparte** con `node:crypto` sobre el texto literal nuevo (nunca con `bbb.ts`), con el comando en el resumen.
- `bbb.test.ts:225` (VIVO-1A04): la expresión `/^[A-Za-z0-9\-_.~%&=]+$/` suma `+`: `/^[A-Za-z0-9\-_.~%&=+]+$/`.
- Nada más: `bbb.test.ts:374` («XML sin returncode» con `<otra>cosa</otra>`) sigue dando 503 con la regla nueva.

**Casos nuevos** (al final de `bbb.test.ts`; ids `VIVO-1A30` a `VIVO-1A37`, que no existen hoy):
- **VIVO-1A30** El espacio como `+`, también al principio, al final y doble: `" a  b "` ⇒ `+a++b+`; la consulta enviada es la firmada.
- **VIVO-1A31** Un `+` literal sale como `%2B` y un «%20» escrito por la persona como `%2520`.
- **VIVO-1A32** El valor «José Peña (O'Neil) 3°B» en `name` de `create` y en `fullName` de `join` da la consulta literal `Jos%C3%A9+Pe%C3%B1a+%28O%27Neil%29+3%C2%B0B`, con su checksum calculado aparte.
- **VIVO-1A33** El alfabeto de salida: para una lista de valores con todos los caracteres ASCII imprimibles, acentos y un emoji, `codificar` solo produce `A-Za-z0-9-_.~`, `%XX` en mayúsculas y `+`.
- **VIVO-1A34** `getRecordings` con raíz `<root>` (`SUCCESS`, `noRecordings`) se lee igual que con `<response>`; `getMeetingInfo` con raíz `<root>`, también.
- **VIVO-1A35** Un XML sin `response` ni `root`, con las dos, con dos `root` o con `<root>` de texto ⇒ `503` «XML sin returncode», sin URL, secreto ni firma.
- **VIVO-1A36** Raíz `<root>` con contenido hostil: un `messageKey` fuera de la lista cerrada, uno que repite el secreto o el host y uno con una firma enviada (los centinelas de T-01 y T-05) no pasan a la causa, igual que con `<response>`.
- **VIVO-1A37** `abrirSala` con el nombre que usa el `crear` del script (`comprobar-bbb.ts:229`, «Campus Digital: sala de prueba»; el script no cambia) firma con `+`: la URL que registra el `fetch` falso lleva `name=Campus+Digital%3A+sala+de+prueba`.

**C-21** (lo aplica **el tester, en la ronda 0**; texto fijo): `backend/src/adapters/live/bbb-01a-r1.ataque.test.ts`, ATQ-VIVO-03:
- Líneas 226-227, el comentario pasa a: «// Nombre con espacio, +, &, =, #, %, !'()*, ñ y un emoji. La consulta esperada se escribió a mano: encodeURIComponent más !'()* en %XX y el espacio como + (ENVIVO-01c2, C-21: el proveedor rechaza la firma con %20), y el resto de los parámetros de create en su orden.»
- Línea 230 (`CONSULTA_ESPERADA`) y línea 270 (la consulta de `join`): los tres `%20` del nombre pasan a `+`: `name=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80` y `fullName=a+b%2Bc%26d%3De%23f%25g%21h%27i%28j%29k%2Al+%C3%B1+%F0%9F%98%80`. Los checksums los calcula la propia prueba con `createHash` sobre ese texto (líneas 246-248 y 271): no cambian de forma. Los cuatro algoritmos siguen cubiertos.
- **No necesitan C-n** (vigiladas): `bbb-01a-r1.ataque.test.ts:162` («XML con dos response», sigue en 503), `bbb-01a-r2` y `-r3` (sus respuestas con `<response>` siguen leyéndose; ninguna fija `%20`), `comprobar-bbb-01a-r1` a `-r4` (ATQ-VIVO-93 recalcula la firma sobre la consulta enviada; ATQ-VIVO-101 «+ contra %20» es sobre la URL del video, no sobre `codificar`), `envivo-01a-r1` y `-r2` (no leen la codificación).
- **El C-n pendiente de M-02** (ATQ-VIVO-C01 de `envivo-01c-r1.ataque.test.ts`, la precondición que se traga el fallo) **no va en esta corrección:** es de 01c y no del adaptador. Va a la enmienda de arranque de 01d, que decide si se arregla o se declara redundante con ATQ-VIVO-D02a.

### §E5.5. El paso cero después de la corrección
**(Manda sobre §D-1 en este orden.)** Con el commit de 01c2:
1. **El humano repite** `npm run envivo:comprobar -- crear` en su terminal.
2. **Si vuelve a fallar con `checksumError`:** PARADA. La inferencia (que `name` de `create` se comporta como `meetingID` de `getMeetingInfo`) era falsa; se diagnostica con el guion temporal de solo lectura, si el humano lo autoriza otra vez.
3. **Si falla con otra clave** (por ejemplo, del plan gratuito: `record=true`, `autoStartRecording` o `maxParticipants=53`): PARADA y **decisión del humano** con las opciones que dé la clave (pedir al proveedor el permiso, o pasar ese parámetro por configuración). No se cambia nada a ciegas.
4. **Si pasa:** sigue la comprobación 2 (el humano entra unos 7 minutos con el enlace de moderador; el programador anota lo de G-04 y si `getRecordings` lista la grabación en `<root>`) y la 3 (el MP4). Después, la enmienda de arranque de 01d.
- **Preguntas al proveedor** (el orquestador por medio del humano, sin bloquear): las de la pregunta 22 del PRD y PB-1 (b) siguen; se suman dos: si su servicio exige la forma `+` del espacio en la consulta firmada, y si `getRecordings` responde siempre con raíz `<root>` y la lista en `recordings/recording`. (En la bitácora no encontré un texto propio de "tres preguntas" del programador; si existe en otro lugar, se agregan tal cual.)

### §E5.6. Riesgo y compatibilidad
- **R-21.** Este proveedor se aparta de BigBlueButton estándar en dos puntos (la firma con el espacio y la raíz de `getRecordings`); otro proveedor podría no hacerlo, o hacerlo de otra forma. **Mitigación:** la forma `+` es la de los ejemplos oficiales de BigBlueButton y un servidor estándar firma la cadena tal como la recibe, así que una sola forma vale para los dos; aceptar `response` o `root` tampoco cambia nada con un servidor estándar. **No hace falta configuración.** Al cambiar de proveedor, el paso cero (comprobaciones 1 a 3) se repite.

### §E5.7. Documentos
- `backend/src/adapters/README.md` (línea 22): la codificación dice también «y el espacio como `+` (ENVIVO-01c2)», y una línea nueva: «`pedir` acepta como raíz `response` o `root` (el proveedor de desarrollo responde `getRecordings` con `<root>`); cualquier otra forma es 503.» Entra en "Se toca".
- `comprobaciones.md`: lo escribe el programador al cerrar cada comprobación (el resultado de `crear` y, después, de la 2 y la 3).
- Ningún documento de `docs/` fuera de `docs/trabajo/` cambia en 01c2.

## §E4. Enmienda 4 (2026-11-23)

Enmienda corta de arranque de **01c** (salas del administrador, `requireInvitacion` y «Próximas»), sobre el árbol de **`601332e`** (01b cerrada) y la revisión final de 01b (`revision.md`, "Revisión final — ENVIVO-01b (2026-11-22)", puntos 5, 6 y 7 (d)). Copia previa: 1432 líneas, SHA-256 `5b76bcdd…e7f6` (`aprobacion.md`). **§E4 manda sobre §E3, §E2, §E1 y el resto del plan en lo de 01c.** No cambia el SQL de §E2.1, ni el puerto, el adaptador o el doble de 01a, ni ninguna decisión del humano. Las búsquedas de esta enmienda excluyeron `**/.env` y `**/.env.*` (§E1.4).

**Lo que el humano aprueba al aprobar esta enmienda, en llano** *(versión del manager, verificación de la Enmienda 4)*: Es el ajuste del plan de la parte de las salas del administrador al código que ya quedó en 01b, sin decisiones nuevas. Las salas se comportan como las clases en vivo de una clase: el administrador las programa, edita y borra, y una sala que ya se abrió no se cambia ni se borra; los invitados entran cuando el administrador ya la abrió, con el cupo de 50. Lo que aprendimos en 01b (cuando editar o borrar coincide con la apertura, el cursor de una lista que se usa en la otra) queda escrito como requisito con su prueba. Se toca un paso de la cadena de permisos (`middleware/`, carril sensible), como ya estaba aprobado; la regla que lo protege exige que toda ruta de salas pase por ese paso. 01c toca **28 archivos**: no se parte.

**Estado del plan:** **LISTO.** 01c puede arrancar cuando el manager verifique esta enmienda. Sin decisiones para el humano en esta enmienda (la de `copiarReferenciasDeOrigen` es de 01e: §E4.7).

| Punto | Qué cambia | Dónde |
|---|---|---|
| 1 | C-5 a C-8 con texto literal contra `601332e`; E6 es prueba **normal** (lista cerrada, la cambia el programador); quién aplica cada C-n y en qué ronda | §E4.1 |
| 2 | Inventarios (1) a (6) de 01c contra `601332e` | §E4.2 |
| 3 | Las tres lecciones de 01b como requisitos y pruebas: el `409` de una sala que se abre a la vez (relectura de T-09), el candado de la sala antes de leer su `trabajo_id` (ATQ-VIVO-B02a) y el cursor de `GET /admin/salas` con el filtro del momento y la pertenencia a «salas» (T-08) | §E4.3; VIVO-1C30 a VIVO-1C34 (los ids 1C09 a 1C2x ya son los de autorización) |
| 4 | La entrada a una sala reutiliza `decidirEntradaDeAsistente` y `exigirSesionAbierta` (con `tipo: "sala"`) y el `modoDeApertura` del doble; `core/envivo/entrada.ts` y `handlers/envivo/sesiones.ts` **no** se tocan; `core/envivo/sesiones.ts` sí (los textos de la sala) | §E4.4 |
| 5 | `middleware/` contra el código real; el texto de ESSENTIALS "Autorización" (§E1.2, 6b) se precisa | §E4.5; §E1.2 |
| 6 | "Se toca" de 01c: 28 archivos (antes ~29), con la lista numerada; lista cerrada y vigiladas | §E4.6 |
| 7 | Los C-n los aplica el tester (ronda 0 y 0 bis); el `meetingID` de una sala lo genera `adapters/db/salas.ts` | §E4.1, §E4.6 |
| 8 | Notas que no son de 01c: 01f, NOTIFICACIONES y la pregunta de 01e | §E4.7 |
| Verificación de la Enmienda 4 | H-01: la guarda copia para `/salas/` las dos reglas de `/clases/` (`segmentoDeSalaInvalido` y `SALAS_COMODIN`), con su caso; el texto de ESSENTIALS, el del manager. H-02: la llave foránea de una clase invitada que se borra en medio da `400 VALIDACION`, no 500 (VIVO-1C35). H-03: trece `*.ataque` de ENVIVO. La nota de 01e, precisada. El párrafo en llano, el del manager | §E4.2, §E4.3, §E4.5, §E4.6, §E4.7; §E1.2 6b |
| Arbitraje de la ronda 1 de 01c (T-10) | Editar una sala reemplaza sus invitaciones por diferencia (con la sala bloqueada: crear primero las que entran, borrar después las que salen); PA-07 en 0; los hermanos con caso. Sin decisión del humano (no cambia rutas, textos, códigos ni esquema). Notas para 01d (T-11), 01e (orden de bloqueo) y 01h (O-28) | §E4.3; §D-4; §E4.7 |

### §E4.1. C-5 a C-8 y E6, con texto literal contra `601332e`, y quién los aplica
Los aplica **el tester**, nunca el programador (§E3.2, G-03). **Ronda 0** (texto fijo, antes de que el programador empiece): C-5, C-7 y C-8. **Ronda 0 bis** (después del primer resumen del programador): C-6, porque su cifra sale del código nuevo, y la comprobación de arranque de §D-R0. **E6 no es `*.ataque`:** es una prueba normal de integración (`bloqueo-usuario.integracion.test.ts`), así que va en la **lista cerrada** y la cambia **el programador**, con el texto de abajo.

- **C-5** `backend/test/sesiones-y-cadena.ataque.test.ts` (ronda 0):
  - Después de la línea 599 (el final del comentario «// ENVIVO-01b, C-1 …ninguna es pública.»), se agrega: «// ENVIVO-01c, C-5 (§D-3, rutas 6 a 12): se agregan exactamente las 10 entradas de las salas del administrador y «Próximas»: GET, HEAD y POST de /api/admin/salas; GET, HEAD, PUT y DELETE de /api/admin/salas/:salaId; POST de /api/envivo/salas/:salaId/entrada; GET y HEAD de /api/envivo/proximas. Ninguna crea cuentas ni cambia roles y ninguna es pública. printRoutes anida /:salaId bajo /api/admin/salas, y /salas y /proximas bajo /api/envivo; el análisis por sangría los reconstruye.»
  - El título del `it` (línea 600): «…FORO-01a, FORO-01b y ENVIVO-01b: ninguna crea admins…» pasa a «…FORO-01a, FORO-01b, ENVIVO-01b y ENVIVO-01c: ninguna crea admins…».
  - La lista ordenada (`[...rutas].sort()`, el orden de JavaScript) suma diez entradas, cada una en su lugar: `"DELETE /api/admin/salas/:salaId"` después de `"DELETE /api/admin/clases/:claseId/maestros/:maestroId"`; `"GET /api/admin/salas"` y `"GET /api/admin/salas/:salaId"` después de `"GET /api/admin/resumen"`; `"GET /api/envivo/proximas"` después de `"GET /api/clases/inscritas"`; `"HEAD /api/admin/salas"` y `"HEAD /api/admin/salas/:salaId"` después de `"HEAD /api/admin/resumen"`; `"HEAD /api/envivo/proximas"` después de `"HEAD /api/clases/inscritas"`; `"POST /api/admin/salas"` después de `"POST /api/admin/maestros/lote"`; `"POST /api/envivo/salas/:salaId/entrada"` después de `"POST /api/clases/unirse"`; `"PUT /api/admin/salas/:salaId"` después de `"PUT /api/admin/clases/:claseId"`.
- **C-6** `backend/test/lecturas-fx-r1.ataque.test.ts` (ronda 0 bis):
  - La lista de la línea 805 suma, entre `"adapters/db/recursos.ts:2",` y el comentario de ENVIVO-01b (línea 842), `"adapters/db/salas.ts:<n>",` con «// ENVIVO-01c, C-6 (§"Acceso a datos"): listarSalas y leerSala corren en la instantánea única. El conteo es del texto del archivo; el número lo declara el programador.».
  - El título (línea 758): «…las treinta lecturas (…cinco de foros y una de sesiones en vivo)» pasa a «…las treinta y `<n>` lecturas (…cinco de foros, una de sesiones en vivo y `<n>` de salas)», con `<n>` en letra (previsto: dos, «treinta y dos»).
- **C-7** `backend/test/lecturas-fx-r2.ataque.test.ts` (ronda 0):
  - La lista de la línea 988 suma, entre `"inscripcion",` (línea 996) y `"maestroDeClase",` (línea 997), `"invitacionDeSala",` con «// ENVIVO-01c, C-7 (§D-4): editar una sala reemplaza sus invitaciones con deleteMany.». Borrar una sala usa `sesionEnVivo.deleteMany`, que ya está en la lista (C-3).
  - El título (línea 976): «…dudas, participaciones de foro y sesiones en vivo; nada borra…» pasa a «…dudas, participaciones de foro, sesiones en vivo e invitaciones de sala; nada borra…».
- **C-8** `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (ronda 0): después de `"sesionEnVivoId",` (línea 264), antes de `])`, se agrega «  // ENVIVO-01c, C-8 (§"Cambios por capa", shared): el prefijo de salaIdSchema de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.» y `  "salaId",`.
- **E6** `backend/test/bloqueo-usuario.integracion.test.ts` (lista cerrada, la cambia el programador):
  - Después de la línea 695 (el comentario de ADMIN-01e) se agrega «  // ENVIVO-01c (§D-4, «Próximas»): proximas.ts (una sola consulta con UNION ALL de las clases inscritas, las impartidas y las salas invitadas).»
  - El título (línea 696): «…copias-de-archivos.ts y gestion-de-usuarios.ts usan SQL…» pasa a «…copias-de-archivos.ts, gestion-de-usuarios.ts y proximas.ts usan SQL…».
  - La lista ordenada suma `"proximas.ts",` entre `"invitaciones.ts",` y `"publicaciones.ts",`.
  - **Restricción:** `adapters/db/salas.ts` no usa `$queryRaw` ni `$executeRaw` (el sexto paso es un `findFirst` de Prisma con `some`/`OR`; el candado es un `updateMany`, §E4.3). Si la necesitara, PARADA.

### §E4.2. Inventarios de 01c contra `601332e`
**(1) Las pruebas que leen el código**, contra los archivos nuevos y cambiados de 01c (§E4.6):
- **`envivo-sesiones.integracion.test.ts:201` (VIVO-1B06)** lee `handlers/envivo/sesiones.ts` y fija sus `encolar`/`cancelar` en el orden `["encolar", "cancelar", "encolar", "cancelar"]`. **01c no toca ese archivo:** el handler de las salas es otro (`handlers/envivo/salas.ts`) y comparte solo el tipo `OpcionesDeEnVivo` (`import type` desde `./sesiones.js`). Vigilada. 01c suma su propio caso con la misma regla sobre `handlers/envivo/salas.ts` (VIVO-1C34).
- **C-20 / ATQ-VIVO-30** (`envivo-01a-r1.ataque.test.ts:42`, ya con el texto de C-20): los archivos de producción de `core/envivo/` solo importan de `core/` (rutas relativas que no salen de `core/`) y de `@campus/shared`. **Restricción para `core/envivo/salas.ts`:** importa `AppError` de `../errores.js`, lo que necesite de `@campus/shared` y, de `./sesiones.js` y `./entrada.js`, lo que reutiliza; nada de `node:crypto` (el `meetingID` lo genera `adapters/db/salas.ts`, G-02) ni de `adapters/`.
- **Las trece `*.ataque` de ENVIVO** (once de 01a y `envivo-01b-r1` y `envivo-01b-r2`; H-03: no catorce), más las cinco de otros encargos ya cambiadas por los C-n: las de 01a prueban el adaptador, el script y la configuración (01c no los toca); `envivo-01b-r1` y `-r2` prueban las rutas 1 a 5 por la API (ATQ-VIVO-B04c recorre solo esas cinco). Vigiladas. ATQ-VIVO-30 (`fast-xml-parser`, `process.env`, `console`) y ATQ-VIVO-31/70 (las variables de `test/setup.ts`): 01c no agrega variables ni importaciones de infraestructura.
- **E7** (`bloqueo-usuario.integracion.test.ts:738`): `bloqueo-usuario` solo desde `adapters/db`. Restricción.
- **Las de guarda de `middleware/`:** `guarda-clase-r1.ataque` y `-r2` (corren ESLint con `eslint.config.mjs` sobre rutas sintéticas), `guarda-ch-r1`/`-r2`/`-r3`, `guarda-r2`, `nombres-guarda-r3`, `sexto-paso-02a-r1`, `guarda-todas-las-rutas.integracion`, `guarda-clase.integracion`, `middleware-orden.integracion`, `protegido-clase-archivada.test.ts`, `middleware/index.test.ts:43-57` (las dos marcas de hoy). `rg -n --glob '!**/.env*' "salaId|/salas" backend frontend/src shared/src` → **0**: ninguna registra una ruta con `:salaId`, así que la regla nueva de la guarda no pone ninguna en rojo. Ninguna fija la lista de pasos posibles del sexto lugar (solo `marcaDeLaCadena` de las dos de hoy). Vigiladas. `middleware/index.test.ts` suma casos al final (no cambia los suyos).
- **Las que leen `src/` entero** (§E1.6): `lecturas-fx-r1` y `-r2` (C-6 y C-7), `temas-01a-r1` y `hilo-01c-r1` (ningún `FOR KEY SHARE`; `bloquearClase` solo en `bloqueo-clase.ts`: el candado de la sala se llama `bloquearSala`, vive en `adapters/db/salas.ts` y no es `bloquearClase`), `temas-01a-r3` y `arquitectura-cuentas-r1` (ningún `Unsafe`; `middleware/` sin `obtenerDb(` ni `adapters/db/cliente`: `require-invitacion.ts` usa `buscarDatosDeInvitacion` de `adapters/db/index.js`, como `pertenencia.ts`), `muro-c-r1` (01c no nombra las colas de avisos), `tareas-01b-r1` (nadie escribe en `notificaciones`), `higiene-de-pruebas` (ningún `.addHook(` ni método bloqueado en `require-invitacion.ts`; los bloqueos de tabla de las pruebas nuevas, con `NOWAIT`), `envivo-sin-livekit` (ningún archivo nuevo nombra el servidor de video anterior). Y las de comentarios (§E1.7: CAL-1A18, CAL-1B08, CAL2-A08, FORO-1A53 sobre `app.ts` y `adapters/db/index.ts`): los comentarios nuevos de esos dos archivos no nombran las palabras prohibidas, y `app.ts` conserva literal la línea de `forosHandler` (FORO-1A51); el registro nuevo, `app.register(salasEnVivoHandler, { prefix: "/api", ...envivoDeLaApp })`, va después del de `sesionesEnVivoHandler`.
- **(2) Conducta por conteo o sin observador:** las pruebas nuevas que cuentan trabajos de `pgboss.job` filtran por `data ->> 'sesionEnVivoId'` de la sala de la prueba, nunca cuentan trabajos de toda la base (la lección de ATQ-VIVO-B02b, que era intermitente por eso); y un caso de "no encola nada" afirma también que la acción ocurrió (la fila existe o se borró). Las pruebas de autorización que cuentan escrituras lo hacen sobre las filas de su sala.
- **(3) a (6):** no aplican: 01c no tiene interfaz, claves de caché ni listas que escriban la respuesta de una mutación. Lo que verá el frontend de estas rutas lo inventaría la enmienda de arranque de 01h.

### §E4.3. Las tres lecciones de 01b, como requisitos de 01c
- **El candado de una sala (ATQ-VIVO-B02a y el orden único de bloqueo).** Una sala no tiene clase: la fila que se bloquea es **la de la sala** (`sesiones_en_vivo`, con `clase_id IS NULL`). `adapters/db/salas.ts` define `bloquearSala(tx, salaId)`: un `updateMany` de `actualizado_en` sobre `{ id: salaId, claseId: null }` (toma `FOR NO KEY UPDATE` sin SQL propio, como `bloquearClase`); `count = 0` ⇒ `404 SESION_NO_ENCONTRADA` con el texto de la sala («Esa sala ya no existe.»). **Editar y borrar una sala toman ese candado primero y después leen la fila** (`trabajo_id`, `abierta_en`, `version`). La entrada del admin (`marcarSalaAbierta`, un `updateMany` de `abierta_en` sobre la misma fila) espera ese candado, así que editar, borrar y abrir la misma sala quedan en serie. Orden de bloqueo de las salas: **sala, después invitaciones** (la cascada) y, en 01d, **sala, después grabación**: coherente con "clase, después grabación" (§E1.8), porque una sala ocupa el lugar de la clase.
- **(Arbitraje de la ronda 1 de 01c, 2026-11-23; T-10)** «**Editar reemplaza las invitaciones por diferencia (arbitraje de la ronda 1 de 01c; T-10).** Con la sala ya bloqueada, se leen sus invitaciones actuales (una consulta); se crean **primero** solo las que entran (`createMany`) y **después** se borran solo las que salen (`deleteMany` por sus ids); las que se conservan no se tocan. Así la edición nunca toma la fila de una invitación a una clase y luego pide esa clase por la llave foránea, que es el orden inverso al del borrado definitivo de una clase (la clase primero y después, en cascada, sus invitaciones): no hay ciclo. Si una clase que entra se borró en medio, la llave foránea da el `400 VALIDACION` de H-02. Esto precisa lo que §D-4 decía con «editar: `deleteMany` y `createMany`».»
  - **Por qué no se bloquean las clases invitadas ni se reintenta** (`revision.md`, "Arbitraje de la ronda 1 — ENVIVO-01c", punto 1): tomarlas con `bloquearClase` daría `403 SIN_ACCESO_A_LA_CLASE` (el código equivocado para una sala), movería `actualizado_en` de cada clase, exigiría una consulta por clase dentro de un ciclo (regla 4) o SQL propio (contra §E4.1), y sumaría a las salas el candado de clase que esta sección descartó; reintentar o traducir `P2034` dejaría el interbloqueo en PostgreSQL y un `40P01` en el log cada vez, y escondería el defecto en lugar de quitarlo.
  - **PA-07 queda en 0:** no se admite ningún `40P01` como permitido. Si tras el remedio aparece uno, o un «Error no controlado» de esa carrera, es un hallazgo de la ronda 2. Los permitidos de antes (los `P2028` de `servicio-ocupado` y `cuentas-r3`) no cambian. C-7 no cambia: borrar las que salen sigue siendo `invitacionDeSala.deleteMany`.
  - **Los hermanos, cada uno con su caso** (con `formadasDetrasDe`, un `timeout` explícito y sin contar datos globales; ninguno termina en 500 ni deja un `40P01` en el log): (1) editar con X conservada contra borrar X (ATQ-VIVO-C01): 200, y al terminar X y su invitación ya no existen; (2) editar con X solo en la lista nueva contra borrar X: el `400 VALIDACION` de H-02, la sala y sus invitaciones de antes intactas y nada encolado; (3) editar con X solo en la lista vieja contra borrar X: 200, y el borrado termina después; (4) editar con salida de X y entrada de Y, contra borrar X y contra borrar Y: los resultados de (3) y (2); (5) crear contra borrar X: ya es VIVO-1C35a (400), y se afirma además que no hay `40P01`; (6) dos ediciones de la misma sala a la vez: `bloquearSala` las pone en serie, la segunda calcula la diferencia sobre lo que confirmó la primera (lee las invitaciones después del candado) y quedan exactamente los invitados de la segunda. Sin caso: editar contra dar de baja a una persona invitada (sin ciclo; O-26), borrar la sala contra borrar X (sin ciclo) y la entrada (no pide ninguna clase).
  - **Choques con el resto del plan:** ninguno. VIVO-1C04 («editar una sala reemplaza sus invitaciones») sigue valiendo: el resultado es el mismo conjunto de invitados; cambia solo cómo se escribe. El orden «sala, después invitaciones» de la viñeta anterior se conserva (todo ocurre después de `bloquearSala`).
- **El `409` de una sala que se abre a la vez (la relectura de T-09).** Editar y borrar usan `updateMany`/`deleteMany` condicionados (`abiertaEn: null` y, al editar, la `version`). Con el candado, la condición se cumple siempre que la lectura la vio cumplida; aun así, si la escritura no afecta filas, se relee la sala en la transacción y decide `motivoSinFilasAfectadas(fila, "sala")`: no existe ⇒ `404` («Esa sala ya no existe.»); abierta ⇒ `409 SESION_YA_INICIADA` («Esta sala ya se abrió: no se puede cambiar ni borrar.»); si no ⇒ `409 SESION_MODIFICADA` («Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.»). Se **reutiliza** `motivoSinFilasAfectadas` de `core/envivo/sesiones.ts` con un parámetro nuevo `tipo: TipoDeAula = "clase"` (por omisión, la conducta y los textos de 01b no cambian); lo mismo `decidirEdicion`, `decidirCancelacion`, `errorSesionNoEncontrada`, `errorSesionYaIniciada`, `errorSesionModificada` y `validarSesion` (en una sala, «La sala se puede programar hasta 366 días adelante.»; N-29).
- **El cursor de `GET /admin/salas?momento=` (T-08 y la pertenencia).** `listarSalas` lee la fila del cursor con `{ id: cursor, claseId: null }` (el id de una sesión de clase, como el de una sala inexistente, da `400 VALIDACION` «cursor: no es válido», con el mismo cuerpo) y la pasa por `comprobarPosicionDelCursor({ cursorInicio, momento, ahora })` de `core/envivo/sesiones.ts` (el filtro del momento: una sala de «próximas» no sirve de cursor en «pasadas» ni una que terminó entre dos páginas; T-08). Página con `claseId: null` y `terminaEn` según el momento, en una instantánea única (C-6).
- **Pruebas nuevas:**
  - **VIVO-1C30** Editar una sala con el admin abriéndola a la vez (el doble con `antesDeAbrirSala` retenido; la entrada primero) ⇒ `409 SESION_YA_INICIADA` con el texto de la sala; sin abrir y con otra versión ⇒ `409 SESION_MODIFICADA` con el texto de la sala.
  - **VIVO-1C31** Borrar una sala contra editar su inicio, a la vez (las dos con `timeout` explícito; `formadasDetrasDe` sobre la fila de la sala): después de las dos, la sala no existe y no queda vivo ningún `CLASE_POR_COMENZAR` de ella (contados por su `sesionEnVivoId`); borrar dos veces a la vez ⇒ `204` y `404`.
  - **VIVO-1C32** El cursor: el de «próximas» en «pasadas» ⇒ `400`; una sala del cursor que terminó entre dos páginas ⇒ `400`; el id de una **sesión de clase** como cursor ⇒ `400` con el mismo cuerpo que un id inexistente; recorrer las dos listas con empates de inicio: cada sala una sola vez, en su lista.
  - **VIVO-1C33** `core/envivo/sesiones.ts` con `tipo: "sala"` (en `salas.test.ts`): los seis textos de la sala; con `tipo` omitido, los de 01b (los casos de `sesiones.test.ts` siguen iguales).
  - **VIVO-1C34** Cada `encolar` y `cancelar` de `handlers/envivo/salas.ts` lleva el `sql` de la transacción (la regla de VIVO-1B06, leyendo ese archivo por su ruta).
- **(Verificación de la Enmienda 4; H-02) Invitar una clase que se borra en medio.** Crear o editar una sala valida que las clases invitadas existan y estén activas sin tomar su fila (el adaptador no lleva SQL propio y Prisma no expresa `FOR SHARE`). Si en medio la clase se borra definitivamente, el `createMany` de invitaciones choca con la llave foránea (P2003): `adapters/db/salas.ts` lo pasa por `traducirErrorPrisma(error, { alDuplicar, alFaltarReferencia })` de `adapters/db/errores.ts` (el único lugar que conoce los códigos de Prisma, como hace FORO-01b), con `alFaltarReferencia` ⇒ `400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.», el mismo texto de la validación previa; nunca un 500, y la transacción no deja ni la sala ni sus invitaciones. Se prefiere a tomar la fila de la clase invitada: no hace falta SQL propio ni sumar un candado de clase a las salas (orden de bloqueo de §E4.3: sala primero). Si la clase solo se archiva en medio, queda invitada una archivada; es inofensivo, porque `evaluarInvitacion` no deja entrar por una clase archivada.
  - **VIVO-1C35** Crear y editar una sala con la clase invitada borrada después de la validación (el borrado inyectado entre la validación y el `createMany` con el `ejecutor` de prueba, como los ganchos de `lecturas-fx-r2`) ⇒ `400 VALIDACION` con ese texto, sin sala nueva ni invitaciones cambiadas, sin trabajo encolado.

### §E4.4. La entrada a una sala (ruta 11)
- `handlers/envivo/salas.ts` repite la forma de la entrada de 01b con `tipo: "sala"`: la sala se lee por su id con `claseId: null` (`leerSalaParaEntrar`); si el sexto paso dio `relacion: "admin"` (moderador): `abrirSala` con el `cupoPorSala` de `OpcionesDeEnVivo`, `marcarSalaAbierta` (si no afecta filas ⇒ `404` sin firmar) y el `createTime` de `abrirSala`; si dio `"invitado"` (asistente): `exigirSesionAbierta(sesion.abiertaEn, "sala")` sin preguntar al proveedor, `estadoDeLaSala` y `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo: "sala" })` (§E3.1: sin exigir `running`; cupo sin moderadores). Nombre: `nombreEnElAula(perfil)` («Administración» para el admin).
- **`core/envivo/entrada.ts` no se toca:** `decidirEntradaDeAsistente`, `exigirSesionAbierta` y sus textos de sala ya existen (`TEXTOS.sala`). El rol en una sala no sale de `rolEnElAula` (que recibe la relación con una clase): `core/envivo/salas.ts` define `rolEnLaSala(relacion: "admin" | "invitado")` ⇒ `"moderador"` o `"asistente"`.
- **`handlers/envivo/sesiones.ts` no se toca** (VIVO-1B06 vigilada).
- **Pruebas:** VIVO-1C06 (§"Pruebas requeridas") usa el doble en `modoDeApertura: "sin-nadie-dentro"` para el invitado que entra después de que el admin abrió la sala, y afirma el `createTime` de la sala en la entrada de los dos roles.

### §E4.5. `middleware/` contra el código real (carril sensible)
- **`middleware/require-invitacion.ts` (nuevo):** `requireInvitacion({ admiteAdmin })` lee `request.params.salaId` (ausente ⇒ `500 SALA_AUSENTE`, error de programación, como `CLASE_AUSENTE`), lo valida con `salaIdParamSchema` de `@campus/shared` (`400 VALIDACION` «salaId: debe ser un identificador válido»), pide `buscarDatosDeInvitacion(salaId, perfil.id)` de `adapters/db/index.js` y decide con `evaluarInvitacion(perfil, datos, admiteAdmin)` de `core/envivo/salas.ts` (`403 SIN_ACCESO_A_LA_SALA` «No tienes acceso a esta sala.»); deja `request.sala = { id, relacion: "admin" | "invitado" }`.
- **`middleware/index.ts`:** `pertenencia` admite `"invitacion"`; `pasoDePertenencia` devuelve `marcarPasoDeLaCadena(requireInvitacion({ admiteAdmin }), "requireInvitacion")`; `comprobarPoliticaDeClaseArchivada` no deja arrancar `enClaseArchivada` con `pertenencia: "invitacion"`; `registrarMiddleware` suma `app.decorateRequest("sala", null)`; se exporta `salaDe`.
- **`middleware/tipos.ts`:** `sala: SalaDeLaRuta | null` en `FastifyRequest` y `salaDe(request)` (`500 SALA_AUSENTE` si falta), como `claseDe`.
- **`middleware/guarda-de-rutas.ts`:** `PasoDeLaCadena` suma `"requireInvitacion"`; `TIENE_SALA_ID = /:salaId(?!\w)/`; una ruta con `:salaId` cuyo sexto paso no es `requireInvitacion` no arranca («tiene :salaId y no pasa por requireInvitacion»); una con `:salaId` y `:claseId` a la vez no arranca. `tienePertenencia` (la regla de `:claseId`) sigue aceptando solo `requireMembership`/`requireOwnership`: `requireInvitacion` no cuenta como pertenencia a una clase.
  - **Como `:claseId` (verificación de la Enmienda 4; H-01):** bajo `/salas/`, el segmento inmediato que empieza con `:` solo puede ser exactamente `:salaId` (otro nombre, otra caja o un parámetro compuesto no arranca: `segmentoDeSalaInvalido`, con la misma forma que `segmentoDeClaseInvalido` de `601332e`: `/\/salas\/(:[^/]*)/` y la captura distinta de `":salaId"` ⇒ «nombra el parámetro de sala distinto de :salaId»), y un comodín bajo `/salas` a cualquier profundidad (`SALAS_COMODIN = /\/salas(?![A-Za-z0-9_]).*\*/`, como `CLASES_COMODIN`) exige `requireInvitacion`. Un segmento estático (`/salas/nueva`, si existiera) no entra en el chequeo.
  - **Lo que sigue arrancando sin el sexto paso:** `GET` y `POST /api/admin/salas` (bajo `/salas`, sin parámetro ni comodín: `segmentoDeSalaInvalido` no encuentra un segmento con `:` y `SALAS_COMODIN` no encuentra `*`) y `GET /api/envivo/proximas` (no está bajo `/salas`). Las tres llevan `protegido` con sus `roles` y sin `pertenencia`.
- **Pruebas** (VIVO-1C02, ampliado): las de §"Pruebas requeridas" más `:salaId?`, `:salaId(regex)`, `:sala-:salaId`, `/api/x/:salaId` con `requireMembership` (no arranca) y una ruta con `:claseId` y `requireInvitacion` (no arranca). **(H-01:)** `/api/x/salas/:id`, `/api/x/salas/:salaid`, `/api/x/salas/:sala_id` y `/api/x/salas/*` sin `requireInvitacion` no arrancan; `/api/x/salas` (`GET` y `POST`, sin parámetro) y `/api/x/proximas` con `protegido()` sin sexto paso **sí arrancan**.
- **ESSENTIALS "Autorización" (§E1.2, 6b): se precisa** (Enmienda 4, con H-01 de su verificación; texto literal del manager): «`requireInvitacion` (ENVIVO-01c): sexto paso de las rutas con `:salaId`; la guarda no deja arrancar una ruta con `:salaId` sin él, ni una ruta bajo `/salas/` que nombre el parámetro de otra forma o use un comodín. Deja pasar al admin si la ruta lo nombra en `roles` y a quien esté invitado directamente o por una clase activa donde esté inscrito o sea maestro; una sala inexistente, ajena o el id de una sesión de una clase responden el mismo `403 SIN_ACCESO_A_LA_SALA`.» Lo transcribe el orquestador con la autorización del humano en el commit de 01c.

### §E4.6. "Se toca" de 01c: 28 archivos (no se parte)
1. `shared/src/envivo.ts` (salas, invitados, «Próximas», `salaIdSchema` con su prefijo) · 2. `shared/src/index.ts`
3. `backend/src/core/envivo/salas.ts` (`validarInvitados`, `evaluarInvitacion`, `rolEnLaSala`) · 4. su prueba
5. `backend/src/core/envivo/sesiones.ts` (el parámetro `tipo` de §E4.3; nuevo en la lista)
6. `backend/src/middleware/require-invitacion.ts` (nuevo) · 7. `middleware/index.ts` · 8. `middleware/tipos.ts` · 9. `middleware/guarda-de-rutas.ts` · 10. `middleware/index.test.ts` (casos al final)
11. `backend/src/adapters/db/salas.ts` (sin SQL propio; `bloquearSala`; genera el `meetingID` con `randomBytes(16).toString("base64url")`, G-02) · 12. `adapters/db/proximas.ts` (`$queryRaw`, E6) · 13. `adapters/db/index.ts`
14. `backend/src/handlers/envivo/salas.ts` (nuevo) · 15. `backend/src/app.ts`
16. `backend/test/ayudas-envivo.ts` (crear salas e invitaciones de prueba)
17. `backend/test/envivo-salas.integracion.test.ts` · 18. `envivo-salas-autorizacion.integracion.test.ts` · 19. `envivo-proximas.integracion.test.ts` · 20. `guarda-sala.integracion.test.ts`
21. C-5 · 22. C-6 · 23. C-7 · 24. C-8 (las cuatro `*.ataque`, del tester)
25. `backend/test/bloqueo-usuario.integracion.test.ts` (E6, lista cerrada, del programador)
26. `backend/src/handlers/README.md` · 27. `backend/src/adapters/README.md` · 28. `backend/src/middleware/README.md`
- **No entran:** `backend/test/proveedor-de-aula-en-memoria.ts` (su `modoDeApertura` ya existe) y `backend/src/core/envivo/sesiones.test.ts` (los casos de sala van en `salas.test.ts`). El texto de ESSENTIALS "Autorización" (§E4.5) lo transcribe el orquestador y no cuenta como archivo de código.
- **Salen** de la lista original de 01c (§"Subentregas" y §E1.7): `core/envivo/entrada.ts` y su prueba (no se tocan, §E4.4).
- **Lista cerrada de pruebas normales** (grep sobre `601332e` con el filtro de §E1.4: `rg -n "salaId|/admin/salas|envivo/proximas|requireInvitacion|proximas\.ts|motivoSinFilasAfectadas|validarSesion\(" backend frontend/src shared/src --glob "*.test.*"`): `bloqueo-usuario.integracion.test.ts` (E6) y nada más. Los casos de `core/envivo/sesiones.test.ts` que llaman a `validarSesion`, `motivoSinFilasAfectadas` y los `error…` lo hacen sin `tipo`: siguen iguales (parámetro con valor por omisión). `middleware/index.test.ts` solo suma casos.
- **Vigiladas** (si una se pone roja, PARADA): las de §E4.2 (1), las trece de ENVIVO (H-03), VIVO-1B06, `clases-archivadas-r1` ADM-T1A09 y `clases-archivadas-matriz` (las rutas de sala no llevan `:claseId`: su `TABLA` no cambia), `gestion-clases-autorizacion` PR-2A24 (`RUTAS_PUBLICAS` sigue en 10) y `movimientos-inscripcion` PR-B16g. Al cerrar, las dos suites completas (toca `shared/`).

### §E4.7. Notas que no son de esta enmienda
- **Enmienda de arranque de 01f:** O-23 («Editar» y «Cancelar clase» en «Anteriores» de una sesión que nunca se abrió), O-24 (la guarda con ref en «Programar» e «Iniciar ahora»), la decisión 5 de 01b (los controles de una archivada, por el contexto de solo lectura) y los dos estados límite de §E3.1.
- **NOTIFICACIONES:** O-25 (una sesión abierta antes de su hora conserva vivo su `CLASE_POR_COMENZAR`), con la fila de `ESTADO.md` §3.
- **(Arbitraje de la ronda 1 de 01c, 2026-11-23.) Enmienda de arranque de 01e:** el orden de bloqueo detrás de T-10. El borrado definitivo de una clase toma la clase y después, en cascada, lo que cuelga de ella (sus invitaciones de sala y, en 01e, sus grabaciones y vínculos); toda escritura que toque filas que cuelgan de una clase y después pida esa clase por llave foránea es un ciclo en potencia. Esa enmienda repasa con este principio el borrado con grabaciones, vincular y las copias de recursos.
- **(Ídem.) Enmienda de arranque de 01d:** `GET /admin/grabaciones` es una lista global: sus pruebas no la recorren completa; parten de una grabación marcadora propia como cursor, con fechas lejanas que ningún otro archivo usa, o recorren solo el tramo de las suyas (la lección de T-11 en VIVO-1C32b).
- **(Ídem.) Enmienda de arranque de 01h:** O-28, el peso de la lista de salas con todos sus invitados (unos 2 MB por página de 100 salas llenas), junto con la decisión 3 de 01c: conteos en la lista e invitados en el detalle.
- **01e, pregunta para el humano al arrancarla:** qué reparte `copiarReferenciasDeOrigen` cuando una clase que recibió grabaciones por un vínculo ya quitado pasa después a ser origen de otra. **Ya está fijado en el plan, aunque implícito:** §D-4 ("Vincular") dice que el `INSERT … SELECT` toma `FROM grabaciones_de_clase WHERE clase_id = origen`, es decir, **todo lo que la clase muestra** (también lo que recibió antes), y §E2.3 lo limita a grabaciones `lista`; DH-12 (a), aprobada, dice «recibe también las grabaciones que ya existían». Se le llevará al humano al arrancar 01e como confirmación, con la alternativa (solo lo grabado en las sesiones propias del origen). **Matiz (verificación de la Enmienda 4):** `copiarReferenciasDeOrigen` copia lo que el origen muestra **en el momento de vincular, una sola vez**. Si ese origen recibió antes grabaciones de una primera clase por un vínculo que ya se quitó, esas pasan a la nueva vinculada en ese momento, pero **las grabaciones nuevas de aquella primera clase ya no llegan**, porque ese vínculo ya no existe. El reparto no es "de un solo nivel" por regla: es "lo que el origen muestra al vincular".

## §E3. Enmienda 3 (2026-11-18)

Enmienda corta antes de 01b, sobre el árbol de `fff958a` (01a cerrada) y el arbitraje del manager (`revision.md`, "Arbitraje de las observaciones del tester (O-01 a O-21)" y "(d) Para el arquitecto"). Copia previa: 1345 líneas, SHA-256 `0e4b55d0…fe968` (`aprobacion.md`). **§E3 manda sobre §E2, §E1 y el resto del plan donde choquen.** No cambia el SQL de §E2.1, ni el puerto ni el adaptador de 01a, ni ninguna decisión del humano. Ningún id de prueba cambia; se suma VIVO-1B20. Las búsquedas de esta enmienda excluyeron `**/.env` y `**/.env.*` (§E1.4).

**Estado del plan:** el humano lo aprobó por escrito el 2026-11-17 ("Apruebo el plan"; PB-1 (a), PB-2 (a) y las doce DH en (a), incluida DH-15). PB-1 y PB-2 ya no bloquean. **01b queda LISTA** con esta enmienda, después de la verificación del manager. 01d sigue condicionada a las comprobaciones 2 y 3 de §D-1 (si fallan, PARADA) y a su enmienda de arranque.

| Punto | Qué cambia | Dónde |
|---|---|---|
| D-3 | El «+ 3» del cupo vive solo en el adaptador (`MODERADORES_POR_ENCIMA_DEL_CUPO`, `adapters/live/bbb.ts`); `core/envivo/entrada.ts` no define `maxParticipantes` | §E3.1; "Cambios por capa" (`core/envivo/entrada.ts`); VIVO-1B11 |
| O-01 | Regla de `decidirEntradaDeAsistente`: el alumno entra si la sesión tiene `abierta_en` y el aula **existe** en el proveedor (`createTime` no nulo), sin exigir que ya haya alguien dentro (`abierta`/`running`). Precisión técnica dentro de DH-06 (a); sin DH nueva. El puerto de 01a alcanza; el doble suma un modo «creada, sin nadie dentro» | §E3.1, §E3.3; VIVO-1B05, VIVO-1B12, VIVO-1B20 |
| O-13 | Asistentes = `max(0, participantes − moderadores)` | §E3.1; VIVO-1B05 |
| O-10 | El adaptador nunca entrega `abierta: true` con `createTime: null` (503); el handler no lo trata | §E3.1 |
| `createTime` | El moderador lo toma de `abrirSala`; el asistente, de `estadoDeLaSala`; la entrada lleva el de la sala | §E3.1; VIVO-1B11, VIVO-1B12 |
| Inventarios de 01b | "Se toca" pasa a 30: suman `config/envivo.ts` (exporta el cupo por omisión) y `backend/test/envivo-01a-r1.ataque.test.ts` (C-20, ATQ-VIVO-30 prohíbe todo `import` en `core/envivo/`); C-1 a C-4 con sus líneas vigentes; las pruebas de 01a que leen el código, revisadas | §E3.2 |
| Notas para 01d | D-1, D-2, O-06, O-14, O-19 y la regla de O-17 | §E3.4 |
| Verificación de la Enmienda 3 (G-01 a G-04) | G-01: C-20 salta los `*.test.ts`; G-02: el `meetingID` lo genera `adapters/db`; G-03: los C-n los aplica el tester (ronda 0: C-1, C-3, C-4 y C-20; ronda 0 bis: C-2); G-04: lo que anota la comprobación 2, y los dos estados límite con su destino (01f) | §E3.1, §E3.2 |

### §E3.1. La entrada al aula (D-3, O-01, O-10, O-13 y `createTime`)
- **`core/envivo/entrada.ts`** (manda sobre la línea de "Cambios por capa"): `rolEnElAula(relacion)`, `nombreEnElAula(perfil)` y `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo })`, donde `estado` es el `EstadoDeLaSala` del puerto (`{ abierta, participantes, moderadores, createTime }`) y `tipo` es `"clase"` o `"sala"`. Devuelve `{ createTime }` para firmar, o lanza el `AppError` que corresponde. **No define `maxParticipantes`:** el cupo que recibe `abrirSala` es el de DH-04 (50), y el «+ 3» de los moderadores lo suma solo el adaptador (`MODERADORES_POR_ENCIMA_DEL_CUPO` en `adapters/live/bbb.ts`, VIVO-1A05). **(Enmienda 3; D-3.)**
- **La regla, en orden** (O-01 y O-13):
  1. `abiertaEn === null` (ningún moderador abrió la sesión): `409 CLASE_EN_VIVO_NO_INICIADA`, con el texto de la clase o de la sala.
  2. `estado.createTime === null` (el proveedor no conoce el aula: `notFound`; se cerró, venció sin que nadie entrara o la terminó el maestro): el mismo `409`.
  3. Asistentes = `max(0, estado.participantes − estado.moderadores)`. Si asistentes `>= cupo`: `409 SALA_LLENA`. Un `moderadores` mayor que `participantes` (lo que no debería pasar) cuenta como cero asistentes: deja entrar, no responde 503, porque los conteos del proveedor pueden ir un instante desfasados y negar la entrada por eso sería un error visible para el alumno.
  4. Si no: `{ createTime: estado.createTime }`.
  - **No exige `estado.abierta`** (`running`): en BigBlueButton, según su documentación (sin verificar contra el proveedor), `running` es `true` solo cuando ya entró alguien. Exigirlo daría un `409` falso entre el `create` del maestro y el momento en que él entra al aula. Así, "abierta para el alumno" significa: un moderador la abrió y el aula existe en el proveedor.
  - **Por qué no es una decisión nueva:** DH-06 (a), aprobada, dice «el alumno entra cuando ya está abierta» y «abren el aula solo [los moderadores]». La regla dice qué es "abierta" en términos de la API; la persona ve lo mismo que se aprobó (entra después de que el maestro inicia; antes, el `409` con «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.»). La comprobación 2 lo confirma con el proveedor real: el programador anota en `comprobaciones.md`, sin URL, el `running` y el `participantCount` antes y después de que el humano entre a la sala de prueba; **(G-04)** si `getMeetingInfo` trae `createTime` con la sala creada y vacía; y qué responde justo después de que el humano termina la reunión (`SUCCESS` con `createTime` o `notFound`) y por cuánto tiempo.
  - **Dos estados límite, aceptados como conducta del proveedor (verificación del manager, punto 2):**
    1. Justo después de que el maestro termina la reunión, mientras el proveedor todavía la reporta (`SUCCESS` con `createTime`), un alumno que pulsa «Entrar» recibe un enlace a un aula terminada y ve la página de BigBlueButton («la reunión terminó»), no nuestro `409`.
    2. Si el maestro pulsó «Iniciar» y no entró, o todos salieron, el proveedor cierra el aula vacía a los pocos minutos (en BigBlueButton, por omisión, 5 minutos sin que entre nadie y 1 minuto después de que sale el último). Desde entonces el alumno ve «Tu maestro todavía no inicia esta clase en vivo…» aunque `abierta_en` esté puesto, hasta que el maestro vuelva a pulsar «Iniciar».
    - **Destino:** los mide la comprobación 2 (G-04). Con esos datos, la **enmienda de arranque de 01f** decide si la página «Clases en vivo» del maestro lleva una nota («Si el aula se quedó vacía unos minutos, se cierra sola: vuelve a pulsar «Iniciar».»), con su texto para el humano. No van a la comprobación humana (§E1.9), que no los provoca.
- **O-10:** el adaptador de 01a nunca entrega `abierta: true` con `createTime: null` (responde 503). El handler no trata ese caso, y `decidirEntradaDeAsistente` solo mira `createTime` para saber si el aula existe.
- **`createTime`:** el moderador firma con el `createTime` que devuelve `abrirSala`; el asistente, con el de `estadoDeLaSala` (paso 4). Nunca se firma sin `createTime`.
- **El cupo en el handler:** `construirApp` recibe opcionalmente `envivo: { proveedor, cupoPorSala }` (las pruebas pasan el doble y el cupo); sin él, arma `crearProveedorDeAula(opcionesDeEnVivo(env))` y `cupoPorSala: opciones?.cupoPorSala ?? CUPO_POR_SALA_POR_OMISION`, la constante que `config/envivo.ts` exporta (hoy es interna). Sin cuenta, el proveedor responde 503 antes de que el cupo importe.
- **Pruebas (manda sobre el texto de "Pruebas requeridas"):**
  - **VIVO-1B05** `rolEnElAula`, `nombreEnElAula` («Administración») y `decidirEntradaDeAsistente`: (a) `abiertaEn` nulo ⇒ 409 no iniciada (también con el aula existente); (b) `createTime` nulo ⇒ 409 no iniciada; (c) aula creada sin nadie dentro (`abierta: false`, `createTime` puesto, 0 y 0) ⇒ entra con ese `createTime`; (d) 51 participantes con 1 moderador y cupo 50 ⇒ 409 llena; (e) 50 participantes con 1 moderador ⇒ entra; (f) 2 participantes con 5 moderadores ⇒ entra (cero asistentes); (g) el texto de la sala en (a) y (b) cuando `tipo` es `"sala"`.
  - **VIVO-1B11** Entrada de un maestro: el doble recibe `abrirSala` con el `meetingId` de la fila y **`cupo` 50** (el «+ 3» es del adaptador: VIVO-1A05); `abierta_en` queda puesto; `200 { url }` con rol moderador, su nombre y **el `createTime` que devolvió `abrirSala`**; `Cache-Control: no-store`. El admin, moderador «Administración».
  - **VIVO-1B12** Entrada de un alumno: sesión sin `abierta_en` ⇒ 409 sin llamar al proveedor; con `abierta_en` y el aula desconocida para el doble ⇒ 409; **con el doble en modo «creada, sin nadie dentro»** después de que el maestro la abrió ⇒ 200 asistente; llena ⇒ 409 `SALA_LLENA`; con lugar ⇒ 200 asistente con **el `createTime` de `estadoDeLaSala`**; nunca llama a `abrirSala`.
  - **VIVO-1B20 (nuevo)** El doble en modo «creada, sin nadie dentro»: `abrirSala` deja el aula con `abierta: false`, 0 y 0 y un `createTime`; una segunda `abrirSala` devuelve el mismo `createTime`; `estadoDeLaSala` lo informa. En el modo por omisión, la conducta de 01a no cambia (VIVO-1A12 y los tres ATQ-VIVO-07 de `bbb-01a-r1.ataque.test.ts:440-516` siguen verdes).

### §E3.2. Inventarios de 01b contra `fff958a`
**"Se toca" de 01b: 30 archivos** (antes 28):
1. `backend/prisma/schema.prisma` · 2. la migración (PARADA, SQL de §E2.1) · 3. `shared/src/envivo.ts` · 4. `shared/src/index.ts` · 5–6. `core/envivo/sesiones.ts` y su prueba · 7–8. `core/envivo/entrada.ts` y su prueba · 9–10. `core/eventos/envivo.ts` y su prueba · 11. `adapters/db/sesiones-en-vivo.ts` (**G-02:** genera el `meetingID` de cada sesión al insertarla, con `randomBytes(16).toString("base64url")` de `node:crypto`, 128 bits, S-05; nunca en `core/`, que no importa `node:crypto` y lo vigila C-20; en 01c, `adapters/db/salas.ts` hace lo mismo para las salas) · 12. `adapters/db/index.ts` · 13. `adapters/queue/colas.ts` · 14. `handlers/envivo/sesiones.ts` · 15. `app.ts` · 16. **`config/envivo.ts`** (solo exporta `CUPO_POR_SALA_POR_OMISION`; nuevo en la lista) · 17. `backend/test/ayudas-envivo.ts` · 18. `backend/test/proveedor-de-aula-en-memoria.ts` (el modo «creada, sin nadie dentro», con el de hoy por omisión) · 19–22. las cuatro pruebas de integración (`migracion-envivo-01`, `envivo-sesiones`, `envivo-sesiones-autorizacion`, `envivo-entrada`) · 23–26. C-1 a C-4 · 27. **`backend/test/envivo-01a-r1.ataque.test.ts`** (C-20; nuevo) · 28. `clases-archivadas-matriz.integracion.test.ts` (lista cerrada) · 29. `handlers/README.md` · 30. `adapters/README.md`.
- **No entran** (y siguen en "No se toca"): `core/envivo/proveedor.ts`, `adapters/live/bbb.ts`, `adapters/live/index.ts`, `scripts/comprobar-bbb.ts`, `test/setup.ts` y las otras diez `*.ataque` de 01a. 01b no cambia el puerto, el adaptador ni las variables.

**Quién aplica los C-n (G-03; vale para C-1 a C-20 y para toda `*.ataque` de "Se toca" de cualquier subentrega):** **los aplica el tester, nunca el programador** (`AGENTS.md`, "Reglas del equipo": el programador nunca modifica una `*.ataque`), con el mecanismo de FORO-01:
- **Ronda 0**, antes de que el programador empiece: el tester repite los grep de la subentrega y aplica los C-n de **texto fijo**. En 01b: **C-1** (las seis entradas de rutas y el título: no dependen del código nuevo), **C-3** (el modelo `sesionEnVivo`, que fija el nombre de Prisma de §E1.5), **C-4** (`"sesionEnVivoId"`, que fija el prefijo de `shared/src/envivo.ts`) y **C-20** (texto literal de arriba).
- **Ronda 0 bis**, después del primer resumen del programador: aplica los que dependen de una cifra que sale del código nuevo. En 01b: **C-2** (el `<n>` de `instantaneaUnica: true` en `adapters/db/sesiones-en-vivo.ts`, que declara el programador, y la cifra del título). Y hace la comprobación de arranque de §D-R0: lo rojo es exactamente la lista cerrada.
- Las `*.ataque` de "Se toca" (en 01b, los puntos 23 a 27: C-1 a C-4 y C-20) cuentan en los 30 archivos, pero son del tester: el programador no las abre para escribir. La lista cerrada de pruebas **normales** (`clases-archivadas-matriz.integracion.test.ts`) sí la cambia el programador.
- Revisé la clasificación: ninguno de C-1, C-3, C-4 ni C-20 depende de una cifra del código nuevo; solo C-2.

**C-1 a C-4, con sus anclas vigentes en `fff958a` (sin cambio desde la base de la Enmienda 1):** C-1 `backend/test/sesiones-y-cadena.ataque.test.ts:595` (el `it("bajo /api solo existen…` y su lista); C-2 `backend/test/lecturas-fx-r1.ataque.test.ts:805` (la lista de `instantaneaUnica`; el título, en `:758`); C-3 `backend/test/lecturas-fx-r2.ataque.test.ts:976` (el título) y su lista de modelos en `:988`; C-4 `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231` (`INVENTARIO`, con `"sesionEnVivoId"`, N-23). E6 (`bloqueo-usuario.integracion.test.ts:696`) **no cambia** en 01b.

**C-20 (nuevo), `backend/test/envivo-01a-r1.ataque.test.ts:42-51`** (ATQ-VIVO-30 de la ronda 1 de 01a). Hoy prohíbe **todo** `import` en `core/envivo/` (`/\bimport\b|require\(|process\.env|fetch\(/u`), porque en 01a esa carpeta solo tenía el puerto. 01b suma `sesiones.ts` y `entrada.ts`, que importan `AppError` de `core/errores.ts` y `contarCaracteresVisibles` de `@campus/shared`, como el resto de `core/`. Cambio literal: el título no cambia; dentro del `for`, la línea `expect(codigo, ruta).not.toMatch(/\bimport\b|require\(|process\.env|fetch\(/u)` se reemplaza por:
```ts
      if (ruta.endsWith(".test.ts")) continue // las pruebas de core/envivo/ importan vitest; la regla vigila el código de producción
      // ENVIVO-01b, C-20 (§E3.2): core/envivo/ suma la lógica de 01b, que importa AppError de
      // core/errores.ts y la cuenta de caracteres visibles de @campus/shared, como el resto de core/.
      // La regla protege lo mismo: nada de adapters/, de librerías de infraestructura, de process.env
      // ni de fetch; solo importa de core/ (rutas relativas que no salen de core/) y de @campus/shared.
      expect(codigo, ruta).not.toMatch(/require\(|process\.env|fetch\(|import\(|\bimport\s+["']/u)
      const origenes = [...codigo.matchAll(/\bfrom\s+["']([^"']+)["']/gu)].map((m) => m[1] ?? "")
      const fuera = origenes.filter(
        (origen) =>
          origen !== "@campus/shared" &&
          !(/^\.\.?\//u.test(origen) && !/^\.\.\/\.\.\//u.test(origen) && !/adapters\//u.test(origen)),
      )
      expect(fuera, ruta).toEqual([])
```
**(Corrección de la verificación; G-01:** la primera línea del bloque salta los `*.test.ts`, que `fuentesTs()` (líneas 16-22) incluye: `core/envivo/sesiones.test.ts` y `entrada.test.ts` importan `vitest`. El texto anclado es el de `fff958a`: variable `ruta`, sangría de seis espacios dentro del `for`; el bloque reemplaza solo la línea `expect(codigo, ruta).not.toMatch(…)`, después de `const codigo = …`.**)** Lo comprueba el tester con una mutación: un `import { x } from "../../adapters/db/index.js"` o `from "minio"` en un archivo **de producción** (no `*.test.ts`) de `core/envivo/` debe ponerla en rojo.

**Lista cerrada de pruebas normales (grep sobre `fff958a`, con el filtro de §E1.4):** `rg -n "sesiones-en-vivo|sesionEnVivoId|CLASE_POR_COMENZAR|maxParticipantes|decidirEntradaDeAsistente" backend frontend shared --glob "*.test.*"` → 0. Queda solo `clases-archivadas-matriz.integracion.test.ts` (`TABLA`, como §"Subentregas"). `bbb.test.ts:620-709` (VIVO-1A12) y `bbb-01a-r1.ataque.test.ts:440-516` (ATQ-VIVO-07) usan el doble en su modo por omisión: no cambian.

**Las pruebas que leen el código (repaso con las de 01a):**
- `backend/test/envivo-01a-r1.ataque.test.ts` (ATQ-VIVO-30): recorre `backend/src` entero. Fija: `fast-xml-parser` solo en `adapters/live/bbb.ts` (01b no lo importa); `core/envivo/` sin importaciones (**C-20**); ni el script ni `adapters/live/*` ni `config/envivo.ts` leen `process.env` (**restricción**: el cambio de `config/envivo.ts` es solo exportar una constante); el script con `console.error` y `console.log` (no se toca); ningún `package.json` nombra el servidor anterior; ESLint. ATQ-VIVO-31: `BBB_*` no llegan a las pruebas (01b no agrega variables).
- `backend/test/envivo-01a-r2.ataque.test.ts` (ATQ-VIVO-70/71): lee `test/setup.ts`, `backend/.env.example` y `README.md` por ruta; fija las cinco variables que borra `setup.ts`. 01b no agrega variables ni toca esos archivos: vigilada.
- `backend/test/envivo-sin-livekit.test.ts` (VIVO-1A13): recorre `backend/src` y `frontend/src`. **Restricción:** ningún archivo nuevo nombra el servidor de video anterior, tampoco en un comentario.
- Las `*.ataque` de `src/adapters/live/`, `src/scripts/` y `src/config/` (siete) prueban funciones por su interfaz, no leen código: vigiladas (01b no las toca).
- Las 47 de §E1.6: sin cambio para 01b salvo C-1 a C-4 y la lista cerrada; restricciones de §D-R0 y §E1.7 (comentarios, `FOR KEY SHARE`, `bloquearClase`, cola, `.addHook(`, etc.).

**Vigiladas en 01b** (si una se pone roja, PARADA): las de §"Subentregas" 01b, más las once `*.ataque` de 01a, `envivo-sin-livekit.test.ts`, `bbb.test.ts`, `config/envivo.test.ts` y `scripts/comprobar-bbb.test.ts`.

### §E3.3. El doble: modo «creada, sin nadie dentro» (O-01)
`backend/test/proveedor-de-aula-en-memoria.ts` suma la propiedad `modoDeApertura: "con-alguien-dentro" | "sin-nadie-dentro"`, `"con-alguien-dentro"` por omisión (la conducta de 01a, que fijan VIVO-1A12 y ATQ-VIVO-07). En `"sin-nadie-dentro"`, `abrirSala` crea el aula con `abierta: false`, 0 participantes, 0 moderadores y un `createTime`, y una segunda `abrirSala` sobre un aula con `createTime` devuelve ese mismo `createTime` (como el `duplicateWarning` del proveedor). Las pruebas pasan a `abierta: true` con participantes cuando lo necesitan, editando `salas`. Lo cubre VIVO-1B20.

### §E3.4. Notas para la enmienda de arranque de 01d (no son de esta enmienda)
D-1 (VIVO-1A09 se queda sobre la función interna o pasa a `grabacionesPublicadas`, que reutiliza la misma lectura del XML); D-2 (el doble suma grabaciones configurables); O-06 (tope de tamaño del cuerpo de la respuesta, por ejemplo 1 MiB con 503, y `body.cancel()` en los no-OK); O-14 (`createTimeDe` exige un valor mayor que 0); O-19 (quitar `firmasEnviadas` del adaptador de la API si el script es el único que la usa); O-17 (si la comprobación 3 da `Content-Type` «(sin dato legible)» con `206`/`200` y tamaño, se anota «tipo no reconocido» y esa enmienda decide: sumar el tipo o pedirlo al proveedor).

## §E2. Enmienda 2 (2026-11-17)

Atiende la verificación de la Enmienda 1 (`revision.md`, "Verificación de la Enmienda 1 — ENVIVO-01 (2026-11-17)", E-01 a E-06, y lo que el manager dejó para el texto al humano). Copia previa: 1156 líneas, SHA-256 `4ca5ed24…` (`aprobacion.md`). **§E2 manda sobre §E1 y sobre el resto del plan donde choquen.** Ningún id de prueba cambia; se suman VIVO-1A16, VIVO-1B19 y VIVO-1D15. Todas las búsquedas de esta enmienda excluyeron `**/.env` y `**/.env.*` (§E1.4).

| Punto | Qué se decidió | Dónde |
|---|---|---|
| E-01 | Opción (i): columna `termina_en` (`inicio + duracion_minutos`), escrita por `core/` y atada por un `CHECK`; `sesiones-en-vivo.ts` sigue sin SQL propio y **E6 no cambia en 01b**. «Próximas» de 01c usa la misma columna. El SQL completo y final de la migración vive solo en §E2.1 | §E2.1, §E2.2 |
| E-02 | `GRABACION_LISTA` ante una lápida: antes de copiar, termina; después de copiar, encola `BORRAR_OBJETOS` con la clave en la misma transacción que la encuentra `borrada` | §E2.3, VIVO-1D05 |
| E-03 | Toda lista y la URL exigen `estado = 'lista'`; `DELETE` y `reintentar` sobre una lápida responden `404 GRABACION_NO_ENCONTRADA`; vincular solo copia referencias de grabaciones `lista` | §E2.3, VIVO-1D15 |
| E-04 | "Para que lo sepas" sobre la lápida, en el texto al humano | §E1.3 (nota de §E2.4) |
| E-05 | §E1.2 suma ESSENTIALS y ARCHITECTURE de 01a y la ampliación de ESSENTIALS "Autorización" en 01c | §E1.2 |
| E-06 | Los datos previos de la comprobación humana (los prepara el humano con la interfaz, en su entorno local) y el subcomando `borrar` de `envivo:comprobar`, que borra del proveedor la grabación de la comprobación 2 (lo corre el programador justo después de la comprobación 3) | §E2.5, §E1.9 |
| Texto al humano | DH-18 en llano; DH-17 con unos 25 minutos más 3; los 7 minutos en la sala de prueba antes de 01d | §E1.1, §E1.3 |

### §E2.1. El SQL previsto completo y final de la migración de 01b (E-01)
**Este es el único SQL vigente: manda sobre §D-2 y §E1.5.** Es lo que el programador entrega en la PARADA (lo genera con `prisma migrate dev --create-only` y le suma lo marcado «A mano»; si su SQL generado difiere en algo que no sea el orden de las sentencias o los nombres que pone Prisma, lo dice al entregarlo).

```sql
-- ENVIVO-01b: clases en vivo, salas del administrador, grabaciones y clases vinculadas.

-- Estado de una grabación. 'borrada' es la lápida: la fila queda sin video ni referencias para
-- que el sondeo no la vuelva a registrar.
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida', 'borrada');

-- Sesiones en vivo: de una clase (clase_id) o salas del administrador (clase_id NULL).
CREATE TABLE "sesiones_en_vivo" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "clase_id" UUID,
  "creado_por" UUID NOT NULL,
  "titulo" TEXT NOT NULL,
  "inicio" TIMESTAMPTZ(3) NOT NULL,
  "duracion_minutos" INTEGER NOT NULL,
  "termina_en" TIMESTAMPTZ(3) NOT NULL,
  "meeting_id" TEXT NOT NULL,
  "abierta_en" TIMESTAMPTZ(3),
  "trabajo_id" TEXT,
  "version" INTEGER NOT NULL DEFAULT 0,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sesiones_en_vivo_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "sesiones_en_vivo_meeting_id_key" ON "sesiones_en_vivo"("meeting_id");
CREATE INDEX "sesiones_en_vivo_clase_id_inicio_id_idx" ON "sesiones_en_vivo"("clase_id", "inicio" DESC, "id" DESC);
CREATE INDEX "sesiones_en_vivo_clase_id_termina_en_idx" ON "sesiones_en_vivo"("clase_id", "termina_en");
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_creado_por_fkey"
  FOREIGN KEY ("creado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_duracion"
  CHECK ("duracion_minutos" BETWEEN 15 AND 300);
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_termina_en"
  CHECK ("termina_en" = "inicio" + make_interval(mins => "duracion_minutos"));
CREATE INDEX "sesiones_en_vivo_salas_idx" ON "sesiones_en_vivo"("inicio" DESC, "id" DESC)
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_salas_termina_en_idx" ON "sesiones_en_vivo"("termina_en")
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_abiertas_idx" ON "sesiones_en_vivo"("abierta_en")
  WHERE "abierta_en" IS NOT NULL;

-- Invitados de una sala del administrador: una clase completa o una persona.
CREATE TABLE "invitaciones_de_sala" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "sesion_id" UUID NOT NULL,
  "clase_id" UUID,
  "usuario_id" UUID,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "invitaciones_de_sala_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "invitaciones_de_sala_sesion_id_idx" ON "invitaciones_de_sala"("sesion_id");
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_un_destino"
  CHECK (num_nonnulls("clase_id", "usuario_id") = 1);
CREATE UNIQUE INDEX "invitaciones_de_sala_clase_unica" ON "invitaciones_de_sala"("sesion_id", "clase_id")
  WHERE "clase_id" IS NOT NULL;
CREATE UNIQUE INDEX "invitaciones_de_sala_usuario_unico" ON "invitaciones_de_sala"("sesion_id", "usuario_id")
  WHERE "usuario_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_clase_idx" ON "invitaciones_de_sala"("clase_id") WHERE "clase_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_usuario_idx" ON "invitaciones_de_sala"("usuario_id") WHERE "usuario_id" IS NOT NULL;

-- Grabaciones: el archivo, una fila por recordID del proveedor.
CREATE TABLE "grabaciones" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "record_id" TEXT NOT NULL,
  "sesion_id" UUID,
  "titulo" TEXT NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "duracion_segundos" INTEGER,
  "tamano" BIGINT,
  "clave_objeto" TEXT NOT NULL,
  "estado" "estado_grabacion" NOT NULL DEFAULT 'pendiente',
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "grabaciones_record_id_key" ON "grabaciones"("record_id");
CREATE UNIQUE INDEX "grabaciones_clave_objeto_key" ON "grabaciones"("clave_objeto");
CREATE INDEX "grabaciones_grabada_en_id_idx" ON "grabaciones"("grabada_en" DESC, "id" DESC);
CREATE INDEX "grabaciones_sesion_id_idx" ON "grabaciones"("sesion_id");
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_lista_con_tamano"
  CHECK ("estado" <> 'lista' OR "tamano" IS NOT NULL);
CREATE INDEX "grabaciones_listas_uso_idx" ON "grabaciones"("grabada_en") INCLUDE ("tamano")
  WHERE "estado" = 'lista';

-- Qué clases muestran cada grabación (por referencia). grabada_en se repite para ordenar con
-- índice; no cambia nunca.
CREATE TABLE "grabaciones_de_clase" (
  "clase_id" UUID NOT NULL,
  "grabacion_id" UUID NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_de_clase_pkey" PRIMARY KEY ("clase_id", "grabacion_id")
);
CREATE INDEX "grabaciones_de_clase_clase_id_grabada_en_idx" ON "grabaciones_de_clase"("clase_id", "grabada_en" DESC, "grabacion_id" DESC);
CREATE INDEX "grabaciones_de_clase_grabacion_id_idx" ON "grabaciones_de_clase"("grabacion_id");
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_grabacion_id_fkey"
  FOREIGN KEY ("grabacion_id") REFERENCES "grabaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Clases vinculadas: clase_id recibe de origen_id. Un solo origen por clase (la llave primaria).
CREATE TABLE "clases_vinculadas" (
  "clase_id" UUID NOT NULL,
  "origen_id" UUID NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "clases_vinculadas_pkey" PRIMARY KEY ("clase_id")
);
CREATE INDEX "clases_vinculadas_origen_id_idx" ON "clases_vinculadas"("origen_id");
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_origen_id_fkey"
  FOREIGN KEY ("origen_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_distintas" CHECK ("clase_id" <> "origen_id");
```
- **Compatible hacia atrás:** solo agrega (un tipo, cinco tablas, índices y `CHECK`); no cambia ninguna tabla existente.
- **Prisma** (N-24): `SesionEnVivo` con `terminaEn DateTime @map("termina_en") @db.Timestamptz(3)`; los demás modelos, como §E1.5. Los `CHECK`, los índices parciales y el índice con `INCLUDE` van comentados en `schema.prisma` como escritos a mano.
- **VIVO-1B01 suma (E-01):** un `INSERT` con `termina_en` distinto de `inicio + duracion` falla por el `CHECK`; los índices `sesiones_en_vivo_clase_id_termina_en_idx` y `sesiones_en_vivo_salas_termina_en_idx` existen.

### §E2.2. `termina_en` en el código (E-01)
- **Por qué (i) y no `$queryRaw`:** la lista y «Próximas» comparan la hora de fin con "ahora", que es un dato de una columna contra una constante: Prisma lo expresa sin SQL propio, con índice, y el `CHECK` impide que `termina_en` se desincronice. Con (ii), `sesiones-en-vivo.ts` entraría a E6 y sumaría SQL a un archivo de escrituras.
- **Quién la escribe:** `core/envivo/sesiones.ts` suma `terminaEn(inicio, duracionMinutos)`; el adaptador la escribe al programar y, al editar el inicio o la duración, la recalcula **en la misma transacción** (con el bloqueo de la clase de §D-4). Si cambia solo la duración, el trabajo `CLASE_POR_COMENZAR` no se toca (depende del inicio); si cambia el inicio, se cancela y se recrea (regla 8), como ya decía §D-4.
- **Las consultas:**
  - Próximas de una clase (ruta 1, `momento=proximas`): `WHERE clase_id = ? AND termina_en >= ahora`, orden `(inicio ASC, id ASC)`; índice `(clase_id, termina_en)` para el filtro y el orden se hace sobre la página (una clase tiene pocas próximas; la página es de 1 a 100).
  - Pasadas (`momento=pasadas`): `WHERE clase_id = ? AND termina_en < ahora`, orden `(inicio DESC, id DESC)`; índice `(clase_id, inicio DESC, id DESC)`, con el filtro sobre las filas que recorre.
  - Salas del admin: lo mismo con los dos índices parciales `WHERE clase_id IS NULL`.
  - «Próximas» de 01c (`proximas.ts`, con su `$queryRaw` ya en E6): `termina_en >= ahora AND inicio <= ahora + 7 días`, sobre `(clase_id, termina_en)` para las clases y `sesiones_en_vivo_salas_termina_en_idx` para las salas. Reemplaza la ventana de N-21 de §E1.8 (`inicio >= ahora − 300 min` deja de hacer falta).
- **VIVO-1B19 (nuevo):** editar solo la duración recalcula `termina_en` y no toca el trabajo; editar el inicio recalcula `termina_en` y recrea el trabajo; una sesión en curso (empezó hace 10 minutos, dura 60) sale en próximas, y una que terminó hace un minuto, en pasadas.
- **E6, C-n y conteos:** **no cambian.** 01b sigue en 28 archivos y sin SQL etiquetado; `proximas.ts` ya estaba en E6 en 01c.

### §E2.3. Grabaciones: la lápida en el worker y en las rutas (E-02 y E-03)
- **`GRABACION_LISTA` (E-02), estados y pasos:**
  1. Lee la grabación sin bloqueo. Si no existe o está `lista` o `borrada`: termina sin copiar.
  2. Copia el video (PB-1).
  3. En la transacción (orden de N-08: clase, después grabación `FOR NO KEY UPDATE`): si la encuentra `pendiente`, la marca `lista` y sigue como §D-4. Si la encuentra `borrada` (el admin la borró mientras se copiaba): **encola `BORRAR_OBJETOS` con su `clave_objeto` en esa misma transacción** y termina sin crear referencias. Así el objeto que subió se borra aunque el borrado del admin haya corrido antes de que terminara la subida, y con los reintentos de `BORRAR_OBJETOS`, no del trabajo de la copia.
  4. Si la fila ya no existe (no debería: el borrado deja lápida), encola lo mismo con la clave que leyó en el paso 1.
- **VIVO-1D05 queda:** (a) la grabación pasa a `borrada` antes de que el worker la lea ⇒ no copia nada; (b) pasa a `borrada` mientras se copia ⇒ termina sin referencias y queda un trabajo `BORRAR_OBJETOS` con su clave; (c) repetir el trabajo después de (b) no hace nada.
- **Las rutas y las listas (E-03):** la lista de una clase (ruta 13), la URL (ruta 14), la lista del admin (15) y el uso (16) exigen `estado = 'lista'` además de la referencia; el `INSERT … SELECT` de vincular (`copiarReferenciasDeOrigen`) solo copia referencias de grabaciones `lista`. `DELETE` (17) y `reintentar` (18) sobre una lápida o sobre un id que no existe responden `404 GRABACION_NO_ENCONTRADA` («Esa grabación ya no existe.»), sin escribir ni encolar.
- **VIVO-1D15 (nuevo):** una referencia que apunta a una lápida (armada a mano en la prueba, como la dejaría una carrera entre vincular y borrar) no aparece en la lista de la clase y su URL responde `404` sin firmar; `DELETE` y `reintentar` sobre una lápida responden `404` y no encolan nada; la lista del admin y el uso no la cuentan.

### §E2.4. Texto al humano (E-04, E-05 y lo que pidió el manager)
- **E-04**, se agrega al final de §E1.3 (ii), después de DH-11: «**Para que lo sepas:** cuando el administrador borra una grabación, el video desaparece de nuestro almacén y del proveedor, y nadie la vuelve a ver; en la base queda un registro mínimo que ninguna pantalla muestra (el identificador que le dio el proveedor, el título y la fecha), para que el sistema no la vuelva a traer del proveedor.»
- **E-05:** §E1.2 queda corregido (abajo, en su lugar).
- **DH-18, en llano** (§E1.3 iii): «Sin la cuenta del proveedor, la plataforma arranca igual y las clases en vivo dicen "no disponible". Así se puede salir a producción sin clases en vivo mientras el cliente no apruebe el gasto; DEPLOY pide las dos variables en su lista.»
- **DH-17** (§E1.3 iii): «Las dos comprobaciones (los 7 puntos de FORO-01 y los 7 de ENVIVO) en la misma sesión: unos 25 minutos, más unos 3 cuando el proveedor termine de procesar la grabación. Antes, unos 5 minutos para preparar los datos (§E1.9).»
- **Los 7 minutos** (§E1.1, punto 2): antes de la parte de grabaciones (01d) entras unos 7 minutos a una sala de prueba desde tu navegador; el enlace te lo da el script en tu terminal.

### §E2.5. Comprobación humana: datos previos y la grabación de prueba en el proveedor (E-06)
- **La grabación de la comprobación 2:** el script de 01a suma el subcomando **`borrar <recordID>`** (llama a `deleteRecordings` desde `adapters/live/bbb.ts`, con una función interna del adaptador; el puerto no cambia). No imprime ninguna URL: solo «borrada: sí/no». **Lo corre el programador justo después de terminar la comprobación 3**, con el `recordID` que anotó en `comprobaciones.md`. Así el plan gratuito (100 MB) queda libre para las dos grabaciones de la comprobación humana (la del punto 1 y la de la sala del punto 6), que se copian y se borran del proveedor solas (DH-11). Si `borrar` falla, el humano la borra desde el panel del proveedor. **VIVO-1A16 (nuevo):** con el `fetch` falso, `borrar` firma `deleteRecordings` con el `recordID`, no imprime URL ni `checksum` (centinelas de §E1.7) e informa el `returncode`. 01a no cambia de conteo (mismos archivos).
- **Los datos previos de §E1.9** los prepara **el humano, con la interfaz, en su entorno local** (`campus_dev`; nunca `prod`), unos 5 minutos, antes de empezar y fuera de los 10 minutos. Ningún agente toca `campus_dev` ni sus cuentas. Con la cuenta del admin:
  1. un maestro M y un alumno A (cuentas de prueba, `@pruebas.local`);
  2. la **clase 1**, con M de maestro y A inscrito (puntos 1, 2 y 6);
  3. la **clase 2**, con M y A, y una clase en vivo programada para mañana (punto 3; la programa M en «Clases en vivo»);
  4. la **clase 3**, con M, sin alumnos, para vincular en el punto 7.
- El punto 7 de §E1.9 vincula **la clase 3 a la clase 1** (la 3 recibe).

## §E1. Enmienda 1 (2026-11-17)

Atiende la revisión del manager (`revision.md`, "Revisión del plan — ENVIVO-01 (2026-11-17)", CAMBIOS REQUERIDOS): N-01 a N-06 (bloquean) y N-07 a N-32. Copia previa del plan: 906 líneas, SHA-256 `35a4f3c6…` (`aprobacion.md`). **§E1 manda sobre el resto del plan donde choquen.** Lo reemplazado no se borra: queda como historial, marcado «(Enmienda 1; N-xx)» con remisión a §E1. Ningún id de prueba ya dado cambia, salvo VIVO-1A10, que sale con N-32. Lo que se presenta al humano es **§E1.1 a §E1.3**.

| Hallazgo | Qué cambia | Dónde |
|---|---|---|
| N-01 | El inventario (1) se rehace con lectura síncrona y asíncrona, como lista con nombre. E6 (`bloqueo-usuario.integracion.test.ts:696`) entra a la lista cerrada de 01c (`proximas.ts`) y de 01d (`grabaciones.ts`); 01b y 01e quedan **sin** SQL propio (prohibido por regla) | §E1.6, §E1.7 |
| N-02 | La comprobación 1 va justo después del commit de 01a y **antes de 01b**; la 2 y la 3, en paralelo con 01b y 01c, antes de 01d | §E1.8 (§D-1), "Pasos" |
| N-03 | `crear` lo corre **solo el humano**, con enlace de moderador; los demás subcomandos no imprimen ninguna URL; VIVO-1A14 lo afirma | §E1.8 (§D-1), VIVO-1A14 |
| N-04 | La regla de los archivos de entorno, literal, en §D-R0; VIVO-1A13 lee solo por ruta explícita. El arquitecto la aplicó en esta enmienda | §E1.4 |
| N-05 | PB-1 (a) con redirecciones (`redirect: "manual"` y cada salto validado) y memoria acotada (`partSize` fijo, contador de bytes, una copia a la vez, espera por inactividad); casos en VIVO-1D04; la comprobación 3 registra la redirección | §E1.3 (PB-1), §E1.8 (§D-6), VIVO-1D04 |
| N-06 | Lápida: `estado_grabacion` suma `'borrada'`; borrar una grabación (admin o borrado de clase) conserva la fila sin referencias ni objeto y encola el borrado en el proveedor. **Cambia el SQL de §D-2** (el tipo y un índice parcial). Decisión técnica, sin DH | §E1.5 |
| N-07 | Las pruebas que prohíben palabras en los comentarios, a §D-R0, con sus archivos | §E1.7 |
| N-08 | Un solo orden de bloqueo: clase y después grabación; `GRABACION_LISTA` toma la grabación `FOR NO KEY UPDATE` después de la clase; caso de concurrencia | §E1.8 (§D-4), VIVO-1D13 |
| N-09 | Si el `UPDATE` de `abierta_en` no afecta una fila, `404 SESION_NO_ENCONTRADA` sin firmar | §E1.8 (§D-4), VIVO-1B14 |
| N-10 | Borrar una sala ya abierta responde `409 SESION_YA_INICIADA` | §E1.8, VIVO-1C05 |
| N-11 | Una vinculada archivada recibe las referencias de grabaciones nuevas, no las copias de recursos | §E1.8 (§D-4), VIVO-1D03, VIVO-1E06 |
| N-12 | Los dobles del conteo del frontend que 01e rompe: dos normales a la lista cerrada y tres `*.ataque` con C-17 a C-19 | §E1.7 (01e) |
| N-13 | El puerto de 01a solo declara lo que 01a implementa; 01d suma `abrirVideo` y `borrarGrabacion`, con `proveedor.ts` en su lista | §E1.8, §E1.7 |
| N-14 | `BBB_URL=` y `BBB_SECRET=` vacías cuentan como ausentes; VIVO-1A01 lo afirma | VIVO-1A01 |
| N-15 | `backend/test/setup.ts` borra `BBB_URL` y `BBB_SECRET` antes de la suite; entra a 01a | §E1.7 (01a), VIVO-1A15 |
| N-16 | La comprobación humana, rehecha para el entorno local; el teléfono con datos móviles va a la prueba piloto de DEPLOY | §E1.9 |
| N-17 | Al cerrar 01a, también la suite completa del frontend | §E1.7 |
| N-18 | `npm run envivo:comprobar` en "Comandos" de `AGENTS.md` y en `README.md` | §E1.10 |
| N-19 | «Uso» con un índice parcial `(grabada_en) INCLUDE (tamano) WHERE estado = 'lista'`; cambia el SQL | §E1.5 |
| N-20 | El cupo se compara con `participantCount − moderatorCount` | §E1.3 (DH-04) |
| N-21 | «Próximas»: ventana en UTC, de `ahora − 300 min` (con el fin programado ≥ ahora) a `ahora + 7 días` | §E1.8 |
| N-22 | Se adopta `createTime` en `join`: un enlace reenviado deja de servir cuando el aula se vuelve a crear | §E1.8 (puerto), R-05 |
| N-23 | El parámetro de ruta y su esquema pasan a `:sesionEnVivoId` / `sesionEnVivoIdSchema` (el prefijo literal, `"sesionEnVivoId: …"`); la afirmación del grep se corrige | §E1.8, C-1, C-4 |
| N-24 | Modelos de Prisma fijados: `SesionEnVivo`, `InvitacionDeSala`, `Grabacion`, `GrabacionDeClase`, `ClaseVinculada` | §E1.5 |
| N-25 | Conteos corregidos: 01b 28, 01c 29, 01d ~32 (su enmienda de arranque decide si se parte), 01e ~31 | §E1.7 |
| N-26 | Riesgo nuevo R-16 (grabaciones de lo borrado antes de registrarse quedan en el proveedor) | §E1.11 |
| N-27 | DH-15 dice que `fast-xml-parser` 5.11.2 ya llega con `minio`; versión `^5` y límites de entidades | §E1.3 (DH-15) |
| N-28 | El `README.md` le dice al humano cómo retirar el contenedor huérfano (`--remove-orphans`) | §E1.10 |
| N-29 | Frase de `SESION_MODIFICADA` con sus caminos; textos de sala «esta sala»; el control de «Vincular» lo elige la enmienda de 01i (no `NativeSelect`) | §E1.8 |
| N-30 | DH-08 nombra la frase de PRD §6 y su cambio al cierre | §E1.3 (DH-08), §E1.10 |
| N-31 | Documentos: ESSENTIALS "Tablas" sin `clases_en_vivo`; ARCHITECTURE §11 la fila del bucket; ESSENTIALS "Archivos" la credencial; PRD §6 las vistas | §E1.10 |
| N-32 | `verificarAvisoDeGrabacion` sale de 01a y va entero a DEPLOY con su ruta (sale `adapters/live/aviso.ts` y VIVO-1A10) | §E1.3 (DH-14), §E1.7 |

### §E1.1. Para la aprobación del humano (resumen)
1. **Nueve subentregas, un commit cada una, y un solo PR a `main` al cerrar 01i:**
   - **01a** retira LiveKit, configura `BBB_*`, crea el adaptador de BigBlueButton con su doble y el script de comprobaciones (~23 archivos, más 8 documentos que transcribe el orquestador);
   - **01b** la migración (PARADA con su SQL) y las clases en vivo de una clase: programar, editar, cancelar, entrar (~28);
   - **01c** las salas del administrador y «Próximas clases en vivo» (~29);
   - **01d** las grabaciones: copia, sondeo, lista, reproducción y gestión del admin (~32; espera PB-1 y las comprobaciones; su enmienda de arranque decide si se parte en dos);
   - **01e** clases vinculadas, borrado de una clase con grabaciones y recursos compartidos (~31; espera PB-2);
   - **01f a 01i** las pantallas (~26 a 28 cada una).
2. **Antes de 01b**, el programador comprueba la versión de BigBlueButton y la firma con la cuenta de prueba (segundos, sin navegador). **Antes de la parte de grabaciones (01d)**, tú entras unos 7 minutos a una sala de prueba desde tu navegador (el enlace te lo da el script en tu terminal), para que haya una grabación, y se comprueba que el video MP4 se obtenga por la API. Después, el programador la borra del proveedor. **(Enmienda 2; E-06.)**
3. **Lo que apruebas por escrito** (carril sensible): §E1.2.
4. **Tus decisiones:** dos que bloquean (PB-1 y PB-2), doce que decides o confirmas, y seis técnicas ya tomadas que puedes cambiar (§E1.3).

### §E1.2. Lo que el humano aprueba por escrito (carril sensible)
1. **La migración de 01b, como PARADA:** el programador te muestra el SQL y espera tu confirmación escrita antes de aplicarla. Es aditiva: cinco tablas nuevas, un tipo, restricciones e índices (§D-2 con §E1.5).
2. **`middleware/` en 01c:** un paso nuevo de la cadena de autorización, `requireInvitacion`, para las rutas de las salas (`:salaId`), y la guarda de rutas que lo exige.
3. **`infra/` en 01a:** sale el servicio `livekit` de `infra/docker-compose.yml` y el bloque `LIVEKIT_*` de `infra/.env.example`.
4. **Borrar dos archivos en 01a:** `infra/livekit/livekit.dev.yaml` y `frontend/src/services/liveService.ts`.
5. **La dependencia `fast-xml-parser`** en `backend/` (DH-15), si la confirmas.
6. **Los cambios a `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md` y `.claude/agents/tester.md`** de 01a (sin LiveKit; `envivo:comprobar` en "Comandos"), con el texto de "Documentos a actualizar" y §E1.10. Los transcribe el orquestador con tu autorización. **(Enmienda 2; E-05: suman ESSENTIALS y ARCHITECTURE.)**
6b. **(Enmienda 2; E-05.)** **(Enmienda 4: el texto vigente es el de §E4.5, que precisa el id de una sesión de clase y las reglas de la guarda, también la de un parámetro con otro nombre o un comodín bajo `/salas/` (H-01).)** **ESSENTIALS "Autorización" se amplía en 01c**: el paso 6 de la cadena suma una tercera variante, `requireInvitacion` (las salas del administrador). Lo transcribe el orquestador con tu autorización en el commit de 01c, con este texto: «`requireInvitacion` (ENVIVO-01c): en las rutas con `:salaId`, deja pasar al admin si la ruta lo nombra y a quien esté invitado directamente o por una clase activa donde esté inscrito o sea maestro; sala inexistente o ajena, el mismo `403 SIN_ACCESO_A_LA_SALA`.».
7. **Si eliges PB-1 (a):** la excepción escrita a la regla 6 de `AGENTS.md`, con sus límites.

### §E1.3. Decisiones para el humano, en tres grupos
**(Enmienda 1; reemplaza para la presentación a "Preguntas bloqueantes" y "Decisiones para el humano" de abajo, que quedan como historial.)**

#### (i) Bloquean su subentrega

**PB-1 · Cómo llega el video de una grabación a nuestro almacén. Bloquea 01d.** *(Enmienda 1; N-05.)*
- **Qué se decide.** Ya decidiste que las grabaciones se copian a nuestro almacenamiento. Pero una regla del proyecto dice que los archivos nunca pasan por nuestro servidor: solo se firman enlaces para que el navegador suba o baje directo al almacén. El almacén (R2 o MinIO) solo sabe copiar desde otro almacén igual, no desde una página web, y BigBlueButton no deja sus videos en un almacén nuestro. Así que alguien tiene que "pasar" el video, y hay que elegir quién.
- **(a) Recomendada: el worker lo pasa en flujo, con límites estrictos.** El proceso de fondo (nunca la API ni una petición de alguien) baja el MP4 del proveedor y lo sube al almacén al mismo tiempo, por pedazos. Límites:
  - solo de una dirección del mismo servidor que `BBB_URL`; si el proveedor redirige a otro lado, cada salto se vuelve a revisar y, si sale de ese servidor, se cancela (como máximo 2 saltos);
  - memoria fija: pedazos de 16 MiB, uno a la vez en memoria; nada se escribe en disco;
  - un contador corta la copia si pasa de `GRABACION_TAMANO_MAXIMO_MB` (4096 por omisión) o del tamaño que el proveedor anunció;
  - una copia a la vez; si no llegan datos en 2 minutos, se corta; una hora como máximo por intento y tres reintentos.
  - **Qué cuesta:** una excepción escrita a la regla 6 ("salvo la copia de grabaciones del proveedor, en el worker, en flujo y con estos límites"), que se anota en `AGENTS.md`, ESSENTIALS y ARCHITECTURE; y tráfico por el servidor del worker (unos 0.5 GB por hora de clase, de bajada y de subida), que DEPLOY dimensiona. Funciona con cualquier proveedor que dé el MP4 por una dirección web. No hace falta una credencial nueva del almacén.
- **(b) Que el proveedor deje los videos directo en nuestro almacén.** No rompe la regla. Pero no sabemos si Aulas en Vivo lo ofrece (hay que preguntarle), una llave de escritura nuestra quedaría en manos del proveedor, y al cambiar de proveedor o pasar a un servidor propio habría que volver a (a). Con (b), 01d espera su respuesta.
- **(c) No copiar: usar el reproductor web del proveedor.** Contradice tu decisión del 2026-11-11: las grabaciones quedarían en el proveedor, con enlaces que se pueden compartir fuera de la plataforma, y morirían con la cuenta. Solo es la salida si la comprobación 3 falla.
- **Si el MP4 no se obtiene por la API (comprobación 3):** PARADA; decides entre otro proveedor o (c).
- Lo que no depende de PB-1: las listas, el sondeo y la gestión del admin; solo cambia el paso "copiar el video".

**PB-2 · Los recursos de aprendizaje de una clase vinculada. Bloquea 01e.** *(Sin cambio de opciones; redacción más llana.)*
- **Qué se decide.** La clase asíncrona recibe los recursos de aprendizaje de su clase de origen (decisión del dueño). Hay que decidir cómo le llegan, de quién son los comentarios y qué pasa si se corrige o se borra uno en la de origen.
- **(a) Recomendada: copia al publicar, sin sincronizar.** Cuando el administrador publica un recurso de aprendizaje en la clase de origen, aparece al mismo tiempo una copia en cada vinculada, con sus adjuntos, y sus alumnos reciben el aviso de recurso nuevo (cuando exista NOTIFICACIONES). Cada clase tiene sus propios comentarios. Borrar o archivar la clase de origen no le quita nada a la vinculada. **Lo que cuesta:** solo llegan los recursos **nuevos** (al vincular no se copian los que ya había: la vinculada suele nacer de "Duplicar clase", que ya los copió); y **si el administrador corrige o borra un recurso en la de origen, tiene que corregir o borrar también la copia**. Una vinculada archivada no recibe copias.
- **(b) Una sola publicación visible en las dos clases.** Lo que se corrige se ve en las dos, pero obliga a separar los comentarios por clase y a decidir qué pasa al borrar la clase de origen (hoy se llevaría el recurso). Es el cambio más grande.
- **(c) Copias que se mantienen iguales.** Como (a), más copiar cada corrección. El doble de trabajo y más casos raros.
- **(d) Fuera de ENVIVO.** Un encargo propio después; mientras, el administrador publica el recurso en las dos clases. 01e queda en unos 22 archivos.

#### (ii) Las decides o confirmas tú

*Decide:*
- **DH-02 · La grabación.** Se decide si el maestro controla la grabación. **(a) Recomendada: automática, sin control**: toda clase se graba completa, como pidió el cliente; se graba también lo que el maestro quisiera omitir; RF-41 se reescribe al cierre. (b) Automática, y el maestro puede pausar: si olvida reanudar, se pierde parte. (c) La inicia y la detiene el maestro, como dice hoy RF-41: contradice al cliente.
- **DH-05 · Las salas del administrador.** Se decide quién entra. **(a) Recomendada: usuarios de la plataforma, por clase completa y por persona**: al crear la sala, el admin elige clases (entran sus alumnos y maestros mientras la clase esté activa) y personas una por una; él modera; las grabaciones de una sala solo las ve él. Sirve para juntas de maestros y conferencias para varios grupos. (b) Solo clases. (c) Solo personas. (d) También personas externas con un enlace: contradice la regla de que nadie escribe su nombre al entrar (RN-12) y abre una puerta sin cuenta; si el colegio lo necesita (por ejemplo, padres), es un encargo propio.
- **DH-07 · Clase archivada.** **(a) Recomendada, la regla de hoy para archivadas**: no se programa ni se entra; el maestro y el admin ven sus clases en vivo y sus grabaciones; **el alumno no** (como hoy, que de una archivada solo ve sus calificaciones); una clase vinculada conserva lo que recibió. (b) El alumno sigue viendo las grabaciones de sus clases archivadas: suma una vista y una regla.
- **DH-10 · Las grabaciones al borrar definitivamente una clase.** **(a) Recomendada: se borran las que solo esa clase muestra; se conservan las que también muestra otra clase**, y el diálogo de borrar dice las dos cifras. (b) Nunca se borran con la clase: quedan "sin clase" en la lista del admin hasta que él las borre (más prudente, pero acumula videos que nadie ve).
- **DH-11 · La copia que queda en el proveedor.** **(a) Recomendada: después de copiar el video y comprobar su tamaño en nuestro almacén, se borra del proveedor.** Tu regla "nada se borra automáticamente" se refiere a **nuestra** copia, que nunca se borra sola. Sin esto, el espacio del proveedor se llena (el plan gratuito tiene 100 MB). Confírmalo. (b) Se conserva en el proveedor y se borra a mano en su panel.
- **Para que lo sepas** *(Enmienda 2; E-04)*: cuando el administrador borra una grabación, el video desaparece de nuestro almacén y del proveedor, y nadie la vuelve a ver; en la base queda un registro mínimo que ninguna pantalla muestra (el identificador que le dio el proveedor, el título y la fecha), para que el sistema no la vuelva a traer del proveedor.
- **DH-12 · Vínculos entre clases.** **(a) Recomendada:** solo el admin los crea y los quita, cuando quiera; una clase recibe de **un** solo origen; sin cadenas; las dos activas al vincular; al vincular, recibe también las grabaciones que ya existían; quitar el vínculo conserva lo recibido. (b) Solo lo nuevo desde el vínculo. (c) Solo al crear o duplicar la clase.
- **DH-15 · Una dependencia para leer las respuestas de BigBlueButton (XML).** **(a) Recomendada: `fast-xml-parser`** (`^5`), solo en el adaptador, con los límites de entidades configurados. **Ya está en el proyecto**: la trae `minio` (versión 5.11.2, `package-lock.json`), así que declararla no trae código nuevo; aun así, `AGENTS.md` pide tu confirmación por ser dependencia directa. (b) Un lector propio, sin dependencia y con más riesgo de errores (las direcciones de las grabaciones traen entidades como `&amp;`).

*Confirma la recomendada (preguntas 19 y 20 del PRD):*
- **DH-01 · El aula se abre en una pestaña nueva** (a). Nuestra página queda abierta; si el navegador bloquea la pestaña, el aula se abre en la misma. Alternativas: misma pestaña (b), embebida (c, no se recomienda: cámara y micrófono suelen fallar en el celular).
- **DH-03 · Los alumnos entran con el micrófono apagado y solo el maestro ve sus cámaras** (a); el maestro les da la palabra desde el aula. Alternativas: modo webinar estricto (b) o abierto (c).
- **DH-04 · Cupo de 50 alumnos o invitados por sala** (a) (`ENVIVO_CUPO_POR_SALA`); **los maestros y el admin no cuentan** (se resta a los moderadores) y siempre entran. Con la sala llena, el alumno lee «La clase en vivo está llena. Avisa a tu maestro.». Alternativa: sin cupo nuestro (b).
- **DH-06 · Programan los maestros de la clase y el admin; el admin entra como «Administración»** (a). Abren el aula solo ellos; el alumno entra cuando ya está abierta; una clase en vivo que ya se dio no se edita ni se cancela. Alternativas: el admin no entra a clases (b); autoría por sesión (c).
- **DH-08 · Las grabaciones, como tercer bloque de «Recursos»** (a). PRD §6 dice hoy «La lista de grabaciones sigue donde ya está ("Grabaciones" del estudiante)»; al cierre dirá que la lista vive en «Recursos» › «Grabaciones», en los tres roles. Alternativa: en la página "Clases en vivo" (b).

#### (iii) Decisiones técnicas tomadas (puedes cambiarlas)
- **DH-09 (a):** la dirección para ver una grabación dura 5 minutos y el reproductor pide otra sola cuando vence. *Razón: no cambia la regla de 5 minutos de ESSENTIALS.*
- **DH-13 (a):** «Próximas clases en vivo» en los inicios; el calendario va al hito 3. *Razón: sin avisos, es como se entera el alumno; el calendario ya está en el hito 3 del PRD.*
- **DH-14 (a):** el aviso de "grabación lista" (su ruta pública **y** la verificación de su firma) va entero a DEPLOY. *Razón: necesita una dirección pública y un lector de formularios que hoy prohíbe una prueba; hasta entonces el sondeo cada 10 minutos lo cubre (N-32).*
- **DH-16 (a):** un solo PR al cerrar 01i. *Razón: `main` nunca tiene medio ENVIVO.*
- **DH-17 (a):** las dos comprobaciones (los 7 puntos de FORO-01 y los 7 de ENVIVO, §E1.9) en la misma sesión, en dos listas: unos 25 minutos, más unos 3 cuando el proveedor termine de procesar la grabación; antes, unos 5 minutos para preparar los datos. *Razón: la regla es por encargo; la de ENVIVO se rehízo para el entorno local (N-16).* **(Enmienda 2.)**
- **DH-18 (a):** sin la cuenta del proveedor, la plataforma arranca igual y las clases en vivo dicen "no disponible". *Razón: permite salir a producción sin clases en vivo mientras el cliente no apruebe el gasto; DEPLOY pide las dos variables (`BBB_URL` y `BBB_SECRET`) en su lista.* **(Enmienda 2.)**

### §E1.4. Archivos de entorno (N-04): regla que se suma a §D-R0, literal
> **Archivos de entorno (incidente del plan, 2026-11-17).**
> - Ningún agente lee, busca ni lista el contenido de `**/.env` ni de `**/.env.*`, salvo `**/.env.example`.
> - Toda búsqueda (Grep, `rg`, `git grep`) sobre la raíz, `infra/`, `backend/`, `frontend/` o `shared/` lleva `--glob '!**/.env' --glob '!**/.env.*'` (o el filtro `glob` equivalente de la herramienta). Nunca usa `--hidden`, `--no-ignore`, `-u`, `-uu`, `grep -r` ni `find … -exec`.
> - Un `.env.example` se lee por su ruta explícita.
> - Ninguna prueba ni script nuevo recorre `infra/` ni la raíz con `readdir`: lee cada archivo por su ruta explícita.
> - Si una salida muestra por accidente una línea de un `.env`, el agente no la copia a ningún archivo ni mensaje, se detiene y lo reporta al orquestador, que avisa al humano.
- **VIVO-1A13** lee solo por ruta explícita `infra/docker-compose.yml`, `infra/.env.example` y `eslint.config.mjs`, y recorre únicamente `backend/src` y `frontend/src`. Afirma además que `infra/livekit/livekit.dev.yaml` no existe (por su ruta, sin listar la carpeta).
- El arquitecto aplicó la regla en esta enmienda: todas sus búsquedas excluyeron `**/.env*`.

### §E1.5. N-06, N-19 y N-24: la lápida de una grabación borrada y el SQL de §D-2
**(Enmienda 2; E-01, E-02 y E-03: el SQL completo y vigente está en §E2.1; lo que hace el worker con una lápida y lo que exigen las rutas, en §E2.3. La frase «`GRABACION_LISTA` termina sin hacer nada si la encuentra `borrada`» vale solo antes de copiar.)**
**Decisión (técnica, sin DH; antes de la PARADA de la migración):** una grabación borrada **no** se elimina de la tabla: queda como **lápida**.
- `estado_grabacion` suma `'borrada'`. Borrarla (ruta 17, o el borrado definitivo de una clase con DH-10 a) hace, en una transacción: `UPDATE grabaciones SET estado = 'borrada', tamano = NULL` (con Prisma), `grabacionDeClase.deleteMany` de sus referencias, `BORRAR_OBJETOS` con su `clave_objeto` y `BORRAR_GRABACION_DEL_PROVEEDOR` con su `record_id`. Conserva `record_id`, `titulo` y `grabada_en`.
- El sondeo registra con `skipDuplicates` por `record_id`: una lápida **impide** que la grabación vuelva a registrarse y copiarse. `GRABACION_LISTA` termina sin hacer nada si la encuentra `borrada`.
- Las listas (de la clase, del admin y «Uso») excluyen `'borrada'`. Nada se muestra de una lápida.
- Se borra también del proveedor (aunque nunca se haya copiado: `fallida` o `pendiente`), así el sondeo deja de verla.
- Consecuencia para los inventarios: **no hay** `grabacion.delete`/`deleteMany` en `backend/src`; el borrado que se suma a `lecturas-fx-r2` (C-11) es `grabacionDeClase` (§E1.7).
- Prueba nueva: **VIVO-1D14** borrar una grabación (lista, `fallida` y `pendiente`) y volver a sondear con el proveedor que todavía la tiene: no se crea fila ni trabajo; la lápida no aparece en ninguna lista; se encoló el borrado en el proveedor.

**Cambios al SQL previsto de §D-2:**
```sql
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida', 'borrada');
-- (el CHECK "grabaciones_lista_con_tamano" no cambia: una lápida no tiene tamaño)
-- A mano (N-19): «Uso» suma tamaños solo de las listas, con un recorrido del índice.
CREATE INDEX "grabaciones_listas_uso_idx" ON "grabaciones"("grabada_en") INCLUDE ("tamano")
  WHERE "estado" = 'lista';
```
**Modelos de Prisma (N-24):** `SesionEnVivo` (`@@map("sesiones_en_vivo")`, accesor `sesionEnVivo`), `InvitacionDeSala` (`invitaciones_de_sala`, `invitacionDeSala`), `Grabacion` (`grabaciones`, `grabacion`), `GrabacionDeClase` (`grabaciones_de_clase`, `grabacionDeClase`), `ClaseVinculada` (`clases_vinculadas`, `claseVinculada`); enum `EstadoGrabacion` (`@@map("estado_grabacion")`). C-3, C-7, C-11 y C-16 usan esos accesores.

### §E1.6. N-01: el inventario (1) rehecho (las pruebas que leen el código)
**Comandos** (sobre el árbol de `d03368b`, igual a `21de3c3` en los paquetes; con el filtro de §E1.4):
- Backend: `rg -l --glob '!**/.env' --glob '!**/.env.*' 'readFileSync|readdirSync|readFile\(|readdir\(|fs/promises|import\.meta\.glob|\?raw|new ESLint\(|spawn\(' backend` → 49 archivos; sin `test/global-setup.ts` y `src/adapters/notifier/registro.ts` (no son pruebas): **47 pruebas**.
- Frontend: `rg -l … 'readFileSync|readdirSync|readFile\(|readdir\(|fs/promises|node:fs|from "fs"|import\.meta\.glob|\?raw|spawn\(' frontend/src` → **48 pruebas** (las mismas de §E12.2 del plan de FORO-01).

**Backend, las 47, por grupo** (qué leen, qué fijan, en qué subentrega entran):
| Pruebas | Qué leen | Qué fijan | ENVIVO |
|---|---|---|---|
| `bloqueo-usuario.integracion` **E6** (`:696`) | `readdir`/`readFile` de `src/adapters/db/*.ts` | **lista cerrada** de 19 archivos con `$queryRaw`/`$executeRaw` en código | **Lista cerrada en 01c (`proximas.ts`) y 01d (`grabaciones.ts`)**; 01b, 01c (`salas.ts`) y 01e (`vinculos.ts`) **sin** SQL etiquetado (prohibido; Prisma). `borrado-de-clase.ts` y `publicaciones.ts` ya están en la lista |
| `bloqueo-usuario.integracion` **E7** (`:738`) | `src/` entero | `bloqueo-usuario` solo desde `adapters/db` | Restricción |
| `lecturas-fx-r1.ataque` (`:758`) | `src/` entero | `instantaneaUnica: true` por archivo (lista cerrada); nadie fuera de `adapters/db` nombra `enTransaccion` ni los niveles | **C-2, C-6, C-10, C-15** |
| `lecturas-fx-r2.ataque` (`:918`, `:976`) | `src/` entero | los llamadores de `listarPublicaciones`; los modelos que se borran (lista cerrada); ningún `DELETE FROM`/`TRUNCATE`, comentarios incluidos | **C-3, C-7, C-11, C-16**; restricción |
| `temas-01a-r1.ataque` (`:954`), `hilo-01c-r1.ataque` (`:703`), `entregas-01b-r1.ataque` (`:1003`) | `src/` entero o `entregas.ts` | `FOR KEY SHARE` solo en `entregas.ts` y `referencias.ts`; `bloquearClase` solo en `bloqueo-clase.ts`; reglas de `handlers/tareas/` | Restricción |
| `temas-01a-r3.ataque` (`:405`), `arquitectura-cuentas-r1.ataque` | `src/` entero y los `package.json` | `Unsafe` solo en `cliente.ts`; Prisma, `pg-boss`, `resend` y `notifier` en su lugar; archivos nuevos de `workers/` y `core/eventos/` sin `console.` ni `estadoPago`; dependencias prohibidas | Restricción (`fast-xml-parser` no es prohibida) |
| `muro-c-r1.ataque` (`:633`, `:1127`), `muro-c-r2.ataque` (`:320`) | `src/` entero y `frontend/src` | quién nombra las colas de avisos; ninguna copia de la regla de visibles ni de `normalizarTextoLargo` | Restricción |
| `tareas-01b-r1.ataque` (`:788`) | `src/` entero | nadie escribe en `notificaciones` | Restricción |
| `tareas-01a-r1.ataque` (`:726`), `instantanea-01b-r1.ataque` (`:526`), `alumnos-b-r1.ataque` (`:1151`), `dudas.integracion` (`:741`), `core/entregas/entregas.test.ts` (`:331`) | archivos de tareas, inscripciones, dudas y entregas | reglas de esos archivos | No los toca ENVIVO |
| `calificaciones-estatico` (CAL-1A18, `:36` a `:87`), `calificaciones-lecturas-estatico` (CAL-1B08, `:42` a `:110`), `exportacion-calificaciones-estatico` (CAL2-A08, `:40` a `:131`), `calificaciones-estatico-01a-r1.ataque` (CAL-T-20, CAL-T-21), `calificaciones-estatico-01b-r1.ataque` | `app.ts`, `adapters/db/index.ts`, `entregas.ts`, `tareas.ts`, `calificaciones.ts`, `adapters/queue/colas.ts` y otros por ruta | **palabras prohibidas en los comentarios** (N-07); `adapters/db` no importa `adapters/queue`; SQL de calificaciones | **Restricción en 01b a 01e** (§E1.7) |
| `foros-estatico` (FORO-1A51 a 1A53, `:116` a `:252`) | `handlers/foros.ts`, `app.ts`, `adapters/db/{foros,actividades,tareas,entregas,publicaciones,index}.ts` | el texto exacto `app.register(forosHandler, { prefix: "/api", almacen: almacenDeLaApp })` después de `calificacionesHandler`; palabras prohibidas en comentarios de esos archivos | Restricción: los registros nuevos de `app.ts` van después y no tocan esa línea; 01e (`publicaciones.ts`) y todo cambio en `index.ts` sin esas palabras en comentarios |
| `esquemas-exportacion`, `calificaciones-estatico` (`:76`), `calificaciones-lecturas-estatico` (`:90`), `foros-estatico` (`:226`), `entregas-01b-r1.ataque` (`:1035`) | `shared/src/{calificaciones,entregas,foros}.ts` | sus esquemas son `z.strictObject` | No los toca ENVIVO (`shared/src/clases.ts` de 01e no está entre ellos) |
| `guarda-clase-r1.ataque` (`:89`), `guarda-clase-r2.ataque` (`:177`) | ESLint con `eslint.config.mjs` | reglas de `addHook` y de rutas | Vigiladas en 01a (cambia la lista de librerías) |
| `higiene-de-pruebas.integracion` | `test/` y `src/` | `NOWAIT`; un `$transaction`; `addHook`, métodos bloqueados, `setErrorHandler`; la fábrica de Fastify | Restricción |
| Las 9 de migraciones (`calificaciones-migracion`, `clases-archivadas-migracion`, `migracion-clases-03a`, `-03b`, `migracion-clases03a-r1.ataque`, `migracion-01a-r1.ataque`, `migracion-foro-01`, `migracion-maestros-de-clase`, `sexto-paso-02a-r1.ataque`) | `prisma/migrations/*/migration.sql` hasta la suya | sus migraciones | Vigiladas en 01b: aplican solo hasta la suya; la nueva va después |
| `api-real.ataque`, `arranque-r1.ataque` y los 7 `logs-*.ataque` (`spawn` de `src/server.ts` o de un script) | arrancan la API real con `process.env` | logs y arranque | Vigiladas; por N-15, `test/setup.ts` borra `BBB_*` antes, así no heredan la cuenta |
| `notifier-registro`, `worker-03c-r1.ataque`, `worker-r1.ataque` | `backend/tmp/correos/` | correos escritos | No los toca ENVIVO |

**Frontend, las 48:** la tabla de §E12.2 y §E13.2 del plan de FORO-01, con la misma clasificación. Para ENVIVO entran: `styles/clases-r1.ataque` (V-06, **C-n en 01f a 01i**); `lib/errores-ch3-r2.ataque` (**C-4, C-8, C-12**: prefijos de `shared/src/envivo.ts`); `lib/estatico-ch3-r2.ataque` (**restricción**: ningún formulario nuevo usa `if (<m>.isError) <m>.reset()`); `lib/estado-por-id-estatico-ch6` (CH6-A30 (a), la vista "Clases en vivo" con `key={claseId}`); `lib/guardas-de-doble-clic-estatico` y `lib/guardas-ch4-r1.ataque`; `components/layout/estatico-r1.ataque`; `features/clases/estatico-02c-r1.ataque`, `errores-ch3-r1.ataque`, `estatico-r1.ataque`, `errores-ch3`, `ver-mas-01e-r3.ataque`, `refactor-01c-r1.ataque`, `reloj-01e-r4.ataque` y `estatico-03c1-r1.ataque` (01f, 01g e 01i tocan `features/clases`); `styles/tokens` y `tokens-r1.ataque` (leen `docs/DESIGN.md`: §7.35 no toca la tabla de tokens); las demás, fuera. Cada enmienda de arranque de 01f a 01i trae esta lista con lo que cambia en cada una (revisión del manager, punto 6).

### §E1.7. Por subentrega: lo que cambia con la Enmienda 1
**Restricciones nuevas de §D-R0 (N-07), en 01b a 01e:** ningún comentario de un archivo nuevo o cambiado de `backend/src` nombra `COMENTARIO_CREADO`, `AVISO_FALLIDO`, `PUBLICACION_CREADA`, `MATERIAL_CREADO`, `colaDePublicacion`, `DELETE FROM`, `TRUNCATE`, `REPEATABLE READ`, `RepeatableRead`, `Serializable` ni `instantaneaUnica: true` (y fuera de `adapters/db`, tampoco `enTransaccion`, `instantaneaUnica` ni `isolationLevel`). Lo leen en crudo CAL-1A18 (`app.ts`, `adapters/db/index.ts`, `adapters/queue/colas.ts`), CAL-1B08 y CAL2-A08 (`adapters/db/index.ts`), FORO-1A53 (`app.ts`, `adapters/db/index.ts`, `adapters/db/publicaciones.ts`) y CAL-T-20 (`adapters/queue/colas.ts`, sin `DELETE FROM`, niveles ni `enTransaccion`/`instantaneaUnica`/`isolationLevel`). Además: ningún archivo de `adapters/db` importa `adapters/queue` (CAL-1A18 `:68`; las colas llegan como callbacks); `app.ts` conserva literal la línea de `forosHandler` (FORO-1A51).

**01a** (~23 + 8 documentos):
- Sale de "Se toca": `backend/src/adapters/live/aviso.ts` y `aviso.test.ts` (N-32). Entra `backend/test/setup.ts` (N-15: borra `BBB_URL` y `BBB_SECRET` antes de la suite, con su comentario). El puerto `core/envivo/proveedor.ts` declara solo `abrirSala`, `enlaceDeEntrada` y `estadoDeLaSala` (N-13); con N-22, `abrirSala` devuelve `{ createTime }`, `estadoDeLaSala` devuelve `{ abierta, participantes, moderadores, createTime | null }` y `enlaceDeEntrada` recibe `createTime`. `grabacionesPublicadas` pasa a 01d (lo usa el sondeo).
- Documentos de transición: suman `README.md` y `AGENTS.md` "Comandos" con `envivo:comprobar` (N-18; texto en §E1.10): 8 documentos.
- **Suites al cerrar 01a (N-17):** la del backend completa **y la del frontend completa** (borra `services/liveService.ts`).
- VIVO-1A10 **sale** (N-32). VIVO-1A01 suma: `BBB_URL=` y `BBB_SECRET=` vacías cuentan como ausentes y la API arranca (N-14). **VIVO-1A14 (N-03):** `crear` imprime un solo enlace, de **moderador**, y una línea que dice que es para el navegador del humano; `version`, `firma`, `grabaciones` y `video` no imprimen ninguna URL: con un centinela de host (`centinela-host.prueba`) y de consulta (`?centinela=1`) en las respuestas falsas, su salida no contiene ninguno de los dos; solo imprimen la forma de la ruta sin host ni consulta, «mismo host que `BBB_URL`: sí/no» y «redirección: no / sí, al mismo host / sí, a otro host». **VIVO-1A15 (N-15):** con `BBB_URL` y `BBB_SECRET` puestas en `process.env` antes de cargar `test/setup.ts`, después de cargarlo no existen.
- Lista cerrada: ninguna normal; C-n: ninguno (sin cambio).

**01b** (28; N-25: los dos README cuentan por separado) **(Enmienda 3: pasa a 30, con `config/envivo.ts` y C-20; la lista vigente está en §E3.2)**: sin SQL etiquetado en `adapters/db/sesiones-en-vivo.ts` (la marca `abierta_en` con `updateMany`; el bloqueo con `bloquearClase`). E6 **no cambia**. Con N-23, la ruta usa `:sesionEnVivoId` y C-1 dice `/api/clases/:claseId/sesiones-en-vivo/:sesionEnVivoId` en sus tres entradas; C-4 suma `"sesionEnVivoId"` en lugar de `"sesionId"`. La afirmación del grep queda: «`rg -n "sesiones-en-vivo|sesionEnVivoId|CLASE_POR_COMENZAR" … --glob "*.test.*"` → 0 (`sesionId` sí aparece en `bloqueo-usuario.integracion` y `cuentas-03a-r1.ataque`, por las sesiones de `auth`: por eso el nombre nuevo)».

**01c** (29) **(Enmienda 4: 28; lista vigente en §E4.6)**: suman `backend/test/bloqueo-usuario.integracion.test.ts` (**lista cerrada E6**) y los tres README (`handlers/`, `adapters/`, `middleware/`). **E6, cambio literal:** la lista ordenada suma `"proximas.ts",` entre `"invitaciones.ts",` y `"publicaciones.ts",`; el título del `it` suma `proximas.ts` antes de «y gestion-de-usuarios.ts» con el resto de la enumeración igual; y el bloque de comentarios de arriba suma «// ENVIVO-01c (§D-4, «Próximas»): proximas.ts (una sola consulta con UNION ALL de las clases inscritas, las impartidas y las salas invitadas).». `adapters/db/salas.ts` sin SQL etiquetado (el sexto paso con un `findFirst` de Prisma y filtros `some`).

**01d** (~32): suman `core/envivo/proveedor.ts` (`grabacionesPublicadas`, `abrirVideo`, `borrarGrabacion`; N-13) y `bloqueo-usuario.integracion.test.ts` (**E6**: suma `"grabaciones.ts",` entre `"gestion-de-usuarios.ts",` y `"invitaciones.ts",`, con su comentario «// ENVIVO-01d (§D-4): grabaciones.ts (el FOR SHARE de la clase y el FOR NO KEY UPDATE de la grabación al quedar lista, y el INSERT … SELECT de sus referencias).» y el título). **C-11** pasa a sumar `"grabacionDeClase"` (no `"grabacion"`: §E1.5) con «// ENVIVO-01d, C-11 (§E1.5): borrar una grabación quita sus referencias con Prisma; la fila queda como lápida.». La enmienda de arranque de 01d recuenta y, si pasa de 33, propone partirla en 01d1 (puerto, adaptador, almacén, cola, sondeo y worker) y 01d2 (rutas y sus pruebas).

**01e** (~31): `adapters/db/vinculos.ts` sin SQL etiquetado: el `INSERT … SELECT` de las referencias al vincular vive en `adapters/db/grabaciones.ts` (`copiarReferenciasDeOrigen`), que ya está en E6 desde 01d. E6 **no cambia**. **N-12, lista cerrada y C-n (grep `rg -n --glob '!**/.env*' "archivos: \d+|calificaciones: \d+," frontend/src/features/clases`):**
- lista cerrada (normales): `features/clases/clases-admin-01c.test.tsx` `:82`, `:217`, `:504`, `:508` y `:1403-1409`; `features/clases/clases-admin-01c-rutas.test.tsx:111-118` (cada doble suma `grabacionesQueSeBorran: 0, grabacionesQueSeConservan: 0`);
- **C-17** `clases-admin-01c-r1.ataque.test.tsx:144-150`, **C-18** `clases-admin-01c-r2.ataque.test.tsx:140-146`, **C-19** `clases-admin-01c-r3.ataque.test.tsx:135-141` y `:459-465`: cada doble del conteo suma `grabacionesQueSeBorran: 0,` y `grabacionesQueSeConservan: 0,` después de `archivos: …,`, con «// ENVIVO-01e, C-n (DH-10): el conteo trae las dos cifras de grabaciones; esta clase no tiene ninguna.». La frase del diálogo no cambia hasta 01i. El repaso de arranque de 01e repite el grep por si algún doble más arma el conteo.

### §E1.8. Correcciones de diseño (N-02, N-03, N-05, N-08 a N-11, N-13, N-21, N-22, N-23, N-29)
- **§D-1 (N-02 y N-03):** la comprobación 1 (`version` y `firma`) la corre el programador **justo después del commit de 01a y antes de arrancar 01b**; si falla, PARADA antes de construir 01b. Las comprobaciones 2 y 3 corren en paralelo con 01b y 01c y terminan antes de 01d. **`crear` lo corre solo el humano, en su terminal** (`npm run envivo:comprobar -- crear`); el enlace que imprime es de **moderador**, para que pueda cerrar la sala y el proveedor la procese; ningún agente ve ese enlace. La sala de prueba dura **7 minutos o más** (sirve también para la comprobación humana, §E1.9). La comprobación 3 registra si el MP4 llega con redirección y a qué host (mismo u otro).
- **§D-6, "SSRF en la copia" y "La copia" (N-05):** `abrirVideo` hace `fetch` con `redirect: "manual"`; ante un `3xx`, valida el `Location` contra el host de `BBB_URL` (y `https`, salvo fuera de production) y sigue, con un máximo de 2 saltos; otro host o un tercer salto ⇒ error que pg-boss reintenta y, al final, `fallida`. `subirFlujo` usa un cliente de subida con `partSize` fijo de 16 MiB (memoria acotada a una parte) y un contador de bytes que aborta la subida (multipart abortado) al pasar de `GRABACION_TAMANO_MAXIMO_MB` o del `Content-Length` declarado. El consumidor de `GRABACION_LISTA` trabaja de a uno (`batchSize` 1 y una sola instancia del consumidor en el worker) y corta el flujo si no llegan datos en 120 s. **VIVO-1D04 suma:** una redirección a otro host (se corta sin seguirla), una redirección al mismo host (se sigue), un tercer salto, y una respuesta sin `Content-Length` (el contador corta en el máximo; la memoria no crece con el tamaño: el doble del cliente de subida registra partes de 16 MiB).
- **§D-4, `GRABACION_LISTA` (N-08 y N-11):** un solo orden de bloqueo en todo el encargo: **clase, después grabación**. El worker lee la grabación sin bloqueo para conocer la clase de su sesión, toma la clase `FOR SHARE`, toma la grabación `FOR NO KEY UPDATE` y vuelve a comprobar que siga `pendiente` (no `borrada`) y que su sesión siga en esa clase. El borrado definitivo ya toma la clase `FOR UPDATE` primero. Las referencias se crean para la clase y para **todas** sus vinculadas, también las archivadas (no escriben contenido y al restaurarla las tiene); las copias de recursos (PB-2 a), solo para vinculadas activas. **VIVO-1D13** (nuevo): `GRABACION_LISTA` y `borrarClaseDefinitivamente` a la vez sobre la misma clase, con `formadasDetrasDe` y `timeout` explícito: ninguno se interbloquea y el resultado es uno de los dos órdenes.
- **§D-4, "Entrar (moderador)" (N-09):** si el `updateMany` de `abierta_en` afecta 0 filas (la sesión se canceló mientras se abría el aula), responde `404 SESION_NO_ENCONTRADA` **sin firmar** la entrada. VIVO-1B14 suma ese caso (cancelar con `abrirSala` retenido en el doble).
- **Salas (N-10):** borrar una sala que ya se abrió responde `409 SESION_YA_INICIADA` («Esta sala ya se abrió: no se puede cambiar ni borrar.»), como cancelar una clase en vivo. VIVO-1C05 suma el caso.
- **Puerto (N-13 y N-22):** como en §E1.7, 01a. `createTime` viaja en `join`: un enlace reenviado deja de servir cuando el aula se cierra y se vuelve a crear (mitiga R-05).
- **«Próximas» (N-21)** **(Enmienda 2; E-01: reemplazado por `termina_en >= ahora AND inicio <= ahora + 7 días`, §E2.2)**: la ventana es en UTC: `inicio >= ahora − 300 min` y `inicio + duracion_minutos >= ahora` (las que están en curso) hasta `inicio <= ahora + 7 días`; el frontend agrupa por fecha local.
- **N-23:** el parámetro es `:sesionEnVivoId` en las rutas 3 a 5 y el esquema `sesionEnVivoIdSchema` (`"sesionEnVivoId: debe ser un identificador válido"`); en el texto del plan, donde dice `:sesionId` se lee `:sesionEnVivoId`.
- **N-29:** la frase de recuperación de `SESION_MODIFICADA` («Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.»; en una sala, «Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.») tiene sus caminos: volver a guardar tras la recarga (pide con la versión nueva y el texto desaparece); cerrar y volver a abrir el formulario; salir y volver a la página. Todo texto de una sala dice «esta sala», no «esta clase en vivo». El formulario «Vincular» no usa `NativeSelect` con todas las clases: la enmienda de arranque de 01i elige un control paginado (como el selector de invitados de 01h).

### §E1.9. La comprobación humana nueva (N-16)
**(Enmienda 2; E-06: antes de empezar, los datos previos de §E2.5 (clases 1, 2 y 3, el maestro M y el alumno A), que prepara el humano con la interfaz en su entorno local; el punto 3 usa la clase 2 y el punto 7 vincula la clase 3 a la clase 1. La grabación de la comprobación 2 ya se borró del proveedor con `envivo:comprobar -- borrar`.)**
Se hace en local: API, worker y Vite en `127.0.0.1`, la cuenta de prueba (una sala a la vez). **Primera parte**, máximo 10 minutos, 7 puntos (después de los 7 de FORO-01, DH-17):
1. **Maestro (escritorio):** en una clase, «Clases en vivo» › «Iniciar ahora» abre una pestaña con el aula, con su nombre, como moderador. Habla y comparte pantalla; **deja la sala abierta al menos 7 minutos** mientras sigue con los puntos 2 a 4.
2. **Alumno (otro navegador o ventana privada):** desde «Próximas clases en vivo» de su inicio, «Entrar»: entra con su nombre, como asistente, con el micrófono apagado, y ve la pantalla del maestro.
3. **Alumno, antes:** en otra clase con una clase en vivo programada y no iniciada, «Entrar» dice «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.» y no abre el aula.
4. **Vista de 360 px (herramientas del navegador, en el escritorio):** la página «Clases en vivo» y «Próximas clases en vivo» caben y se leen.
5. **Maestro:** cierra la sala (termina la reunión desde el aula).
6. **Admin (con el teclado):** en «En vivo» › «Salas», crea una sala invitando a la clase del alumno; «Iniciar» la abre; el alumno la ve en «Próximas» y entra; el admin la cierra. Al borrar una sala **no abierta** (crea otra para eso), el foco queda en un lugar visible.
7. **Admin:** en «En vivo» › «Clases vinculadas», vincula una segunda clase a la primera; en su «Recursos» › «Grabaciones» aparecerá lo de la segunda parte.

**Segunda parte**, cuando el proveedor termine de procesar (de minutos a una hora; el sondeo corre cada 10 minutos), unos 3 minutos, no cuenta en los 7 puntos: la grabación del punto 1 aparece en «Recursos» › «Grabaciones» de las dos clases; «Ver grabación» se reproduce y, adelantando después del minuto 6, sigue (la URL se renovó); a 360 px, el bloque y el reproductor caben.

**Pasa a la prueba piloto de DEPLOY (inv. §8):** la entrada desde un teléfono con datos móviles, 30 personas en una sala y la grabación completa en menos de una hora. En `dev` el teléfono no alcanza `127.0.0.1`, y abrir el entorno a la red cambiaría su postura de seguridad. **No verificado por decisión del humano, cubierto por pruebas automáticas:** cupo y sala llena, clase archivada, cursores y frases de recuperación, `VALIDACION` fuera de contrato, borrar una grabación (y la lápida), el borrado definitivo de una clase con grabaciones, recursos compartidos y el contraste.

### §E1.10. Documentos (N-18, N-28, N-30, N-31)
- **`AGENTS.md`, "Comandos"** (01a), después de `npm run reset:admin`: «`npm run envivo:comprobar -- <version|firma|crear|grabaciones|video>`   # comprobaciones con la cuenta de BigBlueButton (llama al proveedor con BBB_URL y BBB_SECRET de backend/.env; `crear` lo corre solo el humano e imprime un enlace de moderador para su navegador; nunca corre en las pruebas)».
- **`README.md`** (01a): la misma línea en su guía, y: «Si ya tenías el entorno levantado, el contenedor `livekit` queda huérfano: retíralo con `docker compose up -d --remove-orphans` desde `infra/` (no borra volúmenes). Ningún agente lo hace por ti.» (N-28).
- **Al cierre** (se suman a "Documentos a actualizar"): ESSENTIALS "Tablas" **quita** `clases_en_vivo` y suma las cinco (N-31); ARCHITECTURE §11, la fila del bucket: `grabaciones/{claseId}/` → `grabaciones/{grabacionId}.mp4` (N-31); ESSENTIALS "Archivos": «Con la copia en flujo del worker no hace falta una credencial propia del almacén» (si PB-1 a; N-31); PRD §6: la frase de "Grabaciones" del estudiante (N-30) y el conteo de vistas nuevas (N-31: alumno, «Clases en vivo»; maestro, «Clases en vivo»; admin, «En vivo» con Salas, Grabaciones y Clases vinculadas); la excepción a la regla 6 lleva los límites de §E1.8.
- **DEPLOY** (fila de `ESTADO.md` §3): la ruta del aviso de grabación lista **y** `verificarAvisoDeGrabacion` (N-32).

### §E1.11. Riesgos que se suman (N-05, N-06, N-08, N-16, N-26)
| Id | Riesgo | Mitigación |
|---|---|---|
| R-16 | Una sesión o sala que se borra antes de que el sondeo registre su grabación deja el video en el proveedor (DH-11 solo borra lo registrado) (N-26) | No se puede borrar una sesión o sala ya abierta (N-10); el borrado de una clase registra lápidas y borra en el proveedor lo registrado; lo demás se borra a mano en el panel (100 MB en el plan gratuito) |
| R-17 | Redirecciones y memoria en la copia (N-05) | Los límites de §E1.8; VIVO-1D04 |
| R-18 | Una grabación borrada vuelve por el sondeo (N-06) | Lápida, §E1.5; VIVO-1D14 |
| R-19 | Interbloqueo entre la copia y el borrado de una clase (N-08) | Un solo orden, §E1.8; VIVO-1D13 |
| R-20 | La comprobación humana no cubre el teléfono con datos (N-16) | Va a la prueba piloto de DEPLOY |

## Para la aprobación del humano (resumen)

**(Enmienda 1: historial; lo vigente es §E1.1 y §E1.2.)**

1. **Nueve subentregas, un commit cada una, y un solo PR a `main` al cerrar 01i** (DH-16):
   - **01a** retiro de LiveKit, configuración `BBB_*`, el puerto `ProveedorDeAula`, el adaptador de BigBlueButton con su doble, y el script de las tres comprobaciones (~24 archivos, más 7 documentos de transición que transcribe el orquestador);
   - **01b** la migración (PARADA con su SQL), las sesiones en vivo de una clase (programar, editar, cancelar, entrar) y el trabajo diferido `CLASE_POR_COMENZAR` (~27);
   - **01c** las salas del administrador con su sexto paso en `middleware/` y la lista "Próximas clases en vivo" (~25);
   - **01d** las grabaciones: copia al almacén, sondeo, lista de la clase, reproducción y la gestión del administrador (~30; espera PB-1 y las comprobaciones);
   - **01e** clases vinculadas, el borrado definitivo con grabaciones y los recursos de aprendizaje compartidos (~27; espera PB-2);
   - **01f** frontend: la página "Clases en vivo" de la clase (~28);
   - **01g** frontend: el bloque "Grabaciones" en Recursos y "Próximas clases en vivo" en los inicios (~27);
   - **01h** frontend: "En vivo" del administrador, salas (~28);
   - **01i** frontend: grabaciones y clases vinculadas del administrador, y el conteo del borrado (~26).
2. **Una migración de Prisma, en 01b, como PARADA:** el programador entrega el SQL y se espera tu confirmación escrita antes de `prisma migrate dev`. Es aditiva (cinco tablas, un tipo enumerado, índices y CHECK), compatible hacia atrás.
3. **`middleware/` en 01c:** un sexto paso nuevo, `requireInvitacion`, para las rutas con `:salaId`, y la guarda de rutas lo exige como exige hoy el de `:claseId`.
4. **`infra/` en 01a:** sale el servicio `livekit`, `infra/livekit/` y el bloque `LIVEKIT_*` de `infra/.env.example`. Nada más de `infra/` cambia.
5. **Excepción a la regla 6 de `AGENTS.md`, solo si eliges PB-1 (a):** el worker copia el video del proveedor a nuestro almacén en flujo (sin pasar por la API ni por disco). La decides tú.
6. **Una dependencia nueva, solo si eliges DH-15 (a):** `fast-xml-parser` en `backend/` (las respuestas de BigBlueButton son XML).
7. **Borrado de archivos** (lo pide `AGENTS.md`): `infra/livekit/livekit.dev.yaml` y `frontend/src/services/liveService.ts`, en 01a.
8. Tus decisiones: PB-1 y PB-2 (bloquean 01d y 01e) y DH-01 a DH-18 (cada una con su opción por omisión).

## Condiciones previas

- **PA-1. Proveedor aprobado para desarrollo: cumplida** (2026-11-17, texto literal arriba). Cubre el script de comprobaciones de 01a y el desarrollo contra la cuenta de prueba. **No cubre producción.**
- **PA-2. `BBB_URL` y `BBB_SECRET` en `backend/.env`: cumplida** (las puso el humano). El script las lee por `config/env.ts` en tiempo de ejecución, como `STORAGE_*`; ningún agente abre el archivo ni imprime su valor.
- **PA-3. Docker y red para la suite del backend:** en 01a a 01e, el orquestador pregunta al humano cada día si Docker está encendido y si la red es de confianza (`AGENTS.md`, "Pruebas"; mitigación de Ryuk). Sin respuesta, el agente se detiene y la pide.
- **PA-4. Trabajo en paralelo:** antes de cada suite, el orquestador confirma que la otra copia (si la hay) no corre una (`AGENTS.md`, "Trabajo en paralelo").
- **PA-5. El navegador de las comprobaciones lo abre el humano, no un agente.** Para que BigBlueButton grabe algo, alguien tiene que entrar a la sala de prueba unos minutos. El script imprime un enlace de entrada de prueba; lo abre el humano en su navegador. Ningún agente abre navegadores (`AGENTS.md`, "Reglas del equipo").
- **PA-6. Lo que nunca se hace en este encargo:** ningún paso contra `prod` ni contra una cuenta del colegio; ninguna prueba llama al proveedor (todas usan el doble del adaptador); ningún secreto, enlace de entrada ni `checksum` en logs, en `docs/` ni en mensajes.

## Preguntas bloqueantes

**(Enmienda 1: historial. Lo vigente es §E1.3 (i); PB-1 (a) gana los límites de N-05.)**

Solo bloquean su subentrega; 01a, 01b y 01c no dependen de ellas.

**PB-1 · Cómo llega una grabación a nuestro almacén (R-01 de DOCS-05; regla 6 de `AGENTS.md`).** Bloquea 01d.
- **Qué se decide.** La regla 6 dice que los archivos no pasan por Node ni por el servidor: solo URLs prefirmadas. Pero copiar una grabación exige que *alguien* la mueva del proveedor a nuestro almacén. Un almacén S3 (R2 o MinIO) solo copia de otro almacén S3 (`CopyObject`), no de una URL web, y BigBlueButton no sube sus grabaciones a un S3 nuestro por su API; algunos proveedores lo ofrecen como servicio de su panel (no sabemos si Aulas en Vivo). Hay que elegir el mecanismo, y si es (a), autorizar una excepción a la regla 6.
- **(a) Recomendada: el worker copia en flujo.** El trabajo `GRABACION_LISTA` (en el worker, nunca en la API ni en una petición) descarga el MP4 del proveedor y lo sube al almacén al mismo tiempo, por partes (multipart de S3), sin guardarlo en disco ni entero en memoria. Límites: solo URLs del mismo host que `BBB_URL` (contra SSRF), tipo `video/mp4`, tamaño máximo `GRABACION_TAMANO_MAXIMO_MB` (4096 por omisión), una copia a la vez, una hora por intento y tres reintentos. **Consecuencias:** la regla 6 gana una excepción escrita ("salvo la copia de grabaciones del proveedor, en el worker y en flujo"), que se anota en `AGENTS.md`, ESSENTIALS "Archivos" y `ARCHITECTURE.md` §11; el tráfico (unos 0.5 GB por hora de clase, de bajada y de subida) pasa por el servidor del worker, lo que DEPLOY dimensiona; funciona con cualquier proveedor que dé el MP4 por URL. Se puede quitar después sin cambiar datos si un proveedor ofrece entrega directa a S3.
- **(b) El proveedor entrega directo a nuestro S3.** Sin excepción a la regla 6. **Consecuencias:** depende de una función del proveedor que no está verificada (hay que preguntarla a Aulas en Vivo); sus credenciales de escritura en nuestro almacén vivirían en el proveedor (una credencial propia de solo escritura en `grabaciones/`, que define este encargo); y no es portable: al cambiar de proveedor o pasar a un servidor propio, hay que volver a (a). Si eliges (b), 01d espera la respuesta del proveedor.
- **(c) No copiar: el reproductor web del proveedor.** Contradice la decisión del 2026-11-11 (copiar y ligar a la clase) y reabre los riesgos de inv. §7 (enlaces compartibles, grabaciones que mueren con la cuenta). Solo es la salida si la comprobación 3 falla (abajo).
- **Lo que no depende de PB-1:** la tabla `grabaciones` y sus listas, el sondeo, la lista de la clase y la gestión del administrador. Solo cambia el paso "copiar el video" del worker.
- **Y la comprobación 3 (§D-1):** si el MP4 no se obtiene por la API, es **PARADA**: decides entre otro proveedor o (c). En ese caso 01d se replanea.

**PB-2 · Recursos de aprendizaje compartidos con una clase vinculada (RF-76; pregunta 21 del PRD).** Bloquea 01e.
- **Qué se decide.** La clase vinculada recibe los recursos de aprendizaje de su clase de origen (decisión del dueño). Hoy un recurso es una publicación de una sola clase, con sus comentarios, sus archivos y su tema. Hay que decidir cómo llega a la otra clase, de quién son los comentarios y si editar o borrar en la de origen alcanza a la vinculada.
- **(a) Recomendada: copia al publicar, sin sincronizar.** Cuando el administrador publica un recurso de aprendizaje en una clase de origen, en la misma transacción se crea una copia en cada vinculada (mismo título, texto y adjuntos; el tema, si la vinculada tiene uno con el mismo nombre, y si no "Sin tema"); los archivos se copian del lado del almacén con la maquinaria de "Duplicar clase" (`copia_de` y `COPIAR_OBJETOS`, D-32), y la copia avisa a los alumnos de la vinculada con `MATERIAL_CREADO` como cualquier recurso. **Consecuencias:** cada clase tiene sus comentarios; borrar o archivar la clase de origen no toca nada de la vinculada (RN-12); **editar o borrar en la de origen no alcanza a la copia**: el administrador, único autor de estos recursos, edita cada una. Al vincular no se copian los recursos que ya existían (la vinculada suele nacer de "Duplicar clase", que ya los copió; DH-12).
- **(b) Una sola publicación visible en las dos clases.** Exige comentarios por clase (hoy un comentario cuelga de la publicación, sin clase), que la descarga de la vinculada sirva archivos de otra clase, y decidir qué pasa al borrar la clase de origen (hoy la cascada se llevaría la publicación). Es el cambio más grande y toca el código de CLASES-03 en muchos lugares.
- **(c) Copias que se mantienen iguales.** Como (a), más la propagación de cada edición (título, texto, adjuntos, tema) y, si se decide, del borrado. Duplica el trabajo de (a) y suma casos de carrera (editar la copia y el original a la vez).
- **(d) Fuera de ENVIVO.** Un encargo propio después; mientras, el administrador publica el recurso en las dos clases. 01e queda solo con vínculos y borrado (~18 archivos).
- **Recomendación: (a).** Cumple "cuando el grupo en vivo se actualiza, el asíncrono también" para lo nuevo, con piezas que ya existen. Si prefieres no tocar el código de los recursos ahora, (d).

## Decisiones para el humano

**(Enmienda 1: historial. Lo vigente es §E1.3, en tres grupos, con las correcciones de N-20, N-27, N-30 y N-32.)**

Cada una trae su opción por omisión (la recomendada, primero). El plan está escrito con ella; si eliges otra, el arquitecto escribe una enmienda corta antes de la subentrega que la usa (columna "Afecta").

| DH | En corto | Recomendada | Afecta |
|---|---|---|---|
| DH-01 | El aula se abre en pestaña nueva | (a) | 01f, 01g, 01h |
| DH-02 | Grabación automática, sin control del maestro | (a) | 01b |
| DH-03 | Alumnos con micrófono apagado al entrar; el maestro da la palabra | (a) | 01b |
| DH-04 | Cupo de 50 por sala y aviso de sala llena | (a) | 01b, 01c |
| DH-05 | Salas del admin: clases completas y personas una por una | (a) | 01c, 01h |
| DH-06 | Programan e inician los maestros de la clase y el admin | (a) | 01b |
| DH-07 | Clase archivada: no abre; el alumno no ve sus grabaciones | (a) | 01b, 01d |
| DH-08 | Las grabaciones, como tercer bloque de "Recursos" | (a) | 01g |
| DH-09 | Reproducir con URL de 5 min que se renueva sola | (a) | 01d, 01g |
| DH-10 | Borrar una clase borra solo las grabaciones que nadie más muestra | (a) | 01e, 01i |
| DH-11 | Tras copiarla, la grabación se borra del proveedor | (a) | 01d |
| DH-12 | Vínculos: un origen, sin cadenas, lo hace el admin, recibe lo ya grabado | (a) | 01e, 01i |
| DH-13 | "Próximas clases en vivo" en los inicios; calendario fuera | (a) | 01c, 01g |
| DH-14 | El aviso de grabación lista (la ruta pública) va a DEPLOY | (a) | 01d |
| DH-15 | `fast-xml-parser` para leer las respuestas de BigBlueButton | (a) | 01a |
| DH-16 | Nueve subentregas y un solo PR al final | (a) | todas |
| DH-17 | La comprobación humana de FORO-01 y la de ENVIVO, juntas pero separadas | (a) | cierre |
| DH-18 | `BBB_*` no obligatorias en production; DEPLOY las exige | (a) | 01a |

**DH-01 · Cómo se abre el aula de BigBlueButton (pregunta 20).**
- **Qué se decide.** Al pulsar «Entrar», la API devuelve el enlace firmado del aula y el navegador lo abre. ¿Dónde?
- **(a) Recomendada: en una pestaña nueva.** La pestaña se abre en el mismo clic (vacía) y recibe el enlace cuando la API responde, así ningún bloqueador de ventanas la detiene; se le quita el acceso a nuestra pestaña (`opener`). Si la API falla, la pestaña se cierra y el error se ve en nuestra página. Si el navegador no deja abrir la pestaña, el aula se abre en la misma. Así trabaja hoy el colegio en Moodle. **Consecuencias:** nuestra pestaña queda abierta para ver recursos durante la clase; al terminar, la persona cierra la pestaña del aula.
- **(b) En la misma pestaña.** Más simple en el celular, pero la persona deja la plataforma; para volver al terminar, la API tendría que conocer la URL pública del frontend (`logoutURL`), una variable más en la API.
- **(c) Embebida en nuestra página (iframe).** Depende de que el proveedor permita mostrarse en un marco y de los permisos de cámara y micrófono del marco; no está verificado y en el celular suele fallar. No se recomienda.

**DH-02 · Quién controla la grabación (RF-41; pregunta 20).**
- **Qué se decide.** RF-41 dice que el maestro inicia y detiene la grabación; el cliente pidió que sea automática.
- **(a) Recomendada: automática y sin control** (`record=true`, `autoStartRecording=true`, `allowStartStopRecording=false`). Toda sesión se graba completa, que es el criterio del piloto. **Consecuencia:** se graba también lo que el maestro quisiera omitir (una pausa); RF-41 se reescribe al cierre.
- **(b) Automática, y el maestro puede pausarla y reanudarla.** Más flexible; el riesgo es olvidar reanudarla y perder parte de la clase.
- **(c) La inicia y la detiene el maestro** (RF-41 tal cual). Contradice lo que pidió el cliente.

**DH-03 · Qué pueden hacer los alumnos en el aula (pregunta 20).**
- **(a) Recomendada: entran con el micrófono apagado y solo los moderadores ven sus cámaras** (`muteOnStart=true`, `webcamsOnlyForModerator=true`); pueden encender el micrófono y el maestro, como moderador, los silencia o bloquea desde el aula. Es lo que el colegio conoce de Moodle y ahorra ancho de banda en grupos de 40.
- **(b) Modo webinar estricto:** micrófono y cámara bloqueados para los alumnos (`lockSettingsDisableMic`, `lockSettingsDisableCam`); el maestro desbloquea a quien quiera desde el aula.
- **(c) Abierto:** todos con micrófono y cámaras a la vista de todos. Más ruido y más consumo en celulares con datos.

**DH-04 · Cupo por sala y qué ve el alumno con la sala llena (RNF-06; pregunta 20).**
- **(a) Recomendada:** `ENVIVO_CUPO_POR_SALA` en el `.env` del backend, 50 por omisión (grupos de 40 o menos, más margen), de 2 a 300. Antes de dar la entrada a un alumno o a un invitado, la API pregunta al proveedor cuántos hay; con el cupo lleno responde `409 SALA_LLENA` y la página dice «La clase en vivo está llena. Avisa a tu maestro.» (en una sala del admin, «La sala está llena. Avisa a administración.»). Los moderadores siempre entran: la sala se crea con `maxParticipants` = cupo + 3. **Consecuencia:** hay una carrera (dos alumnos a la vez con un lugar libre); la cierra el propio BigBlueButton con su `maxParticipants`, con su pantalla.
- **(b) Sin cupo nuestro;** solo el límite del plan del proveedor, con su pantalla de error.
- Lo que no se decide aquí: el plan de pago por el pico de personas a la vez (pregunta 7, del colegio) es de DEPLOY.

**DH-05 · Salas del administrador: para qué son y quién entra (RF-75; pregunta 19).**
- **Qué se decide.** El admin crea salas sin depender de un maestro. RN-12 dice que la plataforma da a cada persona su entrada con su nombre y que nadie escribe su nombre.
- **(a) Recomendada: usuarios de la plataforma, elegidos por clase completa y por persona.** Al crear la sala, el admin elige clases (entran sus alumnos inscritos y sus maestros, mientras la clase esté activa) y personas una por una (alumnos o maestros con cuenta activa), al menos un invitado. El admin entra como moderador; los invitados, como asistentes. Sirve para juntas de maestros, conferencias para varios grupos y asesorías. Las grabaciones de una sala solo las ve el admin, en "Grabaciones" (no hay clase donde mostrarlas). **Consecuencia:** un sexto paso nuevo en `middleware/` (`requireInvitacion`).
- **(b) Solo clases completas.** (c) **Solo personas una por una.** Cualquiera de las dos es un subconjunto de (a), con el mismo middleware.
- **(d) Además, personas externas con un enlace.** Contradice RN-12 (el externo escribiría su nombre) y exige una ruta pública que emite entradas sin sesión. No se recomienda; si el colegio lo necesita (por ejemplo, padres de familia), es un encargo propio.

**DH-06 · Quién programa, inicia y entra a una clase en vivo de una clase (RF-40, RF-22).**
- **(a) Recomendada.** Programan, editan y cancelan los maestros de la clase y el admin (todos sobre todas las sesiones de la clase; no hay autoría por sesión: es la agenda de la clase). Abren el aula («Iniciar») solo los moderadores: los maestros de la clase y el admin, que entra a cualquier clase como moderador con el nombre «Administración». Los alumnos inscritos entran como asistentes, solo si un moderador ya la abrió; si no, `409 CLASE_EN_VIVO_NO_INICIADA`, «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.». «Iniciar ahora» crea una sesión con la hora actual y abre el aula en el mismo clic (RF-40, "o iniciarla en el momento"). Una sesión que ya se abrió no se edita ni se cancela (`409 SESION_YA_INICIADA`): es historia y puede tener grabación.
- **(b) Como (a), pero el admin no entra a las clases en vivo de las clases** (solo a sus salas).
- **(c) Como (a), con autoría:** cada autor edita y cancela lo suyo (la regla de las tareas). Más reglas y textos para una agenda compartida.

**DH-07 · Clases en vivo y grabaciones en una clase archivada (RN-10, RN-12).**
- **(a) Recomendada, la regla de ADMIN-01.** En una archivada no se programa, no se edita, no se cancela y no se entra (`409 CLASE_ARCHIVADA` para todos). Los maestros de la clase y el admin leen sus sesiones y sus grabaciones (y las reproducen); el alumno no (`409`), como hoy con todo lo que no es "Mis calificaciones". Una clase vinculada conserva todo lo que recibió, aunque la de origen se archive. Archivar no cancela los `CLASE_POR_COMENZAR` (como los recordatorios de ADMIN-01): su consumidor, de NOTIFICACIONES, termina sin avisar.
- **(b) Como (a), pero el alumno de una archivada sigue viendo sus grabaciones** (en "Clases anteriores"). Suma una vista y una política nueva de clase archivada para dos rutas.

**DH-08 · Dónde se ven las grabaciones (RF-23, RF-63, PRD §6).**
- **(a) Recomendada: un tercer bloque, "Grabaciones", al final de "Recursos"**, en los tres roles, de la más reciente a la más antigua, con título, fecha, duración, «Ver grabación» y «Descargar». RF-63 lo anticipa, y la clase asíncrona usa "videos y materiales" juntos. La página "Clases en vivo" de la clase dice dónde están y enlaza a "Recursos".
- **(b) En la página "Clases en vivo" de la clase.** Toca menos el código de "Recursos", pero la clase asíncrona tendría una página "Clases en vivo" que solo muestra grabaciones.

**DH-09 · Reproducir una grabación con la regla de 5 minutos (ESSENTIALS "Archivos").**
- **Qué se decide.** Toda URL prefirmada vale 5 minutos. Un video largo se pide por partes mientras se ve; al adelantar después del minuto 5, la URL ya venció.
- **(a) Recomendada: 5 minutos y renovación automática.** El reproductor pide otra URL cuando el video falla por vencimiento y sigue en el segundo donde iba. No cambia la regla. **Consecuencia:** más lógica en el reproductor, con sus pruebas.
- **(b) URL más larga solo para grabaciones** (la duración del video más 30 minutos, máximo 4 horas). Es un desacuerdo con ESSENTIALS que tendrías que aprobar: un enlace reenviado sirve más tiempo.
- **(c) Solo descargar, sin reproducir en la página.** Una descarga empieza dentro de los 5 minutos y termina aunque la URL venza. En el celular, descargar 0.5 GB por hora de clase es pesado.

**DH-10 · Las grabaciones al borrar definitivamente una clase (R-03 de DOCS-05; RN-12).**
- **(a) Recomendada.** Se borran (fila y video) las grabaciones que esa clase muestra y ninguna otra; las que también muestra otra clase (una vinculada) se conservan. El diálogo de borrar dice las dos cifras: «Grabaciones que se borran: n» y «Grabaciones que se conservan porque otra clase las muestra: m». Es lo que dice inv. §4.7.
- **(b) Nunca se borran con la clase.** Quedan "sin clase" en "Grabaciones" del admin hasta que él las borre. Más prudente ("nada se borra automáticamente"), pero acumula videos que nadie ve.
- En los dos casos `LIMPIEZA_DIARIA` nunca toca grabaciones: no viven en `archivos`, que es lo único que recorre (R-03 resuelto por construcción).

**DH-11 · La copia que queda en el proveedor.**
- **(a) Recomendada: se borra del proveedor después de copiarla y comprobar su tamaño en nuestro almacén**, con un trabajo propio y tres reintentos. El plan gratuito tiene 100 MB y el de pago, 100 a 500 GB; nuestra copia es la fuente. "Nada se borra automáticamente" se refiere a la nuestra.
- **(b) Se conserva en el proveedor.** Se llena su espacio y hay que borrarla a mano en su panel.

**DH-12 · Clases vinculadas: cómo se crean y qué reciben (RF-76; pregunta 21, salvo lo de PB-2).**
- **(a) Recomendada.** Lo crea y lo quita solo el admin, cuando quiera, en "En vivo" › "Clases vinculadas" (eligiendo la clase que recibe y su clase de origen). Una vinculada tiene **un solo** origen; un origen puede tener varias vinculadas; **sin cadenas** (una de origen no puede ser vinculada ni al revés). Las dos deben estar activas al vincular. Al vincular, la vinculada recibe **también las grabaciones que ya existían** del origen (son referencias, no cuestan espacio); los recursos, según PB-2. Quitar el vínculo **conserva** lo recibido.
- **(b) Como (a), pero solo lo nuevo** desde el vínculo.
- **(c) El vínculo solo se elige al crear o duplicar la clase.** Menos flexible y cambia formularios de ADMIN-01.

**DH-13 · Cómo se entera el alumno de una clase en vivo sin NOTIFICACIONES (RF-10, RF-20, RF-42; PRD §4.5).**
- **Qué se decide.** La plataforma sale sin avisos. El PRD pide que el inicio del alumno muestre "las clases en vivo del día". El calendario (RF-20 y RF-42, con FullCalendar) no existe todavía.
- **(a) Recomendada:** un bloque «Próximas clases en vivo» en el inicio del alumno y del maestro: las de hoy y los próximos 7 días (hasta 20), de sus clases activas y de las salas a las que lo invitaron, con «Entrar». El calendario queda fuera, para un encargo propio (hito 3), con su dependencia.
- **(b) Solo la página de cada clase.** El alumno tiene que revisar clase por clase.
- **(c) También el calendario en ENVIVO.** Suma un módulo entero (y FullCalendar, una dependencia) al encargo.

**DH-14 · La ruta del aviso de grabación lista (`meta_bbb-recording-ready-url`).**
- **Qué se decide.** Es una ruta pública que recibe un formulario (`signed_parameters`, un JWT HS256). Fastify no lee formularios: hay que agregar un lector, y la guarda de rutas y una prueba de higiene prohíben agregarlo en `backend/src` después de la cadena. En `dev` no hay URL pública, así que no se puede probar de punta a punta.
- **(a) Recomendada: la ruta va a DEPLOY.** ENVIVO deja hecha y probada la verificación de la firma en el adaptador (`verificarAvisoDeGrabacion`) y el registro de una grabación que comparten el sondeo y el aviso. DEPLOY agrega la ruta, su lector y su URL. El sondeo sigue como respaldo en producción.
- **(b) ENVIVO la construye** con `@fastify/formbody` (dependencia nueva, que lee formularios en todas las rutas) o con un lector propio antes de la cadena (cambia `higiene-de-pruebas` y la lista de rutas públicas). No se puede verificar en `dev`.

**DH-15 · Leer el XML de BigBlueButton (dependencia).**
- **(a) Recomendada: `fast-xml-parser`** (MIT, sin dependencias, muy usado), solo en `backend/src/adapters/live/` y en la lista de la regla 1 y de ESLint. Las URL de las grabaciones traen entidades (`&amp;`) y el XML cambia entre versiones: un lector propio es una fuente de errores.
- **(b) Un lector propio, acotado** a las cinco respuestas que usamos, con pruebas sobre muestras. Sin dependencia; más código nuestro y más riesgo.

**DH-16 · Partición y entrada a `main`.**
- **(a) Recomendada:** las nueve subentregas de "Subentregas" (cada una de unos 30 archivos o menos, con su conteo), un commit por subentrega, y **un solo PR a `main` al cerrar 01i**. `main` nunca tiene medio ENVIVO, y DEPLOY empieza con todo.
- **(b) Dos PR:** uno al cerrar 01e (backend completo, sin pantallas) y otro al cerrar 01i. Adelanta el backend a `main` sin nada que lo use.

**DH-17 · La comprobación humana de FORO-01 y la de ENVIVO (decisión del humano del 2026-11-17: la de FORO-01 se hace al cierre de ENVIVO).**
- **(a) Recomendada: en la misma sesión, como dos listas separadas:** primero los 7 puntos de FORO-01 tal cual (`revision.md` de FORO-01, "Revisión final", punto 11; unos 10 minutos) y después los 7 de ENVIVO ("Comprobación humana", abajo; unos 10 minutos). La regla de 7 puntos y 10 minutos vale por encargo; juntas son unos 20 minutos, con un descanso si quieres.
- **(b) Una sola lista de 7 puntos para los dos encargos.** Cumple la regla al pie de la letra, pero deja fuera puntos que el manager de FORO-01 juzgó necesarios.
- **(c) La de FORO-01 antes, por su cuenta.** Adelanta el cierre de FORO-01; ENVIVO hace la suya al final.

**DH-18 · `BBB_URL` y `BBB_SECRET` en production.**
- **(a) Recomendada: opcionales en todos los entornos, juntas o ninguna.** Sin ellas, la API arranca y las rutas de clases en vivo responden `503 ENVIVO_NO_DISPONIBLE`. DEPLOY las exige en su lista de verificación (la grabación de punta a punta las necesita). No cambia ninguna prueba de ataque de la configuración.
- **(b) Obligatorias en production, como `STORAGE_*`.** Más estricto, pero la prueba de ataque `config/env.ataque.test.ts` ("acepta 32") deja de pasar sin un C-n, y un despliegue sin cuenta del colegio no arrancaría.

## Suposiciones

- **S-01.** Una sesión dura de 15 a 300 minutos (60 por omisión) y se programa hasta 366 días adelante; programar en el pasado responde `400 VALIDACION` («La fecha y hora deben ser futuras.»). La duración es solo un dato de la agenda: no cierra el aula (no se manda `duration` a BigBlueButton).
- **S-02.** Una sesión puede abrirse varias veces (el maestro sale y vuelve); BigBlueButton guarda una grabación por cada apertura. Por eso una sesión tiene de cero a varias grabaciones.
- **S-03.** El título de una sesión: de 1 a 120 caracteres visibles (`contarCaracteresVisibles`, como el título de un material). El de una grabación es una copia del de la sesión al registrarla, con la fecha; no se edita.
- **S-04.** El nombre que ve el aula es el nombre de la cuenta (`usuarios.nombre`); el del admin, «Administración» (como su firma). El `userID` que recibe BigBlueButton es nuestro id de usuario.
- **S-05.** El `meetingID` es nuestro, aleatorio (128 bits, base64url) y único por sesión; no se deriva del id de la fila ni de la clase.
- **S-06.** Duplicar una clase no copia sus sesiones, sus grabaciones ni su vínculo (RF-71 no los nombra).
- **S-07.** Dar de baja una cuenta no toca sus sesiones ni sus invitaciones; una cuenta inactiva no inicia sesión, así que no entra.
- **S-08.** El sondeo corre cada 10 minutos y revisa las sesiones abiertas en los últimos 30 días (`ENVIVO_DIAS_DE_SONDEO`, constante de `core/`). Una grabación que el proveedor publique después de ese plazo no se registra sola (R-08).
- **S-09.** La versión de BigBlueButton del proveedor es 2.6 o posterior (`role` en `join`, paginación en `getRecordings`). La comprobación 1 lo confirma; si no, PARADA (§D-1).
- **S-10.** La entrada (`join`) se firma en local, sin red; solo abrir el aula (`create`) y preguntar su estado (`getMeetingInfo`) llaman al proveedor dentro de una petición, con 5 segundos de tiempo máximo. No es "trabajo pesado" (regla 5): es la acción misma que pide la persona, como firmar una URL del almacén.

## Alcance

**Entra (RF y RN que cubre):**
- Retiro de lo que queda de LiveKit en el repositorio (DH-03 a de DOCS-05; fila de `ESTADO.md` §3) y `BBB_URL`/`BBB_SECRET` en `config/env.ts` y `backend/.env.example` (fila de §3).
- Las tres comprobaciones con la cuenta de prueba (inv. §8), como primer paso, con su script.
- Programar, editar y cancelar una clase en vivo de una clase, e iniciarla en el momento (RF-40); entrar al aula de BigBlueButton con la entrada que firma la API (RF-22, RF-41; RN-12); grabación automática (RF-41, DH-02); cupo y sala llena (RNF-06, DH-04).
- Salas del administrador (RF-75, DH-05) y su entrada.
- «Próximas clases en vivo» en los inicios (DH-13; RF-10 en lo de "clases en vivo del día", RF-20 y RF-42 en parte).
- Grabaciones: copia a nuestro almacén (RF-77, PB-1), sondeo, lista de la clase en "Recursos" (RF-23, RF-63, DH-08), reproducción y descarga (DH-09), y "Grabaciones" del admin: uso total, filtro por antigüedad (más de un año), borrar y reintentar una copia fallida (RF-77).
- Clases vinculadas (RF-76, DH-12) con sus grabaciones por referencia, y los recursos de aprendizaje compartidos (PB-2).
- El borrado definitivo de una clase con grabaciones y su conteo (RN-10, RN-12, DH-10; R-03 de DOCS-05).
- El trabajo diferido `CLASE_POR_COMENZAR` (regla 8; ESSENTIALS "Trabajos diferidos"): se encola al programar y se cancela y recrea al editar o cancelar, sin consumidor.
- RN-03: el alumno restringido no obtiene entrada ni grabaciones (lo hace `withAccess`; pruebas por ruta).

**No entra (con destino):**
- El aviso «clase por comenzar» y su consumidor, el correo de ese aviso y los avisos de grabación lista → **NOTIFICACIONES** (después de DEPLOY).
- La ruta pública del aviso de grabación lista, su URL y la verificación de punta a punta; la cuenta del colegio, su URL y su secreto en el servidor; el plan de pago (pregunta 7 del PRD); el tamaño del volumen para grabaciones que solo crecen; el aviso al admin cerca del límite del almacén → **DEPLOY** (DH-14; filas de `ESTADO.md` §3).
- El calendario (RF-20 y RF-42 completos, con FullCalendar) → **encargo propio** (hito 3; DH-13).
- Personas externas en las salas del admin → **encargo propio, si el colegio lo pide** (DH-05 d).
- Propagar la edición o el borrado de un recurso compartido (PB-2 a) → **encargo propio, si el colegio lo pide**.
- `LIMPIEZA_DIARIA` (construirla) → sigue en su destino de hoy; este plan solo le deja la regla: no toca `grabaciones/` (DH-10).
- Cambiar la vigencia de 5 minutos de las URL (DH-09 b) → solo si el humano la elige.

## Diseño

### §D-0. Piezas y flujo
- **Antesala nuestra, aula de BigBlueButton** (ESSENTIALS "Clases en vivo"). Nuestra interfaz programa, lista, entra y muestra grabaciones; video, pantalla, chat y pizarra son del aula.
- **Puerto en `core/`, `ProveedorDeAula`** (§"Cambios por capa"), que implementa `adapters/live` para BigBlueButton y un doble en memoria para las pruebas. `core/` no conoce BigBlueButton; Zoom sería otra implementación del mismo puerto.
- **Entrar** (`POST …/entrada`): cadena completa → el handler lee la sesión (y si el perfil modera) → si modera: `abrirSala` (el `create` idempotente) y marca `abierta_en`; si no: `estadoDeLaSala` (no abierta ⇒ `409 CLASE_EN_VIVO_NO_INICIADA`; llena ⇒ `409 SALA_LLENA`) → `enlaceDeEntrada` (firma local) → `200 { url }` con `Cache-Control: no-store`. Nada se encola.
- **Programar** (`POST …/sesiones-en-vivo`): valida en `core/`, inserta la sesión y encola `CLASE_POR_COMENZAR` diferido (`inicio − 15 min`, o al instante si ya pasó ese momento) **en la misma transacción**, guardando `trabajo_id`. Editar el inicio cancela y recrea el trabajo con un id nuevo; cancelar la sesión lo cancela (regla 8).
- **Grabaciones**: el sondeo (cron del worker, cada 10 minutos) pide al proveedor las grabaciones publicadas de las sesiones abiertas en los últimos 30 días, registra las nuevas (`pendiente`) y encola `GRABACION_LISTA` en la misma transacción. El worker copia el video (PB-1), lo marca `lista` y crea sus referencias para la clase de la sesión y sus vinculadas en una transacción; después encola el borrado en el proveedor (DH-11). En DEPLOY, el aviso del proveedor llega por la ruta pública y usa la misma función de registro (DH-14).
- **Ver una grabación**: la lista de la clase lee las referencias (`grabaciones_de_clase`); la URL de reproducción o descarga se firma por petición, 5 minutos (DH-09).

### §D-1. Paso cero: las tres comprobaciones con la cuenta de prueba (inv. §8)
**(Enmienda 1; N-02 y N-03: la comprobación 1 va antes de 01b; `crear` lo corre solo el humano, con enlace de moderador; ningún otro subcomando imprime URL. Ver §E1.8.)**
Se hacen **después del commit de 01a** y antes de arrancar 01d. 01b y 01c no dependen de su resultado y avanzan mientras tanto. Las corre el script `npm run envivo:comprobar` de 01a (`backend/src/scripts/comprobar-bbb.ts`), que usa el mismo adaptador que la API. Condiciones: PA-1, PA-2 y PA-5. El script nunca imprime `BBB_SECRET`, ni un `checksum`, ni la URL completa de una llamada firmada; solo imprime **un** enlace de entrada de prueba (subcomando `crear`), que es para el navegador del humano.

| # | Qué se comprueba | Subcomando | Quién | Pasa si | Si no pasa |
|---|---|---|---|---|---|
| 1 **(Enmienda 5: después de la comprobación 1, la corrección ENVIVO-01c2 y el orden de §E5.5)** | Versión de BigBlueButton y algoritmo del `checksum` | `version` (la raíz de la API, sin firma) y `firma` (`getMeetings` firmado con `BBB_CHECKSUM`) | El programador | `bbbVersion` ≥ 2.6 y `getMeetings` responde `SUCCESS` con `sha256` | Versión menor: **PARADA** (el plan usa `role` y la paginación de 2.6). Solo `sha1`: el humano decide si se acepta `BBB_CHECKSUM=sha1` en dev (se pide al proveedor `sha256` para producción) |
| 2 | Que `getRecordings` liste la grabación (el aviso se confirma en DEPLOY) | `crear` (crea `campus-prueba-<aleatorio>` con grabación automática e imprime el enlace) → el humano entra 2 o 3 minutos con micrófono y pantalla y cierra la sala → `grabaciones <meetingID>` después de que el proveedor procese (de minutos a una hora) | El humano entra; el programador corre los demás | La grabación aparece con `state=published`, su `recordID`, `startTime`, `endTime` y sus formatos | No aparece en 24 h: **PARADA** (se pregunta al proveedor) |
| 3 | Que el MP4 se obtenga por la API | `video <recordID>`: busca el formato de video en `getRecordings` (tipo `video` u otro que el proveedor declare) y hace un `GET` con `Range: bytes=0-1023`, sin cookies | El programador | Responde `206` o `200`, `Content-Type` de video MP4 y una URL del mismo host que `BBB_URL` | **PARADA, decisión del humano** (otro proveedor, o PB-1 (c)). Si el MP4 está en otro host del proveedor, el plan agrega la lista de hosts admitidos (Enmienda corta) |

El resultado se escribe en `docs/trabajo/ENVIVO-01-clases-en-vivo/comprobaciones.md` (lo escribe el programador; sin secretos, sin URL firmadas, sin el host de la cuenta: solo "mismo host que `BBB_URL`: sí/no"): la versión, el algoritmo, los formatos que lista `getRecordings`, la forma de la URL del MP4 (sin dominio ni consulta) y el tiempo de procesamiento. **Con eso, el arquitecto escribe la Enmienda de arranque de 01d** (la función `abrirVideo` del adaptador, con la forma exacta de la URL, y lo que decidas en PB-1). Además, el orquestador pregunta al proveedor, por medio del humano, si ofrece entregar grabaciones a un S3 propio (PB-1 b), dónde están sus servidores y sus términos (pregunta 22): eso no bloquea 01d si eliges PB-1 (a).

### §D-2. Datos: la migración de 01b (PARADA con su SQL)
**(Enmienda 1; N-06, N-19 y N-24: el tipo `estado_grabacion` suma `'borrada'` (lápida), entra el índice `grabaciones_listas_uso_idx` y quedan fijados los modelos de Prisma. Ver §E1.5; manda sobre el SQL de abajo.)** **(Enmienda 2; E-01: el SQL completo y final de la migración, con `termina_en`, está solo en §E2.1; el de abajo es historial.)**
Una sola migración, `<fecha>_envivo_01_clases_en_vivo`, aditiva. Prisma no expresa los `CHECK` ni los índices parciales: van a mano en el SQL, como en ADMIN-01 y FORO-01, con su comentario en `schema.prisma`. SQL previsto (el programador lo genera con `prisma migrate dev --create-only`, le suma lo escrito a mano y lo entrega antes de aplicarlo):

```sql
-- Sesiones en vivo: de una clase (clase_id) o salas del admin (clase_id NULL).
CREATE TABLE "sesiones_en_vivo" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "clase_id" UUID,
  "creado_por" UUID NOT NULL,
  "titulo" TEXT NOT NULL,
  "inicio" TIMESTAMPTZ(3) NOT NULL,
  "duracion_minutos" INTEGER NOT NULL,
  "meeting_id" TEXT NOT NULL,
  "abierta_en" TIMESTAMPTZ(3),
  "trabajo_id" TEXT,
  "version" INTEGER NOT NULL DEFAULT 0,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sesiones_en_vivo_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "sesiones_en_vivo_meeting_id_key" ON "sesiones_en_vivo"("meeting_id");
CREATE INDEX "sesiones_en_vivo_clase_id_inicio_id_idx" ON "sesiones_en_vivo"("clase_id", "inicio" DESC, "id" DESC);
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_creado_por_fkey"
  FOREIGN KEY ("creado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_duracion"
  CHECK ("duracion_minutos" BETWEEN 15 AND 300);
CREATE INDEX "sesiones_en_vivo_salas_idx" ON "sesiones_en_vivo"("inicio" DESC, "id" DESC)
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_abiertas_idx" ON "sesiones_en_vivo"("abierta_en")
  WHERE "abierta_en" IS NOT NULL;

-- Invitados de una sala del admin: una clase completa o una persona.
CREATE TABLE "invitaciones_de_sala" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "sesion_id" UUID NOT NULL,
  "clase_id" UUID,
  "usuario_id" UUID,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "invitaciones_de_sala_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "invitaciones_de_sala_sesion_id_idx" ON "invitaciones_de_sala"("sesion_id");
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_un_destino"
  CHECK (num_nonnulls("clase_id", "usuario_id") = 1);
CREATE UNIQUE INDEX "invitaciones_de_sala_clase_unica" ON "invitaciones_de_sala"("sesion_id", "clase_id")
  WHERE "clase_id" IS NOT NULL;
CREATE UNIQUE INDEX "invitaciones_de_sala_usuario_unico" ON "invitaciones_de_sala"("sesion_id", "usuario_id")
  WHERE "usuario_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_clase_idx" ON "invitaciones_de_sala"("clase_id") WHERE "clase_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_usuario_idx" ON "invitaciones_de_sala"("usuario_id") WHERE "usuario_id" IS NOT NULL;

-- Grabaciones: el archivo (uno por recordID del proveedor).
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida');
CREATE TABLE "grabaciones" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "record_id" TEXT NOT NULL,
  "sesion_id" UUID,
  "titulo" TEXT NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "duracion_segundos" INTEGER,
  "tamano" BIGINT,
  "clave_objeto" TEXT NOT NULL,
  "estado" "estado_grabacion" NOT NULL DEFAULT 'pendiente',
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "grabaciones_record_id_key" ON "grabaciones"("record_id");
CREATE UNIQUE INDEX "grabaciones_clave_objeto_key" ON "grabaciones"("clave_objeto");
CREATE INDEX "grabaciones_grabada_en_id_idx" ON "grabaciones"("grabada_en" DESC, "id" DESC);
CREATE INDEX "grabaciones_sesion_id_idx" ON "grabaciones"("sesion_id");
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_sesion_id_fkey"
  FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_lista_con_tamano"
  CHECK ("estado" <> 'lista' OR "tamano" IS NOT NULL);

-- Qué clases muestran cada grabación (por referencia). grabada_en se repite para ordenar con índice
-- (no cambia nunca).
CREATE TABLE "grabaciones_de_clase" (
  "clase_id" UUID NOT NULL,
  "grabacion_id" UUID NOT NULL,
  "grabada_en" TIMESTAMPTZ(3) NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "grabaciones_de_clase_pkey" PRIMARY KEY ("clase_id", "grabacion_id")
);
CREATE INDEX "grabaciones_de_clase_clase_id_grabada_en_idx" ON "grabaciones_de_clase"("clase_id", "grabada_en" DESC, "grabacion_id" DESC);
CREATE INDEX "grabaciones_de_clase_grabacion_id_idx" ON "grabaciones_de_clase"("grabacion_id");
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_grabacion_id_fkey"
  FOREIGN KEY ("grabacion_id") REFERENCES "grabaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Clases vinculadas: clase_id recibe de origen_id. Un solo origen por clase (PK).
CREATE TABLE "clases_vinculadas" (
  "clase_id" UUID NOT NULL,
  "origen_id" UUID NOT NULL,
  "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "clases_vinculadas_pkey" PRIMARY KEY ("clase_id")
);
CREATE INDEX "clases_vinculadas_origen_id_idx" ON "clases_vinculadas"("origen_id");
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_clase_id_fkey"
  FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_origen_id_fkey"
  FOREIGN KEY ("origen_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- A mano:
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_distintas" CHECK ("clase_id" <> "origen_id");
```
- **Compatible hacia atrás:** solo tablas, un tipo y restricciones nuevas; ninguna columna existente cambia. La tabla `clases_en_vivo` del diseño viejo **no existe** en `schema.prisma` (comprobado): no hay nada que borrar ni migrar.
- `grabaciones.clave_objeto` es `grabaciones/{grabacionId}.mp4`, fija desde que se registra (sin clase: una grabación se muestra en varias clases y una sala no tiene clase; ARCHITECTURE §11 punto 10).
- `tamano` es `BIGINT` (un video pasa de 2 GB); en la API viaja como número entero de bytes (cabe en `Number`).
- "Sin cadenas" y "una sala no tiene `clase_id`" no caben en un `CHECK`: los valida `core/` dentro de la transacción, con la fila de la clase bloqueada (§D-4).
- Lo que **no** lleva: `archivos` no cambia (las grabaciones no son archivos de publicación); `publicaciones` no cambia con PB-2 (a) (las copias son publicaciones normales).

### §D-3. Rutas (todas bajo `/api`, con `protegido()`; ninguna pública)
| # | Método y ruta | Roles | Sexto paso | Clase archivada | Sub. |
|---|---|---|---|---|---|
| 1 | `GET /clases/:claseId/sesiones-en-vivo?momento=proximas\|pasadas&cursor=&cursorInicio=&limite=` | estudiante, maestro, admin | inscripción | `lectura` | 01b |
| 2 | `POST /clases/:claseId/sesiones-en-vivo` | maestro, admin | propiedad | cerrada | 01b |
| 3 | `PUT /clases/:claseId/sesiones-en-vivo/:sesionId` | maestro, admin | propiedad | cerrada | 01b |
| 4 | `DELETE /clases/:claseId/sesiones-en-vivo/:sesionId` | maestro, admin | propiedad | cerrada | 01b |
| 5 | `POST /clases/:claseId/sesiones-en-vivo/:sesionId/entrada` | estudiante, maestro, admin | inscripción | cerrada | 01b |
| 6 | `GET /admin/salas?momento=&cursor=&cursorInicio=&limite=` | admin | — | — | 01c |
| 7 | `POST /admin/salas` | admin | — | — | 01c |
| 8 | `GET /admin/salas/:salaId` (con sus invitados) | admin | invitación | — | 01c |
| 9 | `PUT /admin/salas/:salaId` | admin | invitación | — | 01c |
| 10 | `DELETE /admin/salas/:salaId` | admin | invitación | — | 01c |
| 11 | `POST /envivo/salas/:salaId/entrada` | estudiante, maestro, admin | invitación | — | 01c |
| 12 | `GET /envivo/proximas` | estudiante, maestro | — | — | 01c |
| 13 | `GET /clases/:claseId/grabaciones?cursor=&limite=` | estudiante, maestro, admin | inscripción | `lectura` | 01d |
| 14 | `POST /clases/:claseId/grabaciones/:grabacionId/url` (`{ disposicion: "inline" \| "attachment" }`) | estudiante, maestro, admin | inscripción | `lectura` | 01d |
| 15 | `GET /admin/grabaciones?antiguedad=todas\|mas-de-un-ano&cursor=&limite=` | admin | — | — | 01d |
| 16 | `GET /admin/grabaciones/uso` | admin | — | — | 01d |
| 17 | `DELETE /admin/grabaciones/:grabacionId?confirmar=borrar` | admin | — | — | 01d |
| 18 | `POST /admin/grabaciones/:grabacionId/reintentar` | admin | — | — | 01d |
| 19 | `GET /admin/vinculos?cursor=&limite=` | admin | — | — | 01e |
| 20 | `PUT /admin/clases/:claseId/vinculo` (`{ origenId }`) | admin | propiedad | cerrada | 01e |
| 21 | `DELETE /admin/clases/:claseId/vinculo` | admin | propiedad | `gestion` | 01e |
- `GET /admin/clases/:claseId/conteo-de-borrado` (de ADMIN-01) suma `grabacionesQueSeBorran` y `grabacionesQueSeConservan` (01e, DH-10).
- Las rutas con `:salaId` llevan el sexto paso `requireInvitacion` (01c): el admin pasa en toda sala que exista **solo si la ruta lo nombra en `roles`**; los demás, si están invitados directamente o por una clase **activa** donde estén inscritos o sean maestros. Sala inexistente, sesión de clase en lugar de sala o no invitado: el mismo `403 SIN_ACCESO_A_LA_SALA` («No tienes acceso a esta sala.»).
- Las rutas con `:sesionId` y `:grabacionId` bajo una clase buscan la fila **dentro de esa clase** (`404 SESION_NO_ENCONTRADA`, «Esa clase en vivo ya no existe.»; `404 GRABACION_NO_ENCONTRADA`, «Esa grabación ya no existe.»), como hoy las tareas.
- La ruta 21 queda abierta en una archivada (`gestion`, solo admin): quitar un vínculo no escribe en la clase y el admin debe poder hacerlo antes de borrarla.
- `GET /admin/vinculos` (19) lista los vínculos (la vinculada y su origen, con nombres), de 1 a 100.
- Códigos nuevos (mensajes literales): `ENVIVO_NO_DISPONIBLE` 503 «Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.» (sin configuración, proveedor caído, tiempo agotado o sin salas); `CLASE_EN_VIVO_NO_INICIADA` 409 (clase: «Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.»; sala: «La administración todavía no inicia esta sala. Inténtalo en unos minutos.»); `SALA_LLENA` 409 (textos de DH-04); `SESION_YA_INICIADA` 409 «Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar.»; `SESION_MODIFICADA` 409 «Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.»; `SESION_NO_ENCONTRADA` 404; `SIN_ACCESO_A_LA_SALA` 403; `GRABACION_NO_ENCONTRADA` 404; `GRABACION_NO_FALLIDA` 409 «Esta grabación no tiene una copia fallida.»; `VINCULO_EN_CADENA` 409 («Esa clase ya recibe de otra clase: no puede ser clase de origen.» o «Esta clase ya es clase de origen de otra: no puede recibir.»); `CLASE_DE_ORIGEN_NO_ENCONTRADA` 404 «No encontramos esa clase de origen.»; `CLASE_DE_ORIGEN_ARCHIVADA` 409 «La clase de origen está archivada.»; `CONFIRMACION_REQUERIDA` 409 (de ADMIN-01, reutilizado).

### §D-4. Flujos con transacción y bloqueos
**(Enmienda 1; N-06, N-08, N-09, N-11 y N-21: lápida al borrar una grabación; un solo orden de bloqueo, clase y después grabación (`FOR NO KEY UPDATE`); `404` sin firmar si la sesión se canceló al abrirla; referencias también para vinculadas archivadas; ventana UTC de «Próximas»; `sesiones-en-vivo.ts`, `salas.ts` y `vinculos.ts` sin SQL etiquetado. Ver §E1.5, §E1.7 y §E1.8.)**
- **Programar o editar una sesión de clase:** `enTransaccion` → `bloquearClase` (FOR NO KEY UPDATE, el de `bloqueo-clase.ts`) → `core/envivo/sesiones.ts` valida (título, inicio futuro, duración; en editar, la `version` y que no esté abierta) → `INSERT`/`UPDATE` → si cambia el inicio: `cancelar(COLA_CLASE_POR_COMENZAR, trabajoViejo)` y `encolar(…, { id: nuevo, inicio, sql })` → guarda `trabajo_id`. Cancelar: lo mismo con `DELETE` y `cancelar`. Ningún `FOR KEY SHARE` (solo vive en `entregas.ts` y `referencias.ts`, y lo vigilan dos `*.ataque`).
- **Entrar (moderador):** fuera de transacción, `abrirSala` (5 s); después `UPDATE sesiones_en_vivo SET abierta_en = now() WHERE id = $1` (una sentencia). Si `abrirSala` falla, nada se escribe y responde `503`.
- **Sala nueva o editada:** `enTransaccion` → valida en una consulta que las clases invitadas existan y estén activas, y en otra que las personas existan, estén activas y no sean admin (`400 VALIDACION` «Hay una clase o una persona que ya no se puede invitar.») → `INSERT` de la sesión → `createMany` de invitaciones (editar: `deleteMany` y `createMany`, en la misma transacción **(Arbitraje de la ronda 1 de 01c, 2026-11-23; T-10: precisado en §E4.3, «editar reemplaza las invitaciones por diferencia»: con la sala bloqueada, primero se crean las que entran y después se borran solo las que salen)**) → trabajo diferido como arriba. De 1 a 50 clases y de 0 a 200 personas, al menos un invitado.
- **Registrar grabaciones (sondeo, y en DEPLOY el aviso):** `registrarGrabaciones(lista)` en `adapters/db`: una transacción, `createMany … skipDuplicates` por `record_id` (de las que tengan sesión nuestra; las demás se ignoran), y `encolarVarios(COLA_GRABACION_LISTA, …)` con el id de cada grabación nueva como id del trabajo. Idempotente: otro sondeo con la misma lista no crea nada.
- **`GRABACION_LISTA` (worker):** lee la grabación (si no existe o ya está `lista`, termina) → copia el video (PB-1) → `enTransaccion`: toma la grabación `FOR UPDATE` (si ya no existe: después de la transacción borra el objeto copiado y termina), toma la clase de su sesión `FOR SHARE` (si la sesión o la clase ya no existen, la grabación queda `lista` sin referencias; solo la ve el admin), marca `lista` con su tamaño y duración, inserta las referencias de la clase y de sus vinculadas con **un** `INSERT … SELECT` (`ON CONFLICT DO NOTHING`), y encola `BORRAR_GRABACION_DEL_PROVEEDOR` (DH-11). La cola de fallidos (`GRABACION_LISTA_FALLIDO`) marca `fallida` si sigue `pendiente` y lo registra en `warn` (RNF-09).
- **Vincular (01e):** `enTransaccion` → `bloquearClase(origen)` y `bloquearClase(vinculada)` en orden de id (sin interbloqueos) → lee las dos, el vínculo actual de cada una y si la vinculada es origen de alguna → `core/envivo/vinculos.ts` decide → `upsert` del vínculo → **un** `INSERT INTO grabaciones_de_clase … SELECT … FROM grabaciones_de_clase WHERE clase_id = origen ON CONFLICT DO NOTHING` (DH-12). El `FOR SHARE` de `GRABACION_LISTA` sobre la clase de origen choca con el `FOR NO KEY UPDATE` de `bloquearClase`: una grabación que se vuelve lista mientras se vincula llega a la vinculada por una de las dos vías, nunca por ninguna.
- **Borrado definitivo (01e, DH-10):** dentro de la transacción de `borrarClaseDefinitivamente`, después de leer las claves de los archivos: lee las grabaciones de la clase que ninguna otra clase muestra (una consulta) y las `pendiente`/`fallida` de sus sesiones; las borra (`deleteMany`, sus referencias caen en cascada); suma sus `clave_objeto` a `BORRAR_OBJETOS`; cancela los `CLASE_POR_COMENZAR` de sus sesiones con `cancelarVarios` (la cola llega como parámetro, como los recordatorios). El conteo usa las mismas dos consultas en su instantánea única.
- **Copias de recursos (01e, PB-2 a):** dentro de la transacción de publicar un material del bloque de aprendizaje (la que ya existe en `adapters/db`), después de confirmar los adjuntos: lee las vinculadas de la clase (una consulta), crea las publicaciones copia y las filas de `archivos` con `copia_de` (un `createMany` por tabla), y llama al callback del handler, que encola `COPIAR_OBJETOS` y `MATERIAL_CREADO` de cada copia con `encolarVarios`.

### §D-5. Frontend: vistas, rutas y claves
- **"Clases en vivo" de la clase** (01f; `features/envivo/en-vivo-view.tsx`), ruta `…/clases/:claseId/en-vivo` en las tres perspectivas, bajo `ClaseLayout` (no es una sección: ninguna queda activa; §7.16). Se llega por el enlace «Clases en vivo» del encabezado de la clase (`EncabezadoClase`, tamaño `enlace`, icono `Video`). Contenido: `h2` «Clases en vivo»; para maestro y admin, `Card` «Programar clase en vivo» (título, fecha, hora, duración; «Programar», `primary`, la acción principal) y «Iniciar ahora» (`outline`); dos listas, «Próximas» (ascendente) y «Anteriores» (descendente), de 20 en 20 con «Ver más». Cada fila: título, fecha y hora local, duración, la insignia de evento de §7.8 «En vivo hoy · 18:00» si es hoy, y «Entrar» (alumno) o «Iniciar» (moderador; `primary` solo si no hay formulario, si no `outline`), «Editar» (en línea, el mismo formulario) y «Cancelar clase» (confirmación en línea §7.14, «Sí, cancelar clase») mientras no se haya abierto. Nota final: «Las grabaciones de esta clase están en Recursos.» con enlace. En una archivada, sin controles de escritura (§7.32).
- **«Entrar»** (`components/en-vivo/`, compartido): abre la pestaña en el clic (DH-01), con la guarda síncrona y `enEspera`; los errores se avisan con un solo `toast` traducido.
- **Bloque "Grabaciones" de Recursos** (01g; `features/clases/components/bloque-de-grabaciones.tsx`), tercera `section` con `h2` «Grabaciones», de 20 en 20, con «Ver grabación» (despliega el reproductor en la fila: `<video controls preload="metadata">`, con renovación de la URL al vencer, DH-09) y «Descargar». Vacío: «Aún no hay grabaciones de esta clase.».
- **«Próximas clases en vivo»** (01g; `features/clases/components/proximas-clases-en-vivo.tsx`) en los inicios de alumno y maestro, después de "Próximas entregas" y antes de las tarjetas. Sin elementos, el bloque no se pinta (no hay vacío).
- **"En vivo" del administrador** (01h e 01i; `features/envivo/`), destino nuevo de la barra «En vivo» (`/admin/en-vivo`, `prefijo`, icono `Video`), con un control segmentado de tres opciones (§7.3): «Salas» (`/admin/en-vivo/salas`, índice), «Grabaciones» (`/admin/en-vivo/grabaciones`) y «Clases vinculadas» (`/admin/en-vivo/vinculos`). Pantallas densas y opacas (§8). Salas: tabla (título, inicio, invitados, acciones «Iniciar», «Editar», «Borrar sala»), «Nueva sala» (`/admin/en-vivo/salas/nueva`) y «Editar sala» (`/admin/en-vivo/salas/:salaId`, con `key={salaId}`), con el selector de invitados (clases activas con casillas y «Cargar más»; personas con el buscador de `GET /admin/usuarios?q=`). Grabaciones: cifras «Espacio ocupado» y «Grabaciones de más de un año»; filtro «Todas / Más de un año»; tabla (título, grabada el, duración, tamaño, clases que la muestran, estado con texto: «Lista», «Copiando…», «No se pudo copiar»); «Borrar» con diálogo (§7.11) que nombra las clases que la muestran; «Reintentar copia». Clases vinculadas: tabla (clase que recibe, clase de origen, «Quitar vínculo» con confirmación) y formulario «Vincular» (dos `NativeSelect` de clases activas).
- **Conteo del borrado** (01i; `features/clases/components/dialogo-borrar-clase.tsx` y `lib.ts`): la frase suma las grabaciones (DH-10).
- **Claves de caché nuevas** (`services/envivoService.ts`, compartido): `["envivo", "sesiones", claseId, momento]`, `["envivo", "proximas"]`, `["envivo", "salas", momento]`, `["envivo", "sala", salaId]`, `["envivo", "grabaciones", "clase", claseId]`, `["envivo", "grabaciones", "admin", antiguedad]`, `["envivo", "uso"]`, `["envivo", "vinculos"]`, con prefijo `["envivo"]`. Los ids van en minúsculas (el canónico de la ruta) y ninguno ocupa la posición de un segmento fijo: cada segmento fijo (`"sesiones"`, `"clase"`, `"admin"`) va antes del id.
- **`docs/DESIGN.md`:** §7.35 «Clases en vivo» (nueva, propuesta (ENVIVO-01)) con la página de la clase, «Entrar», el bloque de grabaciones con su reproductor, «Próximas clases en vivo» y "En vivo" del admin; remisiones en §7.16 (el enlace del encabezado y "Clases en vivo" no es sección), §7.30 (el tercer bloque) y §7.4 (el destino «En vivo» del admin). Cada subentrega de frontend escribe su parte.

### §D-6. Seguridad
**(Enmienda 1; N-05, N-22 y N-32: redirecciones y memoria de la copia en §E1.8; `createTime` en `join`; `verificarAvisoDeGrabacion` va a DEPLOY.)**
- **El secreto nunca sale del backend:** `BBB_SECRET` solo en `config/env.ts` y en `adapters/live` (firma y verificación); nunca en una respuesta, en un log, en un `AppError` ni en el frontend. Los errores del proveedor se traducen a `ENVIVO_NO_DISPONIBLE` sin repetir la URL ni el mensaje original (como el almacén). El log de una falla lleva solo la llamada (`create`, `getMeetingInfo`…) y el `messageKey` del proveedor.
- **La entrada:** se firma por persona y por petición, después de toda la cadena; con el nombre y el `userID` del servidor, nunca del cuerpo; `Cache-Control: no-store`; la petición es `POST` sin cuerpo, así la línea del log no lleva nada sensible. El enlace no se muestra en la interfaz: se asigna a la pestaña. Riesgo residual: un enlace reenviado entra con ese nombre mientras la sala esté abierta (R-05).
- **Moderador:** solo los maestros de la clase y el admin (clase), y el admin (sala); lo decide `core/envivo/entrada.ts` con la relación que dejó el sexto paso, nunca el cliente.
- **Alumno restringido o ajeno:** `withAccess` (403 `ACCESO_RESTRINGIDO`) y el sexto paso (403) lo paran antes del handler en todas las rutas; ninguna ruta de en vivo usa `permitirRestringido`.
- **Estado de pago:** ninguna respuesta de este encargo lleva `estadoPago`, `accesoRestringido` ni datos de pago; las pruebas de cada ruta lo afirman.
- **El aviso de grabación lista (DEPLOY):** `verificarAvisoDeGrabacion` exige HS256 con `BBB_SECRET`, `meeting_id` y `record_id` de texto, y rechaza otro algoritmo (`alg: none` incluido); queda probada en 01a.
- **SSRF en la copia:** el worker solo descarga de una URL `https` (o `http` fuera de production) cuyo host es el de `BBB_URL`.
- **`meetingID` no adivinable** (S-05) y nunca en una respuesta de la API (el cliente no lo necesita).

## Cambios por capa

### shared/
- `shared/src/envivo.ts` (nuevo; 01b, 01c, 01d, 01e, cada una suma lo suyo) y su exportación en `shared/src/index.ts`:
  - 01b: `sesionIdSchema` (`"sesionId: debe ser un identificador válido"`), `sesionIdParamSchema`, `momentoDeSesionesSchema` (`proximas | pasadas`), `listaDeSesionesConsultaSchema` (cursor con posición `cursorInicio`, como ADMIN-01), `programarSesionSchema` (`{ titulo, inicio: ISO | null, duracionMinutos }`; `inicio: null` = ahora), `editarSesionSchema` (`{ titulo, inicio, duracionMinutos, version }`), `sesionEnVivoSchema` (`{ id, titulo, inicio, duracionMinutos, abierta: boolean, puedeGestionar, puedeIniciar, version? }` — `version` solo para quien gestiona), `listaDeSesionesRespuestaSchema` (`{ sesiones, siguienteCursor, siguienteCursorInicio }`), `entradaAlAulaSchema` (`{ url }`, `http`/`https`).
  - 01c: `salaIdSchema` (`"salaId: …"`), `salaIdParamSchema`, `invitadosSchema` (`{ claseIds: uuid[] 0..50, usuarioIds: uuid[] 0..200 }`, al menos uno, sin repetidos), `crearSalaSchema`, `editarSalaSchema` (con `version`), `salaSchema` (con invitados: clases `{id, nombre}` y personas `{id, nombre, rol}` — sin correo, sin estado de pago), `listaDeSalasRespuestaSchema`, `proximaClaseEnVivoSchema` (`{ id, tipo: "clase" | "sala", titulo, inicio, duracionMinutos, clase: { id, nombre } | null }`), `proximasRespuestaSchema` (hasta 20).
  - 01d: `grabacionIdSchema` (`"grabacionId: …"`), `grabacionDeClaseSchema` (`{ id, titulo, grabadaEn, duracionSegundos }`), `listaDeGrabacionesDeClaseRespuestaSchema`, `urlDeGrabacionCuerpoSchema` (`{ disposicion }`), `urlDeGrabacionRespuestaSchema` (`{ url }`), `grabacionAdminSchema` (`{ id, titulo, grabadaEn, duracionSegundos, tamano, estado, clases: {id, nombre}[] }`), `antiguedadSchema` (`todas | mas-de-un-ano`), `listaDeGrabacionesAdminRespuestaSchema`, `usoDeGrabacionesSchema` (`{ total, bytes, deMasDeUnAno }`).
  - 01e: `vinculoCuerpoSchema` (`{ origenId }`, mensaje sin prefijo literal), `vinculoSchema`, `listaDeVinculosRespuestaSchema`; en `shared/src/clases.ts`, `conteoDeBorradoRespuestaSchema` suma `grabacionesQueSeBorran` y `grabacionesQueSeConservan` (enteros ≥ 0).
- Cada prefijo literal nuevo de `shared/src` (`sesionId`, `salaId`, `grabacionId`) entra al `INVENTARIO` de `frontend/src/lib/errores-ch3-r2.ataque.test.ts` con su C-n (abajo). Ningún otro mensaje de `shared/src/envivo.ts` empieza con «palabra:».

### backend/core/
- `core/envivo/proveedor.ts` (01a): el puerto, sin implementación.
  ```ts
  export interface ProveedorDeAula {
    abrirSala(o: { meetingId: string; nombre: string; cupo: number }): Promise<void>
    enlaceDeEntrada(o: { meetingId: string; nombreVisible: string; usuarioId: string; rol: "moderador" | "asistente" }): string
    estadoDeLaSala(meetingId: string): Promise<{ abierta: boolean; participantes: number }>
    grabacionesPublicadas(meetingIds: readonly string[], pagina: { desde: number; cuantas: number }): Promise<{ grabaciones: GrabacionDelProveedor[]; hayMas: boolean }>
    abrirVideo(recordId: string): Promise<{ cuerpo: AsyncIterable<Uint8Array>; tipo: string; tamano: number | null }>  // 01d
    borrarGrabacion(recordId: string): Promise<void>  // 01d
    verificarAvisoDeGrabacion(firmado: string): Promise<{ meetingId: string; recordId: string } | null>
  }
  export interface GrabacionDelProveedor { recordId: string; meetingId: string; inicio: Date; fin: Date | null }
  ```
- `core/envivo/sesiones.ts` (01b): `validarSesion({ titulo, inicio, duracionMinutos, ahora })`, `decidirEdicion({ abiertaEn, versionGuardada, versionEnviada })`, `momentoDelAviso(inicio, ahora)` (`inicio − 15 min`, o `ahora` si ya pasó; nunca antes de `ahora`), `cursorDeSesiones` y su comprobación de posición, `MINUTOS_ANTES_DEL_AVISO = 15`.
- `core/envivo/entrada.ts` (01b, 01c): `rolEnElAula(relacion)` (maestro de la clase o admin ⇒ moderador; alumno ⇒ asistente; en sala: admin ⇒ moderador, invitado ⇒ asistente), `nombreEnElAula(perfil)` («Administración» para el admin), `decidirEntradaDeAsistente({ abierta, participantes, cupo, tipo })` ⇒ `null` o el `AppError` de `CLASE_EN_VIVO_NO_INICIADA`/`SALA_LLENA`, `maxParticipantes(cupo) = cupo + 3`. **(Enmienda 3; D-3, O-01 y O-13: manda §E3.1. Sin `maxParticipantes`: el «+ 3» vive solo en el adaptador; la firma es `decidirEntradaDeAsistente({ abiertaEn, estado, cupo, tipo })` y devuelve el `createTime`.)**
- `core/envivo/salas.ts` (01c): `validarInvitados(...)`, `evaluarInvitacion(perfil, datos, admiteAdmin)` ⇒ `AppError | null` (la usa el sexto paso).
- `core/envivo/grabaciones.ts` (01d): `claveDeGrabacion(id) = "grabaciones/" + id + ".mp4"`, `tituloDeGrabacion(tituloDeSesion)`, `esVideoAdmitido(tipo, tamano, maximo)`, `DIAS_DE_SONDEO = 30`, `UN_ANO_MS`, `decidirReintento(estado)`.
- `core/envivo/vinculos.ts` (01e): `decidirVinculo({ vinculada, origen, origenRecibeDeOtra, vinculadaEsOrigen })` ⇒ `AppError | null`.
- `core/eventos/envivo.ts` (01b, 01d): nombres de cola `COLA_CLASE_POR_COMENZAR`, `COLA_GRABACION_LISTA`, `COLA_GRABACION_LISTA_FALLIDO`, `COLA_BORRAR_GRABACION_DEL_PROVEEDOR` (y su fallida), `COLA_SONDEAR_GRABACIONES`, y los esquemas zod estrictos de sus datos (solo ids: `{ sesionId }`, `{ grabacionId }`, `{ recordId }`).
- `core/clases/borrado.ts` (01e): sin cambio de firma; el conteo lo arma el adaptador.
- Todas con pruebas unitarias con dobles en memoria (`*.test.ts` junto a cada archivo).

### backend/adapters/
- `adapters/live/` (01a; nuevo): `bbb.ts` (`crearProveedorBbb(opciones, { fetch, reloj })`: arma `${base}/api/${llamada}?${consulta}&checksum=${hash(llamada + consulta + secreto)}` con `node:crypto` y el algoritmo de `BBB_CHECKSUM`; `fetch` con `AbortSignal.timeout(5000)` en las llamadas de la API; lee el XML (DH-15); traduce `returncode=FAILED`, red y tiempo a `AppError` 503 sin la URL; `notFound` de `getMeetingInfo` ⇒ `{ abierta: false, participantes: 0 }`), `index.ts` (`crearProveedorDeAula(opciones | null)`: sin configuración devuelve una implementación que siempre lanza `ENVIVO_NO_DISPONIBLE`), `aviso.ts` (`verificarAvisoDeGrabacion` con `jose`, HS256 con `BBB_SECRET`). Único importador de `fast-xml-parser` (si DH-15 a).
- `adapters/storage/index.ts` (01d): `AlmacenDeObjetos` suma `subirFlujo(clave, cuerpo, { tipo, maximoBytes }) ⇒ Promise<{ tamano }>` con `putObject` de minio por partes (aborta y lanza si pasa del máximo) y `urlDeGrabacion` reutiliza `urlDeDescarga` con `video/mp4` e `inline` o `attachment`.
- `adapters/queue/` (01b, 01d): `colas.ts` suma las colas de §D-7; `index.ts` suma `programar(nombre, cron)` (el `schedule` de pg-boss; solo el worker).
- `adapters/db/` (nuevos): `sesiones-en-vivo.ts` (01b), `salas.ts` (01c), `proximas.ts` (01c), `grabaciones.ts` (01d), `vinculos.ts` (01e); cambian `index.ts` (exporta), `borrado-de-clase.ts` (01e) y el archivo que publica materiales (01e, PB-2 a). `buscarDatosDeInvitacion(salaId, usuarioId)` para el sexto paso (01c).
- `adapters/README.md` (01a): sale `livekit-server-sdk`; entra `live` y, si DH-15 a, `fast-xml-parser`.

### backend/handlers/
- `handlers/envivo/sesiones.ts` (01b, rutas 1 a 5), `handlers/envivo/salas.ts` (01c, rutas 6 a 12), `handlers/envivo/grabaciones.ts` (01d, rutas 13 a 18), `handlers/envivo/vinculos.ts` (01e, rutas 19 a 21); se registran en `app.ts` con `prefix: "/api"` y reciben el proveedor (`proveedor?: ProveedorDeAula | null` en `construirApp`, como `almacen`). Delgados: validan con zod, llaman a `core/` y `adapters/db`, y encolan en los callbacks del adaptador (como el muro). Sin `$queryRaw`, Prisma, roles comparados a mano ni `notifier`.
- `handlers/admin/clases` o el plugin que hoy sirve `conteo-de-borrado` y el `DELETE` (01e): pasa la cola de `CLASE_POR_COMENZAR` y la de `BORRAR_OBJETOS` al adaptador.

### backend/middleware/ (01c)
- `middleware/require-invitacion.ts` (nuevo): sexto paso de las rutas con `:salaId`; valida el uuid (`400 VALIDACION`), pide `buscarDatosDeInvitacion` y decide con `evaluarInvitacion`; deja `request.sala = { id }`.
- `middleware/index.ts`: `pertenencia` admite `"invitacion"`; `pasoDePertenencia` devuelve `requireInvitacion` marcado; `enClaseArchivada` con `"invitacion"` no deja arrancar; `registrarMiddleware` decora `sala`. `middleware/tipos.ts`: `salaDe(request)`.
- `middleware/guarda-de-rutas.ts`: `PasoDeLaCadena` suma `"requireInvitacion"`; una ruta con `:salaId` sin ese sexto paso no arranca (como `:claseId`); `:salaId` nunca junto a `:claseId`.

### backend/workers/
- `workers/envivo.ts` (01d): `registrarConsumidoresDeEnVivo({ proveedor, almacenDeObjetos, log, reloj })`: `SONDEAR_GRABACIONES` (cron `*/10 * * * *`), `GRABACION_LISTA`, `GRABACION_LISTA_FALLIDO`, `BORRAR_GRABACION_DEL_PROVEEDOR` y su fallida. `CLASE_POR_COMENZAR` sin consumidor (NOTIFICACIONES). `worker.ts` lo registra con el proveedor de la configuración.

### §D-7. Colas
| Cola | Encola | Política | Consumidor |
|---|---|---|---|
| `CLASE_POR_COMENZAR` (diferido) | programar o editar el inicio de una sesión o sala (01b, 01c) | la de los avisos (3 reintentos, 7 días, `AVISO_FALLIDO`) | NOTIFICACIONES; termina sin avisar si la sesión ya no existe, cambió su `trabajo_id` o la clase está archivada |
| `SONDEAR_GRABACIONES` (cron, cada 10 min) | el worker (01d) | sin reintentos | registra grabaciones nuevas |
| `GRABACION_LISTA` | el sondeo; en DEPLOY, el aviso (01d) | 3 reintentos, espera 300 s con crecimiento, `expireInSeconds` 3600, 7 días, `GRABACION_LISTA_FALLIDO` | copia y liga |
| `BORRAR_GRABACION_DEL_PROVEEDOR` | `GRABACION_LISTA` al terminar (DH-11) | 3 reintentos, 7 días, su fallida (`warn`) | `deleteRecordings` |
| `BORRAR_OBJETOS` (de ADMIN-01) | borrar una grabación o una clase con grabaciones (01d, 01e) | la de hoy | el de hoy |
| `COPIAR_OBJETOS` (de ADMIN-01) | copiar un recurso a una vinculada (01e, PB-2 a) | la de hoy | el de hoy |

### backend/prisma/
- `schema.prisma` y la migración de §D-2 (01b), con los comentarios de lo escrito a mano.

### infra/ y .env.example (01a)
- `infra/docker-compose.yml`: sale el servicio `livekit`. `infra/livekit/livekit.dev.yaml`: se borra. `infra/.env.example`: sale el bloque `LIVEKIT_*` (líneas 29 a 36). Ningún otro cambio en `infra/`. El `infra/.env` local del humano conserva su bloque `LIVEKIT_*` sin efecto (el humano lo borra si quiere; ningún agente lo toca).
- `backend/.env.example`: bloque nuevo, sin valores reales:
  ```
  # Clases en vivo (BigBlueButton por su API, con un proveedor alojado). La URL del servidor y el secreto
  # los da el proveedor; van solo en backend/.env (nunca en el repositorio ni en el frontend). Sin las
  # dos, la API arranca y las clases en vivo responden 503. Las pruebas nunca llaman al proveedor.
  BBB_URL=
  BBB_SECRET=
  # Algoritmo de la suma de verificación: sha256 (recomendado), sha384, sha512 o sha1.
  BBB_CHECKSUM=sha256
  # Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena.
  ENVIVO_CUPO_POR_SALA=50
  # Tamaño máximo de una grabación que se copia al almacén, en MB.
  GRABACION_TAMANO_MAXIMO_MB=4096
  ```
- `config/env.ts`: `BBB_URL` (URL `https`; `http` solo fuera de production), `BBB_SECRET` (texto de 16 o más caracteres), juntas o ninguna (mensaje sin valores, como `STORAGE_*`); `BBB_CHECKSUM` (enum), `ENVIVO_CUPO_POR_SALA` (2 a 300) y `GRABACION_TAMANO_MAXIMO_MB` (1 a 20480), **opcionales y sin `default` en el esquema**: los valores por omisión los pone `config/envivo.ts` (`opcionesDeEnVivo(env)`), así `env.test.ts` ("acepta el mínimo", `toEqual`) no cambia. No obligatorias en production (DH-18).
- `backend/package.json`: el script `envivo:comprobar` (`tsx --env-file-if-exists=.env src/scripts/comprobar-bbb.ts`) y, si DH-15 a, `fast-xml-parser`. `eslint.config.mjs`: sale `livekit-server-sdk` de `libreriasDeInfraestructura` y, si DH-15 a, entra `fast-xml-parser`.

### frontend/
- 01a: se borra `services/liveService.ts`.
- `features/envivo/` (01f, 01h, 01i): `types.ts`, `data.ts` (textos y `TRADUCCION_DE_ERRORES_ENVIVO`), `lib.ts` (`mensajeDeErrorEnVivo`, envoltorio de `lib/errores-de-api.ts`; agrupar y formatear), `hooks.ts`, `en-vivo-view.tsx`, `salas-view.tsx`, `sala-view.tsx`, `grabaciones-admin-view.tsx`, `vinculos-view.tsx`, `components/` (formulario de sesión, fila de sesión, lista de sesiones, formulario de sala, selector de invitados, navegación de "En vivo", tabla de grabaciones, diálogo de borrar grabación, formulario de vínculo).
- `components/en-vivo/` (01f; compartido por `features/envivo` y `features/clases`): `boton-entrar.tsx`, `hooks.ts` (`useEntrarAlAula`: abre la pestaña y pide la entrada), `data.ts`, `types.ts`.
- `services/envivoService.ts` (01f): claves de §D-5.
- `features/clases/` (01f el enlace del encabezado; 01g el bloque de grabaciones, su reproductor y «Próximas clases en vivo»; 01i el conteo del borrado).
- `components/layout/data.ts` (01h): el destino «En vivo» del admin.
- `app/router.tsx` (01f, 01h, 01i): las rutas de §D-5.

## Acceso a datos

Ninguna consulta dentro de un ciclo; las listas se paginan (máximo 100); el SQL crudo, solo parametrizado con `$queryRaw` (nunca `Unsafe`); ningún `FOR KEY SHARE` ni `DELETE FROM`/`TRUNCATE` crudos (los vigilan `*.ataque`, en "Inventarios").

| Consulta | Tablas | Índice | Paginación | Transacción |
|---|---|---|---|---|
| Sesiones de una clase, próximas | `sesiones_en_vivo` | `(clase_id, inicio DESC, id DESC)` leído hacia atrás, con `inicio >= ahora − 300 min` y el filtro del fin programado | 1–100 (20), cursor `(inicio, id)` con posición `cursorInicio` | `instantaneaUnica` (lee la fila del cursor) |
| Sesiones de una clase, pasadas | ídem | ídem, descendente | ídem | ídem |
| Salas del admin | `sesiones_en_vivo` | parcial `sesiones_en_vivo_salas_idx` | ídem | ídem; los invitados de la página, en **una** consulta con `IN` |
| Una sala con sus invitados | `sesiones_en_vivo`, `invitaciones_de_sala`, `clases`, `usuarios` | PK; `invitaciones_de_sala_sesion_id_idx` | invitados acotados (≤ 250) | `instantaneaUnica` |
| Sexto paso de una sala | `sesiones_en_vivo`, `invitaciones_de_sala`, `inscripciones`, `maestros_de_clase`, `clases` | PK; parciales de invitaciones; PK de `inscripciones` y de `maestros_de_clase` | — | una sola consulta con `EXISTS` |
| «Próximas» del alumno o maestro | `sesiones_en_vivo` + `inscripciones` o `maestros_de_clase` + `invitaciones_de_sala` | `(clase_id, inicio…)`; `inscripciones (usuario_id, …)`; `maestros_de_clase (maestro_id, …)`; parciales de invitaciones | `LIMIT 20`, sin cursor (ventana fija de 7 días) | una `$queryRaw` con `UNION ALL` |
| Sondeo: sesiones abiertas en 30 días | `sesiones_en_vivo` | parcial `sesiones_en_vivo_abiertas_idx` | por bloques de 50 `meetingID` hacia el proveedor (red, no base) | lectura simple |
| Registrar grabaciones | `grabaciones`, `sesiones_en_vivo` | `meeting_id` único; `record_id` único | lote del sondeo | escritura con `encolarVarios` |
| Grabaciones de una clase | `grabaciones_de_clase` + `grabaciones` | `(clase_id, grabada_en DESC, grabacion_id DESC)` | 1–100 (20), cursor `(grabada_en, id)` sin posición (la clave no cambia) | `instantaneaUnica` |
| URL de una grabación | `grabaciones_de_clase` + `grabaciones` | PK `(clase_id, grabacion_id)` | — | lectura simple |
| Grabaciones del admin | `grabaciones`; sus clases en **una** consulta con `IN` | `(grabada_en DESC, id DESC)` | 1–100 (50) | `instantaneaUnica` |
| Uso | `grabaciones` | recorrido de la tabla (cientos o miles de filas; agregado, no contador guardado) | — | lectura simple |
| Vínculos | `clases_vinculadas` + `clases` | PK y `origen_id` | 1–100 (50) | `instantaneaUnica` |
| Referencias al vincular o al quedar lista | `grabaciones_de_clase`, `clases_vinculadas` | PK; `origen_id` | — | un `INSERT … SELECT` en la transacción |
| Conteo y borrado de una clase | `grabaciones_de_clase`, `grabaciones`, `sesiones_en_vivo` | `grabacion_id`; `(clase_id, …)`; `sesion_id` | — | dentro de las transacciones de ADMIN-01 |

Lecturas nuevas con `instantaneaUnica: true` (la cuenta del texto la fija `lecturas-fx-r1.ataque`, C-n abajo): `sesiones-en-vivo.ts` 1 (01b), `salas.ts` 2 (01c), `grabaciones.ts` 2 (01d), `vinculos.ts` 1 (01e), y `borrado-de-clase.ts` sigue en 1. El programador declara el número exacto de cada archivo en su resumen y el C-n se escribe con ese número.

## Autorización

| Ruta (§D-3) | Alumno inscrito | Alumno restringido | Maestro de la clase | Maestro ajeno | Admin | Clase archivada |
|---|---|---|---|---|---|---|
| 1 listar sesiones | sí | 403 `ACCESO_RESTRINGIDO` | sí | 403 `SIN_ACCESO_A_LA_CLASE` | sí | maestro y admin leen; alumno 409 |
| 2–4 programar, editar, cancelar | 403 `ROL_NO_PERMITIDO` | 403 | sí | 403 | sí | 409 para todos |
| 5 entrar a una sesión | sí, asistente, si está abierta | 403 | sí, moderador | 403 | sí, moderador | 409 para todos |
| 6, 7 salas (lista, crear) | 403 | 403 | 403 | — | sí | — |
| 8–10 una sala | 403 | 403 | 403 | — | sí (si existe) | — |
| 11 entrar a una sala | si está invitado (directo o por una clase activa) | 403 | si está invitado | 403 `SIN_ACCESO_A_LA_SALA` | sí, moderador | una clase archivada no invita |
| 12 próximas | las suyas | 403 | las suyas | — | 403 `ROL_NO_PERMITIDO` | no lista sesiones de archivadas |
| 13, 14 grabaciones de una clase | sí | 403 | sí | 403 | sí | maestro y admin; alumno 409 |
| 15–18 grabaciones del admin | 403 | 403 | 403 | — | sí | — |
| 19–21 vínculos | 403 | 403 | 403 | — | sí | 20 cerrada; 21 `gestion` |
- **Campos que se omiten:** nadie recibe `meetingId`, `recordId`, `clave_objeto`, `trabajo_id`, correos, estado de pago ni restricción. El alumno no recibe `version`, `puedeGestionar` ni `puedeIniciar` verdaderos. Las personas invitadas de una sala llevan nombre y rol, nunca correo.
- **Clase inexistente o ajena:** el mismo 403 que hoy, antes del 409 de archivada (ADMIN-01). **Sala inexistente o ajena:** el mismo 403.

## Subentregas

Orden de `CLAUDE.md` (shared → core → migración → adapters → handlers → workers → features). Corte por tamaño (unos 30 archivos, decisión del humano del 2026-11-04), con los archivos de cada una contados abajo. Los de `docs/trabajo/` y los documentos que el orquestador transcribe al cierre no cuentan.

**(Enmienda 1; N-17 y N-25: conteos vigentes 01a ~23 + 8 documentos, 01b 28, 01c 29, 01d ~32, 01e ~31; al cerrar 01a corren también la suite completa del frontend. Ver §E1.7.)**

| Sub. | Contenido | Archivos | Suite del backend (PA-3) | `shared/` (verificar los dos paquetes) |
|---|---|---|---|---|
| 01a | Retiro de LiveKit, configuración, puerto, adaptador, doble, script | ~24 + 7 documentos de transición | sí | no |
| 01b | Migración, sesiones de una clase, entrada, `CLASE_POR_COMENZAR` | ~27 | sí | **sí** |
| 01c | Salas, sexto paso, «Próximas» | ~25 | sí | **sí** |
| 01d | Grabaciones (espera PB-1 y §D-1) | ~30 | sí | **sí** |
| 01e | Vínculos, borrado con grabaciones, recursos compartidos (espera PB-2) | ~27 | sí | **sí** |
| 01f | "Clases en vivo" de la clase | ~28 | no | no |
| 01g | Bloque "Grabaciones" en Recursos y «Próximas clases en vivo» | ~27 | no | no |
| 01h | "En vivo" del admin: salas | ~28 | no | no |
| 01i | Grabaciones y vínculos del admin; el conteo del borrado | ~26 | no | no |

Por qué no menos cortes: 01b y 01c juntas pasan de 50; 01d y 01e, de 55; el frontend son cuatro vistas grandes, cada una con sus pruebas y sus C-n. Por qué no más: cada una cierra algo usable y probado por sí sola.

### §D-R0. Reglas comunes a todas las subentregas
**(Enmienda 1; N-04 y N-07: se suman la regla de los archivos de entorno, literal en §E1.4, y las palabras prohibidas en los comentarios, §E1.7. Conteos y listas cerradas corregidos en §E1.7 (N-01, N-12, N-13, N-15, N-17, N-25).)**
- **Comprobación de arranque del tester** (ronda 0), como en FORO-01: corre la suite del módulo sobre el árbol del programador y confirma que lo rojo es exactamente lo de la lista cerrada y los C-n. Si una prueba no inventariada se pone roja, **PARADA** y enmienda corta.
- **Enmienda corta de arranque en las subentregas de frontend (01f a 01i) y en 01d:** su base cambia con cada commit y con la Enmienda de §D-1. Antes de que el programador empiece, el arquitecto repasa sus inventarios contra el árbol de ese momento (las 48 pruebas de `frontend/src` que leen el código, los C-n con cifras, la lista cerrada por grep) y fija los textos nuevos para la aprobación del humano (como DH-19 de FORO-01). Lo que este plan ya trae de esas subentregas es el diseño y los inventarios hoy visibles.
- **Restricciones que vigilan pruebas existentes** (cada una con su prueba; aplican a todo archivo nuevo o cambiado):
  - Backend: ningún `FOR KEY SHARE` (`temas-01a-r1.ataque.test.ts:985`, `hilo-01c-r1.ataque.test.ts:718`); `bloquearClase` solo se define en `bloqueo-clase.ts` (ídem); ningún `$queryRawUnsafe`/`$executeRawUnsafe` (`temas-01a-r3.ataque.test.ts:426`, `arquitectura-cuentas-r1.ataque.test.ts:69`); ningún `DELETE FROM` ni `TRUNCATE`, **tampoco en un comentario** (`lecturas-fx-r2.ataque.test.ts:976`, lee el texto crudo); nadie fuera de `adapters/db` nombra `enTransaccion`, `instantaneaUnica`, `isolationLevel` ni `RepeatableRead`, tampoco en comentarios (`lecturas-fx-r1.ataque.test.ts:758`); `handlers/`, `middleware/` y `workers/` no llaman a `obtenerDb(` ni importan `adapters/db/cliente` (`arquitectura-cuentas-r1.ataque.test.ts:82`); `pg-boss` solo en `adapters/queue/index.ts` (`:50`); ningún archivo nuevo de `workers/` o `core/eventos/` usa `console.` ni dice `estadoPago` (`:100`); solo `core/eventos/avisos-de-clase.ts`, `adapters/queue/colas.ts`, `handlers/clases/muro.ts` y `handlers/tareas/hilo-privado.ts` nombran `COLA_PUBLICACION_CREADA`, `COLA_MATERIAL_CREADO`, `COLA_COMENTARIO_CREADO` o `COLA_AVISO_FALLIDO` (`muro-c-r1.ataque.test.ts:633`): `CLASE_POR_COMENZAR` toma `AVISO_FALLIDO` de fallidos **solo** en `colas.ts`, y en 01e las copias de recursos se encolan desde `handlers/clases/muro.ts` con `colaDePublicacion`; nadie escribe en `notificaciones` (`tareas-01b-r1.ataque.test.ts:788`); un solo `.$transaction(` (en `cliente.ts`), ningún `.addHook(` fuera de `app.ts` y la guarda, y ningún `.addContentTypeParser(` ni otro método bloqueado (`higiene-de-pruebas.integracion.test.ts:229`, `:291`, `:305`; por eso DH-14 a); toda prueba nueva que pida un bloqueo de tabla lleva `NOWAIT` (`:122`); ningún mensaje del backend con prefijo sigue con otro nombre en camelCase pegado a dos puntos (`frontend/src/lib/errores-ch3-r2.ataque.test.ts:276`); los mensajes de validación, en español (`muro-c-r1.ataque.test.ts:1080`, por analogía).
  - Frontend: lo de §E9.4 y §E12.2 del plan de FORO-01, que sigue vigente; en particular, ningún formulario nuevo usa `if (<m>.isError) <m>.reset()` (la lista cerrada de `lib/estatico-ch3-r2.ataque.test.ts:173`): el error del servidor vive en el estado del formulario y la validación local lo reemplaza (`CLAUDE.md` › Formularios); ningún `.tsx` escribe «Ocultar», tampoco en un comentario (`components/layout/estatico-r1.ataque.test.ts`); ni `fixed`, `animate-`, valores arbitrarios fuera de su lista, `<a href="…">` literal; `features/clases` no copia la expresión de ruta ni usa `.split(":")` o `new RegExp(`, tampoco en comentarios (`features/clases/errores-ch3-r1.ataque.test.ts`), no lee `.puedeBorrar` ni `.administracion` y no llama a `perspectivaDeRuta(` (`features/clases/estatico-02c-r1.ataque.test.ts`); toda mutación nueva vive en un manejador con nombre y su guarda con ref (`lib/guardas-de-doble-clic-estatico.test.ts`, `lib/guardas-ch4-r1.ataque.test.ts`), los «Ver más» con `fetchNextPage({ cancelRefetch: false })` y `enEspera={isFetching}`, sin leer `isFetchingNextPage`; ningún `.refetch(` sin `{ cancelRefetch: false }`; ninguna vista nueva fija una conducta solo con la vista montada (lo de la vista desmontada va en la matriz).

### ENVIVO-01a · retiro de LiveKit, configuración y adaptador
**Se toca** (24 + documentos):
1. `infra/docker-compose.yml` (sale `livekit`)
2. `infra/livekit/livekit.dev.yaml` (**se borra**)
3. `infra/.env.example` (sale `LIVEKIT_*`)
4. `eslint.config.mjs` (sale `livekit-server-sdk`; entra `fast-xml-parser` con DH-15 a)
5. `README.md` (la guía del entorno: sin LiveKit; cómo se ponen `BBB_URL` y `BBB_SECRET` sin escribirlos en ningún archivo versionado)
6. `backend/.env.example`
7. `backend/package.json` (script `envivo:comprobar`; `fast-xml-parser` con DH-15 a, **dependencia nueva, con confirmación**)
8. `package-lock.json` (solo con DH-15 a)
9. `backend/src/config/env.ts`
10. `backend/src/config/env.test.ts` (solo casos nuevos al final; ningún caso existente cambia)
11. `backend/src/config/envivo.ts` (nuevo)
12. `backend/src/config/envivo.test.ts` (nuevo)
13. `backend/src/core/envivo/proveedor.ts` (nuevo)
14. `backend/src/adapters/live/bbb.ts` (nuevo)
15. ~~`backend/src/adapters/live/aviso.ts` (nuevo)~~ **(Enmienda 1; N-32: sale; va a DEPLOY. Entra `backend/test/setup.ts`, N-15)**
16. `backend/src/adapters/live/index.ts` (nuevo)
17. `backend/src/adapters/live/bbb.test.ts` (nuevo; con muestras XML escritas en la prueba)
18. ~~`backend/src/adapters/live/aviso.test.ts` (nuevo)~~ **(Enmienda 1; N-32: sale)**
19. `backend/src/adapters/README.md`
20. `backend/src/scripts/comprobar-bbb.ts` (nuevo)
21. `backend/src/scripts/comprobar-bbb.test.ts` (nuevo; con `fetch` falso)
22. `backend/test/proveedor-de-aula-en-memoria.ts` (nuevo: el doble)
23. `backend/test/envivo-sin-livekit.test.ts` (nuevo; lee archivos: ver inventario)
24. `frontend/src/services/liveService.ts` (**se borra**)
- **Documentos de transición (DH-03 a de DOCS-05), los transcribe el orquestador con la autorización del humano y van en el commit de 01a:** `AGENTS.md` (regla 1 sin `livekit-server-sdk` y con `fast-xml-parser` si DH-15 a; "Comandos": `docker compose up -d` sin "también levanta el LiveKit…"; "Estructura": `infra/` sin `livekit/`), `CLAUDE.md` (`/infra` y `services/liveService.ts`; lista de `adapters/`), `docs/ARCHITECTURE-ESSENTIALS.md` ("Capas" y la línea de `dev` de "Clases en vivo"), `docs/ARCHITECTURE.md` (§1, §4 "Contenedores", §5, §12 "Desarrollo"), `.claude/agents/tester.md:84`, `docs/ESTADO.md` (§5, la nota del servicio `livekit`; y la fila de §3 que se cierra). El texto literal va en "Documentos a actualizar al cierre", grupo 01a.
- `docs/trabajo/ENVIVO-01-clases-en-vivo/comprobaciones.md` (nuevo, después del commit; §D-1).

**No se toca:** todo lo demás; en particular `backend/src/app.ts`, `server.ts`, `worker.ts`, `middleware/`, `adapters/auth`, `adapters/db`, `schema.prisma`, `shared/`, toda `*.ataque`, `config/env.ataque.test.ts`, `infra/` fuera de los tres archivos, `.claude/` salvo la línea de `tester.md` que transcribe el orquestador.

**Lista cerrada de pruebas normales que cambian:** ninguna (`env.test.ts` solo suma casos). Grep hecho: `rg -n "livekit|LiveKit|liveService" backend frontend shared --glob "*.test.*"` → 0; `rg -n "toEqual\(" backend/src/config/env.test.ts` → las líneas 22, 220, 247, 257, 312 y 339, que no cambian con variables opcionales sin `default` (S: `toEqual` ignora las propiedades `undefined`).

**C-n:** ninguno.

**Vigiladas** (si una se pone roja, PARADA): `config/env.ataque.test.ts` (DH-18 a la deja verde), `config/correo.test.ts`, `api-real.ataque.test.ts`, `arquitectura-cuentas-r1.ataque.test.ts` (la lista de dependencias prohibidas no incluye `fast-xml-parser`), `guarda-clase-r1.ataque.test.ts:89` y `guarda-clase-r2.ataque.test.ts:177` (corren ESLint con `eslint.config.mjs`), `higiene-de-pruebas.integracion.test.ts`, `temas-01a-r3.ataque.test.ts`.

**Inventarios (regla de FORO-01):** (1) Pruebas que leen el código, desde las pruebas: `rg -l "readFileSync|readdirSync|import\.meta\.glob|\?raw" backend frontend/src` da 41 en `backend/` y 48 en `frontend/src`; de ellas, leen `eslint.config.mjs` las dos de `guarda-clase` (vigiladas), leen `backend/src` entero las de la viñeta de restricciones (vigiladas), y ninguna lee `infra/`, `README.md` ni `services/liveService.ts`. La prueba nueva `envivo-sin-livekit.test.ts` lee `infra/docker-compose.yml`, `infra/.env.example`, `eslint.config.mjs`, `backend/src` y `frontend/src` y afirma que no aparece `livekit` (sin distinguir mayúsculas) fuera de `docs/`. (2) a (6): no aplican (sin vistas, sin claves, sin listas paginadas).

### ENVIVO-01b · migración, sesiones de una clase y entrada
**Se toca** (27):
1. `backend/prisma/schema.prisma` · 2. `backend/prisma/migrations/<fecha>_envivo_01_clases_en_vivo/migration.sql` (**PARADA**: SQL a la vista y confirmación escrita antes de `prisma migrate dev`)
3. `shared/src/envivo.ts` (nuevo) · 4. `shared/src/index.ts`
5. `backend/src/core/envivo/sesiones.ts` · 6. su `.test.ts`
7. `backend/src/core/envivo/entrada.ts` · 8. su `.test.ts`
9. `backend/src/core/eventos/envivo.ts` · 10. su `.test.ts`
11. `backend/src/adapters/db/sesiones-en-vivo.ts` · 12. `backend/src/adapters/db/index.ts`
13. `backend/src/adapters/queue/colas.ts` (`CLASE_POR_COMENZAR` con la política de los avisos)
14. `backend/src/handlers/envivo/sesiones.ts` · 15. `backend/src/app.ts` (registra el plugin; `proveedor` opcional en `construirApp`, como `almacen`)
16. `backend/test/ayudas-envivo.ts` · 17. `backend/test/proveedor-de-aula-en-memoria.ts` (si hace falta ampliarlo)
18. `backend/test/migracion-envivo-01.integracion.test.ts` · 19. `backend/test/envivo-sesiones.integracion.test.ts` · 20. `backend/test/envivo-sesiones-autorizacion.integracion.test.ts` · 21. `backend/test/envivo-entrada.integracion.test.ts`
22. `backend/test/sesiones-y-cadena.ataque.test.ts` (C-1) · 23. `backend/test/lecturas-fx-r1.ataque.test.ts` (C-2) · 24. `backend/test/lecturas-fx-r2.ataque.test.ts` (C-3) · 25. `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (C-4)
26. `backend/test/clases-archivadas-matriz.integracion.test.ts` (lista cerrada)
27. `backend/src/handlers/README.md` y `backend/src/adapters/README.md` (las rutas y el adaptador nuevos; cuentan como uno por ser la misma nota)

**No se toca:** `middleware/`, `adapters/auth`, `adapters/db/borrado-de-clase.ts` (01e), `infra/`, el frontend salvo la línea del C-4, toda otra `*.ataque`.

**Lista cerrada de pruebas normales que cambian (grep):**
- `backend/test/clases-archivadas-matriz.integracion.test.ts`, la tabla `TABLA` de ADM-1A09 (a) (`rg -n "const TABLA" backend/test/clases-archivadas-matriz.integracion.test.ts`): suma `GET` y `HEAD /api/clases/:claseId/sesiones-en-vivo` → `lectura`; `POST /api/clases/:claseId/sesiones-en-vivo`, `PUT` y `DELETE …/:sesionId` y `POST …/:sesionId/entrada` → `cerrada`.
- Ninguna otra: `rg -n "sesiones-en-vivo|sesionId|CLASE_POR_COMENZAR" backend frontend shared --glob "*.test.*"` → 0. **(Enmienda 1; N-01 y N-23: la afirmación era falsa para `sesionId` y faltaba E6; 01b queda sin SQL etiquetado y E6 no cambia; el parámetro pasa a `:sesionEnVivoId`. Ver §E1.7.)**

**C-n (texto literal):**
- **C-1** `backend/test/sesiones-y-cadena.ataque.test.ts`: antes de `it("bajo /api solo existen…` se agrega el comentario «// ENVIVO-01b, C-1 (§D-3, rutas 1 a 5): se agregan exactamente las 6 entradas de las sesiones en vivo de una clase: GET y HEAD de /api/clases/:claseId/sesiones-en-vivo; POST de la misma; PUT y DELETE de /api/clases/:claseId/sesiones-en-vivo/:sesionId; POST de /api/clases/:claseId/sesiones-en-vivo/:sesionId/entrada. Ninguna crea cuentas ni cambia roles y ninguna es pública.»; el título del `it` suma «, ENVIVO-01b» a la lista de encargos; y la lista ordenada suma, en su lugar alfabético, `"DELETE /api/clases/:claseId/sesiones-en-vivo/:sesionId"`, `"GET /api/clases/:claseId/sesiones-en-vivo"`, `"HEAD /api/clases/:claseId/sesiones-en-vivo"`, `"POST /api/clases/:claseId/sesiones-en-vivo"`, `"POST /api/clases/:claseId/sesiones-en-vivo/:sesionId/entrada"`, `"PUT /api/clases/:claseId/sesiones-en-vivo/:sesionId"`.
- **C-2** `backend/test/lecturas-fx-r1.ataque.test.ts:805`: la lista suma `"adapters/db/sesiones-en-vivo.ts:<n>"` con el comentario «// ENVIVO-01b, C-2 (§"Acceso a datos"): listarSesiones corre en la instantánea única (lee la fila del cursor). El conteo es del texto del archivo; el número lo declara el programador.», y el título del `it` cambia «veintinueve lecturas» por la cifra nueva con «, una de sesiones en vivo» en la enumeración.
- **C-3** `backend/test/lecturas-fx-r2.ataque.test.ts:988`: la lista suma `"sesionEnVivo"` con «// ENVIVO-01b, C-3 (§D-4): cancelar una clase en vivo borra su fila con Prisma.», y el título suma «sesiones en vivo» a la enumeración.
- **C-4** `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231`: `INVENTARIO` suma `"sesionId"` con «// ENVIVO-01b, C-4 (§"Cambios por capa", shared): el prefijo de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.».

**Vigiladas:** `clases-archivadas-r1.ataque.test.ts` ADM-T1A09 (recorre toda ruta con `:claseId`; las cinco nuevas deben dar 403 al ajeno, al restringido y al de cambio pendiente, y 401 sin token), `gestion-clases-autorizacion.integracion.test.ts` PR-2A24 (`RUTAS_PUBLICAS` sigue en 10), `movimientos-inscripcion.integracion.test.ts` PR-B16g, `recursos-autorizacion.integracion.test.ts` CL3-A18, las de migraciones anteriores (aplican hasta la suya), `higiene-de-pruebas`, `arquitectura-cuentas-r1`, `temas-01a-r1`, `temas-01a-r3`, `hilo-01c-r1`, `muro-c-r1`, `tareas-01b-r1`. Y la suite del frontend completa al cerrar (toca `shared/`).

**Inventarios:** (1) las pruebas que leen código: las 41 del backend, por su patrón contra `sesiones-en-vivo.ts`, `handlers/envivo/sesiones.ts`, `core/envivo/*` y `core/eventos/envivo.ts` (resultado: las cuatro de los C-n; las demás, restricciones de §D-R0); `frontend/src/lib/errores-ch3-r2.ataque.test.ts` por `shared/src/envivo.ts` (C-4). (2) Conducta por conteo de peticiones o de filas: `foros-01a-r1-archivada.ataque.test.ts:238` (`escrituras` = 10) cuenta solo escrituras del foro: no le afecta. (3) a (6): sin vistas en 01b.

### ENVIVO-01c · salas del administrador y «Próximas»
**(Enmienda 4: lo vigente de 01c está en §E4: "Se toca" (28), C-5 a C-8 y E6 con texto literal, inventarios, requisitos y pruebas VIVO-1C30 a VIVO-1C34.)**
**Se toca** (25): `shared/src/envivo.ts`, `shared/src/index.ts`; `backend/src/core/envivo/salas.ts` y su prueba; `backend/src/core/envivo/entrada.ts` y su prueba (variantes de sala); `backend/src/middleware/require-invitacion.ts` (nuevo), `middleware/index.ts`, `middleware/tipos.ts`, `middleware/guarda-de-rutas.ts`, `middleware/index.test.ts` (casos nuevos al final); `backend/src/adapters/db/salas.ts`, `adapters/db/proximas.ts`, `adapters/db/index.ts`; `backend/src/handlers/envivo/salas.ts`, `app.ts`; `backend/test/ayudas-envivo.ts`; `backend/test/envivo-salas.integracion.test.ts`, `envivo-salas-autorizacion.integracion.test.ts`, `envivo-proximas.integracion.test.ts`, `guarda-sala.integracion.test.ts` (nuevas); C-5 a C-8 (abajo).

**No se toca:** `adapters/auth`, `with-access.ts`, `require-membership.ts`, `require-ownership.ts`, `pertenencia.ts`, `rutas-publicas.ts`, toda otra `*.ataque`.

**Lista cerrada (Enmienda 1; N-01: entra E6 de `bloqueo-usuario.integracion.test.ts:696`, por `proximas.ts`; §E1.7):** antes decía «ninguna normal» (`rg -n "salaId|/admin/salas|envivo/proximas|requireInvitacion" backend frontend shared --glob "*.test.*"` → 0; `middleware/index.test.ts:55-56` afirma las dos marcas de hoy y no cambia).

**C-n:**
- **C-5** `sesiones-y-cadena.ataque.test.ts`: comentario «// ENVIVO-01c, C-5 (§D-3, rutas 6 a 12): se agregan exactamente las 10 entradas de las salas y «Próximas»: GET, HEAD y POST de /api/admin/salas; GET, HEAD, PUT y DELETE de /api/admin/salas/:salaId; POST de /api/envivo/salas/:salaId/entrada; GET y HEAD de /api/envivo/proximas. Ninguna crea cuentas ni cambia roles y ninguna es pública.»; el título suma «ENVIVO-01c»; la lista suma esas diez entradas en orden.
- **C-6** `lecturas-fx-r1.ataque.test.ts:805`: suma `"adapters/db/salas.ts:<n>"` («// ENVIVO-01c, C-6: listarSalas y leerSala corren en la instantánea única.») y actualiza la cifra del título.
- **C-7** `lecturas-fx-r2.ataque.test.ts:988`: suma `"invitacionDeSala"` («// ENVIVO-01c, C-7 (§D-4): editar una sala reemplaza sus invitaciones con deleteMany.») y el título suma «invitaciones de sala».
- **C-8** `frontend/src/lib/errores-ch3-r2.ataque.test.ts:231`: `INVENTARIO` suma `"salaId"` («// ENVIVO-01c, C-8: el prefijo de shared/src/envivo.ts.»).

**Vigiladas:** todas las de guarda (`guarda-ch-r1`, `-r2`, `-r3`, `guarda-r2`, `guarda-clase-r1`, `-r2`, `nombres-guarda-r3`, `sexto-paso-02a-r1`, `guarda-todas-las-rutas`, `middleware-orden`), `middleware/index.test.ts`, ADM-T1A09 (las rutas de sala no llevan `:claseId`), PR-2A24.

**Inventarios:** (1) las pruebas que leen `middleware/` (`guarda-clase-r1`/`-r2` corren ESLint; `higiene-de-pruebas` lee todo `src/`): restricciones de §D-R0, en especial ningún `.addHook(` en `require-invitacion.ts`. (2)–(6): sin vistas.

### ENVIVO-01d · grabaciones (espera PB-1 y §D-1)
**Se toca** (30, con PB-1 a): `shared/src/envivo.ts`, `shared/src/index.ts`; `core/envivo/grabaciones.ts` y su prueba; `core/eventos/envivo.ts` y su prueba; `core/archivos/objetos.ts` (un puerto **nuevo y separado**, `SubidaDeObjetos`, con `subirFlujo`; `AlmacenDeObjetos` y `ClienteDeObjetos` **no cambian**, porque los dobles de `adapters/storage/objetos-r1.ataque.test.ts` y `-r2` implementan esas interfaces y dejarían de compilar); `adapters/storage/index.ts` (`crearSubidaDeObjetos`) y `adapters/storage/objetos.test.ts` (casos nuevos al final); `adapters/live/bbb.ts` y `bbb.test.ts` (`abrirVideo`, `borrarGrabacion`); `adapters/queue/index.ts` (`programar`) y `colas.ts`; `adapters/db/grabaciones.ts`, `adapters/db/index.ts`; `handlers/envivo/grabaciones.ts`, `app.ts`; `workers/envivo.ts`, `worker.ts`; `backend/test/proveedor-de-aula-en-memoria.ts`, `backend/test/ayudas-envivo.ts`; `backend/test/envivo-grabaciones.integracion.test.ts`, `envivo-grabaciones-autorizacion.integracion.test.ts`, `worker-envivo.integracion.test.ts`; C-9 a C-12; `clases-archivadas-matriz.integracion.test.ts` (lista cerrada: rutas 13 y 14, `lectura`).

**No se toca:** `crearAlmacen`, `crearAlmacenDeObjetos`, `workers/objetos.ts`, `adapters/db/archivos.ts`, `adapters/db/copias-de-archivos.ts`, `middleware/`, toda otra `*.ataque`.

**C-n:** **C-9** `sesiones-y-cadena.ataque` (rutas 13 a 18: GET y HEAD de `/api/clases/:claseId/grabaciones`, POST de `…/grabaciones/:grabacionId/url`, GET y HEAD de `/api/admin/grabaciones` y de `/api/admin/grabaciones/uso`, DELETE de `/api/admin/grabaciones/:grabacionId`, POST de `…/:grabacionId/reintentar`; 9 entradas); **C-10** `lecturas-fx-r1` (`"adapters/db/grabaciones.ts:<n>"`); **C-11** `lecturas-fx-r2` (`"grabacion"`, borrar una grabación); **C-12** `errores-ch3-r2` (`"grabacionId"`). Con el mismo formato de comentario de C-1 a C-8.

**Vigiladas:** `adapters/storage/objetos-r1.ataque.test.ts` y `-r2` (las interfaces no cambian), `objetos-reintento-r2.ataque.test.ts`, `borrado-duplicado-r1`/`-r2`, `worker-r1`/`-r2`/`worker-03c-r1` (las colas de correo no cambian), `logs-*` (ninguna línea nueva lleva URL firmadas).

**Inventarios:** (1) además de las del backend, `arquitectura-cuentas-r1.ataque.test.ts:100` (los archivos nuevos de `workers/` y `core/eventos/`, sin `console.` ni `estadoPago`). (2) Conducta por conteo: las pruebas de `worker-consumidor` y `worker-correo-de-cuenta` usan colas propias (N-06): el consumidor nuevo se registra con sus colas como parámetro, como `registrarConsumidores`, para no competir.

### ENVIVO-01e · clases vinculadas, borrado con grabaciones y recursos compartidos (espera PB-2)
**Se toca** (27, con PB-2 a): `shared/src/envivo.ts`, `shared/src/clases.ts` (`conteoDeBorradoRespuestaSchema`), `shared/src/index.ts`; `core/envivo/vinculos.ts` y su prueba; `core/envivo/recursos-compartidos.ts` y su prueba (el tema de la copia por nombre, con `claveDeNombre`); `adapters/db/vinculos.ts`, `adapters/db/borrado-de-clase.ts`, `adapters/db/grabaciones.ts`, `adapters/db/publicaciones.ts` (las copias, dentro de `crearPublicacion` y solo para un material del bloque de aprendizaje de una clase con vinculadas), `adapters/db/index.ts`; `handlers/envivo/vinculos.ts`, `handlers/clases/gestion.ts` (pasa las dos colas nuevas al borrado), `handlers/clases/muro.ts` (encola `COPIAR_OBJETOS` y `MATERIAL_CREADO` de las copias en su callback), `app.ts`; `backend/test/envivo-vinculos.integracion.test.ts`, `envivo-vinculos-autorizacion.integracion.test.ts`, `envivo-borrado-de-clase.integracion.test.ts`, `envivo-recursos-compartidos.integracion.test.ts`; C-13 a C-16; listas cerradas (abajo).

**Lista cerrada (grep `rg -n "archivos: 1,|conteoDeBorradoRespuestaSchema.parse|calificaciones: \d+, archivos" backend/test frontend/src`):**
- `backend/test/borrado-de-clase.integracion.test.ts:213-219` (`toEqual` del conteo): suma `grabacionesQueSeBorran: 0, grabacionesQueSeConservan: 0`.
- `frontend/src/features/clases/clases-admin-01c.test.tsx:82`, `:504` y `:508` (los dobles del conteo): suman los dos campos con 0 (la frase del diálogo no cambia hasta 01i).
- `backend/test/clases-archivadas-matriz.integracion.test.ts` `TABLA`: `PUT /api/admin/clases/:claseId/vinculo` → `cerrada`; `DELETE` → `gestion`.

**C-n:** **C-13** `borrado-duplicado-r1.ataque.test.ts:251-257`: el `toEqual` suma `grabacionesQueSeBorran: 0,` y `grabacionesQueSeConservan: 0,` después de `archivos: 1,`, con «// ENVIVO-01e, C-13 (DH-10): el conteo distingue las grabaciones que se borran de las que se conservan; esta clase no tiene ninguna.»; **C-14** `sesiones-y-cadena.ataque` (rutas 19 a 21: GET y HEAD de `/api/admin/vinculos`, PUT y DELETE de `/api/admin/clases/:claseId/vinculo`; 4 entradas); **C-15** `lecturas-fx-r1` (`"adapters/db/vinculos.ts:<n>"`; `borrado-de-clase.ts` **sigue en 1**: el conteo nuevo va dentro de la misma lectura); **C-16** `lecturas-fx-r2` (`"claseVinculada"`, quitar un vínculo).

**Vigiladas:** las de borrado y duplicado de ADMIN-01 (`borrado-duplicado-*`, `borrado-de-clase`, `objetos-*`), las de recursos y muro de CLASES-03 (`recursos-clases03a-r1`/`-r2`, `muro-c-r1`/`-r2`, `lecturas-fx-r2:918`, que fija que solo `handlers/clases/muro.ts` llama a `listarPublicaciones` y `listarComentarios` con un argumento: 01e no los llama), las de foros que cuentan el borrado (`foros-admin-01`, `foros-01a-r1-tipo-y-validacion`, `foros-01b-r1-borrado-carreras`: usan `toMatchObject`, no les afecta). Suite del frontend completa al cerrar (toca `shared/`).

**Inventarios:** (3) mutaciones que cambian lo que muestra una vista: publicar un recurso de aprendizaje en una clase de origen cambia "Recursos" de sus vinculadas. En el navegador de quien publica (el admin), la caché de la vinculada se renueva al volver a abrirla (`staleTime` de `app/providers.tsx`); no se agrega invalidación en el frontend en este encargo (R-12).

### ENVIVO-01f · "Clases en vivo" de la clase (frontend)
**Se toca** (~28): `features/envivo/{types,data,lib,hooks}.ts`, `features/envivo/en-vivo-view.tsx`, `features/envivo/components/{formulario-sesion,fila-de-sesion,lista-de-sesiones}.tsx`; `components/en-vivo/{boton-entrar.tsx,hooks.ts,data.ts,types.ts}`; `services/envivoService.ts`; `app/router.tsx` (la ruta `en-vivo` en las tres perspectivas); `features/clases/components/encabezado-clase.tsx` y `features/clases/data.ts` (el enlace y su texto); `docs/DESIGN.md` (§7.35, primera parte, y la remisión de §7.16); pruebas nuevas (`features/envivo/en-vivo-01f.test.tsx`, `formulario-sesion-01f.test.tsx`, `entrar-01f.test.tsx`, `errores-01f.test.ts`, `caminos-01f.test.tsx`); C-n de `styles/clases-r1.ataque.test.ts` (V-06: de 99 a 99 + los `enEspera=` nuevos, con su fila en `fijos`); la lista cerrada que dé el repaso de arranque (las pruebas de `features/clases` que cuentan los enlaces del encabezado).

### ENVIVO-01g · grabaciones en Recursos y «Próximas clases en vivo» (frontend)
**Se toca** (~27): `features/clases/components/{bloque-de-grabaciones,reproductor-de-grabacion,proximas-clases-en-vivo}.tsx`, `features/clases/{hooks,data,types,lib}.ts`, `features/clases/recursos-view.tsx`, `inicio-estudiante-view.tsx`, `inicio-maestro-view.tsx`; `services/envivoService.ts`; `docs/DESIGN.md` (§7.35 y la remisión de §7.30); pruebas nuevas (`grabaciones-01g.test.tsx`, `reproductor-01g.test.tsx`, `proximas-01g.test.tsx`, `caminos-01g.test.tsx`); C-n de V-06; la lista cerrada del repaso (pruebas de Recursos que enumeran los `h2` de la vista; pruebas de los inicios que enumeran sus bloques).

### ENVIVO-01h · "En vivo" del administrador: salas (frontend)
**Se toca** (~28): `components/layout/data.ts` (destino «En vivo»), `app/router.tsx` (`/admin/en-vivo`, `…/salas`, `…/salas/nueva`, `…/salas/:salaId`), `features/envivo/{salas-view,sala-view}.tsx`, `features/envivo/components/{navegacion-en-vivo,lista-de-salas,formulario-sala,selector-de-invitados}.tsx`, `features/envivo/{hooks,data,types,lib}.ts`, `docs/DESIGN.md` (§7.35 y §7.4); pruebas nuevas (`salas-01h.test.tsx`, `sala-01h.test.tsx`, `invitados-01h.test.tsx`, `caminos-01h.test.tsx`); **lista cerrada** `components/layout/contenedor-rol.test.tsx:111-135` (siete enlaces: suma «En vivo» después de «Movimientos») y `:243`; **C-n** `app/marco-r1.ataque.test.tsx:345`, `app/registro-maestro-03b-r1.ataque.test.tsx:238-246`, `app/rutas-02c-r1.ataque.test.tsx:225-258` (suman «En vivo» y `/admin/en-vivo` en su lugar) y V-06.

### ENVIVO-01i · grabaciones y vínculos del administrador; conteo del borrado (frontend)
**Se toca** (~26): `app/router.tsx` (`…/grabaciones`, `…/vinculos`), `features/envivo/{grabaciones-admin-view,vinculos-view}.tsx`, `features/envivo/components/{tabla-de-grabaciones,uso-de-grabaciones,dialogo-borrar-grabacion,formulario-vinculo,tabla-de-vinculos}.tsx`, `features/envivo/{hooks,data,types,lib}.ts`, `features/clases/components/dialogo-borrar-clase.tsx` y `features/clases/lib.ts` (`consecuenciaDelBorrado` suma las grabaciones), `docs/DESIGN.md`; pruebas nuevas (`grabaciones-admin-01i.test.tsx`, `vinculos-01i.test.tsx`, `borrar-clase-01i.test.tsx`, `caminos-01i.test.tsx`); lista cerrada: `features/clases/clases-admin-01c.test.tsx` (las aserciones de la frase del conteo) y las que dé el repaso; C-n de V-06.

**Inventarios de 01f a 01i (lo que hoy se ve; el repaso de arranque los completa):**
1. **Las 48 pruebas que leen el código** (lista de §E12.2 del plan de FORO-01, con los mismos comandos): cambian por regla `styles/clases-r1.ataque` (V-06, cada subentrega) y, si una vista nueva pinta `ConClaseDeLaRuta` con un render prop de una línea, ninguna (lleva `key={claseId}`; `lib/estado-por-id-estatico-ch6.test.ts` CH6-A30 (a)); las demás son restricciones de §D-R0. La vista de una sala (`/admin/en-vivo/salas/:salaId`) lleva `key={salaId}` en su contenido (`CLAUDE.md` › Componentes); no entra a la lista (c) de CH6-A30, que es de las vistas de la clase.
2. **Conducta con la vista desmontada o por conteo:** «Entrar» con la vista desmontada: la pestaña ya abierta recibe el enlace igual (la persona la pidió) y no hay aviso; si falla, la pestaña se cierra y hay **un** aviso. Guardar o cancelar una sesión con la vista desmontada: avisa y no navega (regla de PA-1 de CHORE-06). Las pruebas que cuentan peticiones de las listas de `features/clases` (por ejemplo, las de `caminos` de Recursos) se repasan en 01g, porque el bloque de grabaciones suma una consulta a la vista.
3. **Mutaciones que cambian lo que muestra una vista nueva:** programar, editar, cancelar e iniciar ahora ⇒ `["envivo", "sesiones", claseId]` (las dos listas) y `["envivo", "proximas"]`; entrar como moderador ⇒ la sesión pasa a «abierta» (se marca vieja la lista de la clase); crear, editar y borrar una sala ⇒ `["envivo", "salas"]`, `["envivo", "sala", salaId]` y `["envivo", "proximas"]`; borrar o reintentar una grabación ⇒ `["envivo", "grabaciones"]` (las de toda clase y las del admin) y `["envivo", "uso"]`; vincular o quitar ⇒ `["envivo", "vinculos"]` y `["envivo", "grabaciones", "clase", vinculada]`; borrar una clase (de ADMIN-01) ⇒ además `["envivo"]` completo. Archivar o restaurar una clase (de ADMIN-01) ⇒ `["envivo", "sesiones", claseId]` y `["envivo", "proximas"]`: lo suma 01g en el gancho de archivar si ese archivo entra a "Se toca"; si no, PARADA y autorización (está en `features/clases`).
4. **Claves de caché nuevas:** las de §D-5, con el id canónico (minúsculas, el de la ruta) y siempre después de su segmento fijo; `momento` y `antiguedad` son segmentos fijos de valores cerrados.
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna escribe en la caché la respuesta de una mutación: todas se marcan viejas y se vuelven a pedir (sin regla de unión nueva). Las listas con «Ver más» (sesiones, salas, grabaciones, vínculos) unen sus páginas con `unirPaginasSinRepetidas`; la de sesiones y la de salas llevan cursor con posición (`cursorInicio`), como ADMIN-01.
6. **El foco cuando un control desaparece:** al cancelar una sesión o borrar una sala o una grabación, el foco va al mismo control de la fila vecina o a la fila y, sin vecinas, al encabezado de su lista (`h3` «Próximas», `h3` «Anteriores», `h2` «Salas», `h2` «Grabaciones»); si la sesión pasa a abierta por una recarga y desaparecen «Editar» y «Cancelar clase», el foco va a «Iniciar» de esa fila; si la clase pasa a solo lectura, al `h1` de la clase (§7.32); tras un `409 SESION_MODIFICADA`, al campo «Título»; tras un `404`, la fila sale con el aviso «Esa clase en vivo ya no existe.» y el foco al encabezado de su lista. Nunca a `<body>`. Avisos que se excluyen: los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (la persona ya salió de la página); en su lugar ve la pantalla a la que la llevó `apiClient`.

## Pruebas requeridas

Ninguna prueba llama al proveedor: todas usan `backend/test/proveedor-de-aula-en-memoria.ts` o un `fetch` falso. Toda prueba ejecuta al menos una aserción y una precondición faltante la hace fallar. Una prueba que vigila una guarda se comprueba quitando la guarda (mutación real, restaurada; en un archivo de "No se toca", con permiso: `AGENTS.md`, "Pruebas").

**Autorización de cada ruta (plantilla, en cada subentrega con rutas):** para cada ruta de §D-3: sin token 401; maestro con cambio de contraseña pendiente 403 `CAMBIO_DE_CONTRASENA_REQUERIDO`; alumno restringido 403 `ACCESO_RESTRINGIDO` (también inscrito o invitado); rol que la ruta no admite 403 `ROL_NO_PERMITIDO`; clase ajena o inexistente 403 `SIN_ACCESO_A_LA_CLASE` (o sala: `SIN_ACCESO_A_LA_SALA`), con el mismo cuerpo; clase archivada según la tabla de "Autorización"; y que **ningún cuerpo de respuesta** contiene `estadoPago`, `accesoRestringido`, `meetingId`, `recordId`, `clave`, `checksum` ni `BBB_SECRET`. Un caso por ruta y actor, con el id `VIVO-<sub>A<nn>`.

### 01a
- **VIVO-1A01** **(Enmienda 1; N-14: además, `BBB_URL=` y `BBB_SECRET=` vacías cuentan como ausentes y la API arranca.)** `config/env.ts`: `BBB_URL` sin `BBB_SECRET` y al revés fallan con un mensaje por variable, sin valores; las dos juntas pasan; `http://` en production falla; secreto de 15 caracteres falla; `BBB_CHECKSUM` fuera del enum falla; `ENVIVO_CUPO_POR_SALA` 1 y 301 fallan, 2 y 300 pasan; `GRABACION_TAMANO_MAXIMO_MB` 0 falla; ningún mensaje repite el valor (centinela).
- **VIVO-1A02** `config/envivo.ts`: sin `BBB_*`, `null`; con ellas, los valores por omisión (`sha256`, 50, 4096) y los dados.
- **VIVO-1A03** **(Enmienda 5: el espacio va como `+`; manda §E5.4.)** El `checksum` de `create` y de `join` contra un vector escrito en la prueba (calculado aparte, no con el código bajo prueba), en `sha1` y en `sha256`.
- **VIVO-1A04** **(Enmienda 5: el alfabeto de la consulta suma `+`; manda §E5.4.)** La URL de cada llamada es la misma con `BBB_URL` terminada en `/bigbluebutton`, `/bigbluebutton/`, `/bigbluebutton/api` y `/bigbluebutton/api/`; los valores con espacios, acentos, `&` y `=` se codifican igual en la consulta y en el `checksum`.
- **VIVO-1A05** `abrirSala` manda `meetingID`, `name`, `record=true`, `autoStartRecording=true`, `allowStartStopRecording=false`, `muteOnStart=true`, `webcamsOnlyForModerator=true` y `maxParticipants` (DH-02, DH-03, DH-04); es idempotente (un `duplicateWarning` es éxito).
- **VIVO-1A06** `enlaceDeEntrada` firma en local (el `fetch` falso no se llama): `role=MODERATOR` o `VIEWER`, `fullName`, `userID`, `meetingID`.
- **VIVO-1A07** `estadoDeLaSala`: `running` y `participantCount`; `notFound` ⇒ `{ abierta: false, participantes: 0 }`.
- **VIVO-1A08** Fallas: red caída, tiempo agotado (el `AbortSignal` de 5 s, con reloj o señal falsos), HTTP 500, XML ilegible y `returncode=FAILED` ⇒ `AppError` 503 `ENVIVO_NO_DISPONIBLE`; ni su mensaje ni sus propiedades contienen la URL, el secreto ni el `checksum`.
- **VIVO-1A09** `grabacionesPublicadas`: varias, una sola (sin arreglo), ninguna (`noRecordings`), entidades `&amp;` en las URL, `offset` y `limit`, y más de 50 `meetingID` en una llamada ⇒ error de programación.
- **VIVO-1A10** **(Enmienda 1; N-32: retirada; la verificación va a DEPLOY con su ruta.)** `verificarAvisoDeGrabacion`: HS256 válido ⇒ ids; otro secreto, `alg: none`, HS512, sin `record_id` o con números en lugar de texto ⇒ `null`, sin lanzar.
- **VIVO-1A11** `crearProveedorDeAula(null)`: toda operación lanza 503 `ENVIVO_NO_DISPONIBLE`.
- **VIVO-1A12** El doble en memoria cumple el contrato del puerto (registra llamadas; estado, fallas y grabaciones configurables).
- **VIVO-1A13** **(Enmienda 1; N-04: solo por ruta explícita, nunca recorriendo `infra/` ni la raíz; §E1.4.)** `envivo-sin-livekit.test.ts`: `livekit` no aparece en `infra/docker-compose.yml`, `infra/.env.example`, `eslint.config.mjs`, `backend/src` ni `frontend/src`; `infra/livekit/` no existe.
- **VIVO-1A15** **(Enmienda 1; N-15.)** `test/setup.ts` borra `BBB_URL` y `BBB_SECRET` heredadas antes de la suite (§E1.7).
- **VIVO-1A14** **(Enmienda 1; N-03: manda el texto de §E1.7.)** El script: `version` no firma; `crear` imprime un solo enlace y ningún otro `checksum`; ningún subcomando imprime el secreto (centinela en la configuración de la prueba); `video` hace un `GET` con `Range: bytes=0-1023` y rechaza un host distinto del de `BBB_URL`.

### 01b
- **VIVO-1B01** La migración, sobre una base con datos de FORO-01: las cinco tablas, el tipo, los cuatro `CHECK` (duración 14 y 301 fallan; una invitación con clase y persona, o con ninguna, falla; `lista` sin tamaño falla; una clase vinculada a sí misma falla), los índices parciales (en `pg_indexes`) y las FK (borrar una clase borra sus sesiones y sus referencias; borrar una sesión deja la grabación con `sesion_id` nulo).
- **VIVO-1B02** `validarSesion`: título vacío, de solo invisibles y de 121 caracteres; inicio pasado; `null` = ahora; 367 días; duración 14/15/300/301.
- **VIVO-1B03** `momentoDelAviso`: a 2 horas, `inicio − 15 min`; a 10 minutos, ahora.
- **VIVO-1B04** `decidirEdicion`: versión distinta ⇒ 409 `SESION_MODIFICADA`; abierta ⇒ 409 `SESION_YA_INICIADA`.
- **VIVO-1B05** **(Enmienda 3; O-01 y O-13: manda el texto de §E3.1, casos (a) a (g).)** `rolEnElAula`, `nombreEnElAula` («Administración») y `decidirEntradaDeAsistente` (no abierta ⇒ 409 no iniciada; 50 de 50 ⇒ 409 llena; 49 ⇒ `null`).
- **VIVO-1B06** Programar: 201; la fila; un trabajo `CLASE_POR_COMENZAR` con `startAfter` = inicio − 15 min y su id en `trabajo_id`; con el `INSERT` forzado a fallar, no queda trabajo (misma transacción).
- **VIVO-1B07** «Iniciar ahora» (`inicio: null`): inicio ≈ ahora (reloj fijo) y el trabajo inmediato.
- **VIVO-1B08** Editar el inicio cancela el trabajo viejo (`cancelled`) y crea otro con id nuevo en la misma transacción; editar solo el título no toca el trabajo; la versión sube.
- **VIVO-1B09** Cancelar: borra la fila y cancela su trabajo; una abierta ⇒ 409 `SESION_YA_INICIADA` sin borrar.
- **VIVO-1B10** Listas: próximas (ascendente) y pasadas (descendente), de 20 en 20, cursor con `cursorInicio`; cursor ajeno, sin posición o con posición distinta ⇒ `400 VALIDACION` «cursor: no es válido»; el alumno no recibe `version` y sus `puedeGestionar`/`puedeIniciar` son falsos.
- **VIVO-1B11** **(Enmienda 3; D-3 y `createTime`: manda §E3.1; el doble recibe `cupo` 50 y la entrada lleva el `createTime` de `abrirSala`.)** Entrada de un maestro: el doble recibe `abrirSala` con el `meetingId` de la fila y `maxParticipantes` 53; `abierta_en` queda puesto; `200 { url }` con rol moderador y su nombre; `Cache-Control: no-store`. El admin, moderador «Administración».
- **VIVO-1B12** **(Enmienda 3; O-01 y `createTime`: manda §E3.1, con el modo «creada, sin nadie dentro» del doble.)** Entrada de un alumno: no abierta ⇒ 409 sin llamar a `abrirSala`; llena ⇒ 409 `SALA_LLENA`; con lugar ⇒ 200 asistente.
- **VIVO-1B13** Proveedor caído o sin configurar ⇒ 503 `ENVIVO_NO_DISPONIBLE`, sin marcar `abierta_en`.
- **VIVO-1B14** **(Enmienda 1; N-09: suma cancelar la sesión con `abrirSala` retenido en el doble ⇒ `404 SESION_NO_ENCONTRADA` sin firmar.)** Una sesión de otra clase por la ruta de esta ⇒ 404 `SESION_NO_ENCONTRADA`, sin escribir ni encolar.
- **VIVO-1B15** Dos ediciones simultáneas con la misma versión: una 200 y otra 409 (en serie por `bloquearClase`; con `timeout` explícito).
- **VIVO-1B16** Logs: con el registro capturado, ninguna línea de programar, editar o entrar contiene el secreto de prueba, `checksum=` ni la URL de entrada.
- **VIVO-1B17** Validación en español (sin mensajes de zod en inglés) para cuerpos ausentes, tipos equivocados y campos de más.
- **VIVO-1B18 a 1B2x** Autorización de las rutas 1 a 5 (plantilla), incluida la clase archivada.

### 01c
- **VIVO-1C01** `validarInvitados` y `evaluarInvitacion` (directo, por clase activa como alumno y como maestro, por clase archivada ⇒ no, admin con y sin `roles`).
- **VIVO-1C02** El sexto paso: `/api/x/:salaId` sin `requireInvitacion` no arranca; con él, sí; `:salaId` junto a `:claseId` no arranca; `marcaDeLaCadena` da `"requireInvitacion"`.
- **VIVO-1C03** Crear sala: 201, invitaciones y trabajo; clases archivadas o inexistentes, personas inactivas o admin ⇒ `400 VALIDACION` sin escribir; sin invitados ⇒ 400; 51 clases ⇒ 400.
- **VIVO-1C04** Editar una sala reemplaza sus invitaciones y recrea el trabajo si cambia el inicio; versión; abierta ⇒ 409.
- **VIVO-1C05** **(Enmienda 1; N-10: una sala ya abierta ⇒ `409 SESION_YA_INICIADA` sin borrar.)** Borrar una sala: borra invitaciones y cancela el trabajo.
- **VIVO-1C06** Entrar a una sala: el admin modera; el invitado directo y el alumno de una clase invitada entran como asistentes si está abierta; el no invitado, el alumno de una clase invitada **archivada** y el id de una sesión de clase ⇒ 403 `SIN_ACCESO_A_LA_SALA` con el mismo cuerpo que una sala inexistente.
- **VIVO-1C07** «Próximas»: el alumno ve las de sus clases activas y las salas a las que lo invitaron (directo o por clase), hoy y 7 días, hasta 20, ascendente; no ve las de una clase archivada, de una clase ajena ni de una sala sin invitación; el maestro, las de sus clases.
- **VIVO-1C08** Las respuestas de salas no traen correo, estado de pago ni restricción de las personas invitadas.
- **VIVO-1C09 a 1C2x** Autorización de las rutas 6 a 12 (plantilla).

### 01d
- **VIVO-1D01** `core/envivo/grabaciones.ts`: clave, título, `esVideoAdmitido`, `decidirReintento`.
- **VIVO-1D02** Sondeo: con el doble, registra las publicadas de sesiones abiertas en 30 días, no las de 31; dos sondeos seguidos no duplican filas ni trabajos; una grabación de un `meetingID` que no es nuestro se ignora; sin proveedor configurado, termina con un `warn` y sin lanzar.
- **VIVO-1D03** **(Enmienda 1; N-11: también para una vinculada archivada.)** `GRABACION_LISTA`: copia con `subirFlujo` (doble), marca `lista` con tamaño y duración, crea las referencias de la clase **y de sus vinculadas** en una transacción, y encola `BORRAR_GRABACION_DEL_PROVEEDOR`; repetir el trabajo no duplica nada.
- **VIVO-1D04** **(Enmienda 1; N-05: suma redirección a otro host, al mismo host, tercer salto y respuesta sin `Content-Length`; §E1.8.)** El video: tipo que no es MP4, tamaño sobre el máximo (el flujo se corta, nada queda `lista`) y una URL de otro host ⇒ error que pg-boss reintenta; tras los reintentos, `fallida` y un `warn`.
- **VIVO-1D05** **(Enmienda 2; E-02: manda el texto de §E2.3, casos (a) a (c).)** La grabación se borra mientras se copia: el worker borra el objeto copiado y termina sin error.
- **VIVO-1D06** La sesión o su clase ya no existen: `lista` sin referencias.
- **VIVO-1D07** Lista de la clase: solo `lista`, de la más reciente a la más antigua, de 20 en 20; una de otra clase no aparece.
- **VIVO-1D08** URL: `inline` y `attachment` con `video/mp4`, 5 minutos; una grabación no ligada a la clase ⇒ 404 `GRABACION_NO_ENCONTRADA`.
- **VIVO-1D13** **(Enmienda 1; N-08.)** `GRABACION_LISTA` y el borrado definitivo de la misma clase a la vez: sin interbloqueo (§E1.8).
- **VIVO-1D14** **(Enmienda 1; N-06.)** Borrar y volver a sondear no crea nada; la lápida no aparece (§E1.5).
- **VIVO-1D09** **(Enmienda 1; N-06: «borrar» deja la lápida `borrada`, sin referencias, y encola también `BORRAR_GRABACION_DEL_PROVEEDOR`.)** Admin: lista con sus clases (una consulta para la página), filtro `mas-de-un-ano` con reloj fijo, uso (total, bytes, de más de un año), borrar sin `confirmar` ⇒ 409 `CONFIRMACION_REQUERIDA`, con él ⇒ 204, referencias fuera y `BORRAR_OBJETOS` con su clave; reintentar una `lista` ⇒ 409 `GRABACION_NO_FALLIDA`; una `fallida` ⇒ `pendiente` y un trabajo nuevo.
- **VIVO-1D10** `BORRAR_GRABACION_DEL_PROVEEDOR` llama a `borrarGrabacion` con el `recordId`; un error se reintenta.
- **VIVO-1D11** Ningún log del worker contiene la URL del video ni el secreto.
- **VIVO-1D12 a 1D2x** Autorización de las rutas 13 a 18 (plantilla); en una archivada, el maestro y el admin leen y reproducen y el alumno recibe 409, sin firmar nada.

### 01e
- **VIVO-1E01** `decidirVinculo`: la misma clase, origen que ya recibe, vinculada que ya es origen, origen archivada, origen inexistente.
- **VIVO-1E02** Vincular: la vinculada recibe las grabaciones que ya tenía el origen (un `INSERT … SELECT`); cambiar de origen conserva las de antes; quitar el vínculo conserva todo.
- **VIVO-1E03** Carrera: una grabación que se vuelve lista mientras se vincula llega a la vinculada (dos transacciones retenidas con `formadasDetrasDe`, `timeout` explícito).
- **VIVO-1E04** Borrar definitivamente una clase de origen con una grabación compartida y otra propia: la compartida se conserva en la vinculada (fila, referencia y objeto); la propia se borra y su clave va a `BORRAR_OBJETOS`; los `CLASE_POR_COMENZAR` de sus sesiones quedan cancelados; el conteo dice 1 y 1 antes del borrado.
- **VIVO-1E05** Borrar la vinculada no toca nada del origen.
- **VIVO-1E06** **(Enmienda 1; N-11: una vinculada archivada no recibe la copia.)** Recursos compartidos (PB-2 a): publicar un recurso de aprendizaje con adjunto en el origen crea la copia en cada vinculada, con `copia_de`, `COPIAR_OBJETOS` y `MATERIAL_CREADO` en la misma transacción; el tema por nombre y, sin él, "Sin tema"; un recurso del docente, un anuncio o un recurso en una clase sin vinculadas no copian nada; editar o borrar el original no toca la copia.
- **VIVO-1E07 a 1E1x** Autorización de las rutas 19 a 21 (plantilla), y la del conteo con los campos nuevos.

### 01f a 01i (frontend; ids `VIVO-1F…` a `VIVO-1I…`, con el router real de `app/router` y la configuración de TanStack Query de `app/providers.tsx`)
- **Estados de cada vista y bloque nuevo:** error → cargando → vacío → datos, con sus textos.
- **«Entrar» (01f, también en 01g y 01h):** abre la pestaña en el clic (`window.open` falso) y le asigna la URL; le quita `opener`; si la API falla, la cierra y hay **un** aviso traducido; dos clics seguidos ⇒ una sola petición (la guarda con ref, comprobada quitándola); con la vista desmontada, la pestaña recibe la URL y no hay aviso; si `window.open` devuelve `null` (bloqueado), la página navega a la URL en la misma pestaña.
- **Formularios (programar/editar sesión, sala, vínculo):** validación local con `ErrorDeCampo`; `409 SESION_MODIFICADA` ⇒ aviso, descarta lo escrito, recarga y foco a «Título»; `409 SESION_YA_INICIADA` ⇒ aviso y la fila sin «Editar» ni «Cancelar clase»; con la vista desmontada, avisa y no navega.
- **`VALIDACION` fuera de contrato** (por cada formulario: programar sesión, editar sesión, sala nueva, editar sala, vincular): (i) un campo que el formulario no pinta (`"version: …"`, `"cuerpo: …"`), (ii) un mensaje vacío o de solo espacios, (iii) un prefijo con ruta (`"invitados.claseIds.0: …"`, `"titulo.0: …"`), (iv) un campo que el formulario pinta solo en otro modo (en "programar", `version`; en "editar", el campo de «Iniciar ahora» si lo hay), y (v) un rechazo del servidor seguido de un envío que la validación local rechaza. En todos: un solo mensaje legible (un aviso o un `ErrorDeCampo`, nunca los dos ni ninguno), lo escrito se conserva y el botón sale de la espera. La traducción del módulo (`mensajeDeErrorEnVivo`) recorre `ENTRADAS_FUERA_DE_CONTRATO`.
- **Frases de recuperación** (abajo, en la matriz): un caso por camino.
- **El reproductor (01g, DH-09 a):** el video falla por vencimiento ⇒ pide otra URL y sigue en el mismo segundo; falla otra vez seguido ⇒ un aviso «No pudimos cargar la grabación. Inténtalo de nuevo.» y el botón «Ver grabación» vuelve; con la vista desmontada, no pide nada.
- **Densidad y material:** las pantallas del admin con `data-material="opaco"` y `data-densidad="densa"`; sus diálogos (§7.11), también.

## Matriz de avisos y recargas, VALIDACION fuera de contrato y frases de recuperación

**Matriz esperada** (el primer resumen del programador de cada subentrega de frontend la trae completa y el manager la contrasta; `AGENTS.md`, "Matriz de avisos y recargas"). Clases de error: **R** reemplaza la vista o el bloque, **D** redirige (`CODIGOS_QUE_REDIRIGE_EL_CLIENTE`: sin aviso), **409**, **5xx/red**.

| Vista | Disparador | R | 409 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| Clases en vivo (01f) | consulta de próximas / anteriores (primera carga) | el bloque de esa lista: «No pudimos cargar las clases en vivo.» (sin aviso); la otra lista sigue | `CLASE_ARCHIVADA` (alumno): la vista se reemplaza por el texto de §7.32 | igual que R | dos listas independientes: las cuatro combinaciones de fallo en la prueba (una, otra, las dos, ninguna) | — |
| ídem | recarga con datos | conserva y **un** aviso por fallo: «No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos.» | — | ídem | un solo aviso aunque fallen las dos | sin aviso |
| ídem | «Ver más» | la lista se queda, un aviso y el botón a la vista (DH-02 a de CHORE-06) | cursor vencido: la lista se reemplaza con la frase de recuperación, sin «Ver más» | ídem | — | — |
| ídem | programar / iniciar ahora / editar / cancelar | — | `SESION_MODIFICADA`: aviso, recarga, foco a «Título»; `SESION_YA_INICIADA`: aviso y recarga; `CLASE_ARCHIVADA`: la vista pasa a solo lectura | aviso traducido; lo escrito se conserva | la guarda con ref: una petición | avisa y no navega |
| ídem y «Próximas» (01g) y salas (01h) | «Entrar» / «Iniciar» | — | `CLASE_EN_VIVO_NO_INICIADA` o `SALA_LLENA`: un aviso con su texto, la pestaña se cierra | `ENVIVO_NO_DISPONIBLE`: un aviso, la pestaña se cierra | una petición | la pestaña recibe la URL; si falla, se cierra y hay un aviso |
| Bloque Grabaciones (01g) | consulta y «Ver más» | el bloque: «No pudimos cargar las grabaciones.»; el resto de Recursos sigue | cursor vencido: «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.» | ídem | con las listas de Recursos: el aviso de recarga es el de Recursos, uno solo (mismo identificador de §7.30) | sin aviso |
| ídem | «Ver grabación» / «Descargar» (URL) | — | `GRABACION_NO_ENCONTRADA` (404): la fila sale con «Esa grabación ya no existe.» y foco al `h2` | un aviso «No pudimos cargar la grabación. Inténtalo de nuevo.» | una petición | nada |
| Próximas (01g) | consulta | el bloque no se pinta (no es bloqueante para el inicio) y no hay aviso | — | ídem | — | — |
| Salas, Grabaciones, Vínculos (01h, 01i) | consultas | la tabla se reemplaza por su error | — | ídem | — | — |
| ídem | crear, editar, borrar sala; borrar o reintentar grabación; vincular, quitar | — | los de §D-3, cada uno con su aviso y recarga | aviso | una petición | avisa y no navega |

**`VALIDACION` fuera de contrato:** los cinco formularios de "Pruebas requeridas" (programar, editar sesión, sala nueva, editar sala, vincular), con los cinco casos cada uno. Función de traducción: `mensajeDeErrorEnVivo` y `mensajeDeConsultaEnVivo` en `features/envivo/lib.ts`, envoltorios de `lib/errores-de-api.ts` sobre `TRADUCCION_DE_ERRORES_ENVIVO` de `features/envivo/data.ts`; el bloque de grabaciones y «Próximas» (en `features/clases`) usan la traducción de `features/clases` con los códigos nuevos agregados a su `TraduccionDeErrores`, sin mostrar texto del servidor en consultas.

**Frases de recuperación** (un caso por camino, con el router real y la configuración de `app/providers.tsx`; en cada uno, la acción vuelve a pedir lo prometido, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece):
1. «Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.» (cursor vencido de las sesiones). Caminos: pulsar «Clases en vivo» del encabezado estando en ella (otra `location.key`; la página usa `useRecargarAlPulsarLaSeccion`); ir a «Avisos» y regresar antes del `staleTime`; saltar a «Clases en vivo» de otra clase y volver (la vista va con `key={claseId}`); atrás y adelante del historial.
2. «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.» Caminos: pulsar «Recursos» estando en ella; ir a otra sección y regresar; saltar a «Recursos» de otra clase y volver; atrás y adelante. La consulta de grabaciones entra en la política de recarga de Recursos (CHORE-06).
3. «… Inténtalo en unos minutos.» y «… Inténtalo de nuevo en unos minutos.» (`CLASE_EN_VIVO_NO_INICIADA`, `ENVIVO_NO_DISPONIBLE`, en avisos). Caminos: repetir «Entrar» en la misma fila (pide otra entrada; nunca se sirve una entrada guardada: la mutación no usa caché); «Entrar» desde «Próximas clases en vivo» del inicio; volver a abrir la página y pulsar «Entrar».
4. «No pudimos cargar la grabación. Inténtalo de nuevo.» Caminos: repetir «Ver grabación» (pide otra URL); «Descargar» (pide otra URL).
5. Las de las tablas del admin («Las salas cambiaron mientras las veías. Vuelve a abrir Salas para verlas completas.», y las equivalentes de Grabaciones y Clases vinculadas). Caminos: pulsar la opción del control segmentado estando en ella; pulsar «En vivo» de la barra; ir a «Movimientos» y regresar; atrás y adelante; en Grabaciones, también cambiar el filtro y volver.
- «Avisa a tu maestro.» y «Avisa a administración.» (`SALA_LLENA`) piden una acción fuera de la interfaz: no tienen camino que probar; el caso afirma que el texto es el de DH-04.

## Puntos de ataque para el Tester

1. **El secreto y la entrada:** buscar `BBB_SECRET`, `checksum=` y la URL de entrada en todo log, error, respuesta y archivo escrito (`backend/tmp/`), incluidos los errores del proveedor con mensajes que repiten la URL (doble que lanza con la URL en el mensaje).
2. **Entrada indebida:** alumno restringido, alumno de una clase archivada, maestro ajeno, cuenta inactiva con un token vivo, alumno dado de baja de la clase entre dos peticiones, `:sesionId` de otra clase o de una sala por la ruta de la clase, `:salaId` de una sesión de clase, mayúsculas en los ids.
3. **Rol en el aula:** que ningún campo del cuerpo ni de la consulta cambie el rol o el nombre; que el admin sea moderador solo donde la ruta lo nombra.
4. **Trabajos diferidos (regla 8):** editar el inicio dos veces seguidas, editar a una hora a menos de 15 minutos, cancelar con el trabajo ya corrido, borrar la clase con sesiones programadas; que nunca quede un trabajo vivo de una sesión que ya no existe o con `trabajo_id` distinto.
5. **Cupo:** carreras de varios alumnos con un lugar libre; moderador con la sala llena; cupo en los bordes.
6. **Cursor con posición:** editar el inicio de la fila del cursor entre dos páginas; posición en otro formato ISO (`Z` frente a `+00:00`); mezclar el cursor de próximas en pasadas.
7. **Grabaciones:** el mismo `recordID` por el sondeo dos veces a la vez; una grabación que se borra mientras se copia; video que miente su tamaño; host distinto; `Content-Type` falso; que una grabación de sala nunca aparezca en una clase; que una de otra clase no se firme por la ruta de esta.
8. **Vínculos y borrado:** cadenas (A←B y luego B←C, o C←A), vincular dos veces a la vez en sentidos contrarios (interbloqueo: el orden por id), borrar el origen con una grabación todavía `pendiente`, conteo frente a borrado con una grabación que se vuelve lista en medio.
9. **Recursos compartidos (PB-2 a):** publicar con un adjunto que todavía se copia; borrar el original mientras se copian los objetos de la copia; la copia en una vinculada archivada; el tema con nombres que solo difieren en acentos.
10. **Sexto paso de salas:** rutas registradas con `:salaId?`, `:salaId(regex)`, `:sala-:salaId` y comodines, como los ataques de `:claseId` de CLASES-a.
11. **Frontend:** «Entrar» con el bloqueador de ventanas, dos pestañas, la vista desmontada, `opener`; el reproductor con vencimientos seguidos; las frases de recuperación por cada camino; los `VALIDACION` fuera de contrato; el foco cuando una fila sale; la clase que pasa a archivada con el formulario abierto.

## Riesgos y desacuerdos

**(Enmienda 1: se suman R-16 a R-20 en §E1.11; R-05 se mitiga además con `createTime`, N-22.)**

| Id | Riesgo | Mitigación |
|---|---|---|
| R-01 | Aulas en Vivo no da el MP4 por la API, o lo da desde otro host | Las comprobaciones de §D-1 antes de 01d; PARADA y decisión del humano; lista de hosts admitidos por enmienda |
| R-02 | La versión del proveedor es anterior a 2.6 | Comprobación 1; PARADA |
| R-03 | El proveedor procesa la grabación en horas; el criterio del piloto pide menos de una hora | El sondeo cada 10 min no agrega demora; la del proveedor se mide en el piloto (DEPLOY) |
| R-04 | Copiar videos pasa tráfico por el servidor del worker (PB-1 a) | Una copia a la vez, flujo sin disco, límite de tamaño; DEPLOY dimensiona la red y el volumen |
| R-05 | Un enlace de entrada reenviado deja entrar a otra persona con el nombre de quien lo pidió mientras la sala está abierta | Se emite al pulsar, no se muestra, `no-store`; riesgo aceptado (inv. §4.4). BigBlueButton no ofrece enlaces de un solo uso por su API |
| R-06 | El plan gratuito tiene una sala y 30 usuarios: una segunda sala de prueba falla | No es defecto nuestro; las pruebas no lo tocan; en dev se prueba de a una sala |
| R-07 | Aulas en Vivo no publica términos ni privacidad y no dice dónde están sus servidores | Pregunta 22; requisito para producción, no para dev (aprobación del humano solo para desarrollo) |
| R-08 | Una grabación publicada después de 30 días no se registra sola | Plazo amplio; si pasa, se ve en el panel del proveedor y se resuelve a mano; el aviso de DEPLOY lo cubre |
| R-09 | Grabaciones que solo crecen (sin borrado automático) | Vista de uso y filtro de más de un año (RF-77); el tamaño del volumen y el aviso cerca del límite, en DEPLOY |
| R-10 | El `meetingID` se reutiliza al reabrir: BigBlueButton guarda varias grabaciones por sesión | Previsto (S-02): una fila por `recordID` |
| R-11 | `sesiones_en_vivo.creado_por` es `RESTRICT`: una prueba que borre usuarios antes que sus clases falla | Las ayudas de prueba borran clases antes que usuarios (como hoy); las salas las crea el admin sembrado |
| R-12 | Con PB-2 (a), editar o borrar un recurso en el origen no alcanza a la copia | Decisión explícita en PB-2; el admin edita cada una; propagar es un encargo propio si el colegio lo pide |
| R-13 | Entre los commits de 01b y 01f, las rutas existen sin pantalla; entre 01f y 01g, las grabaciones no se ven | Un solo PR al final (DH-16 a): `main` nunca tiene medio ENVIVO |
| R-14 | El reproductor renueva la URL al vencer (DH-09 a), con comportamientos distintos entre navegadores | Pruebas con eventos simulados; el punto 5 de la comprobación humana lo mira en el celular |
| R-15 | Una sala del admin invita una clase que luego se archiva: sus alumnos dejan de entrar | Es la regla de DH-07 (una archivada no invita); queda dicho en el texto de la sala |

**Desacuerdos con ESSENTIALS:** ninguno con la opción recomendada. Dos posibles, solo si el humano los elige: DH-09 (b) (vigencia larga de la URL de una grabación) y PB-1 (a) (la excepción a la regla 6, que ESSENTIALS "Archivos" y `AGENTS.md` regla 6 deben recoger al cierre con el texto de "Documentos a actualizar"). PB-1 (a) **sí** es una excepción a una regla que no se rompe: por eso es pregunta bloqueante y la decide el humano.

## Pasos de implementación

**(Enmienda 1; N-02 y N-03: entre los pasos 2 y 4, la comprobación 1 (`version`, `firma`) la corre el programador antes de 01b; en el paso 3, `crear` lo corre solo el humano, con la sala abierta 7 minutos o más. N-18: los documentos de 01a suman "Comandos" y `README.md` (§E1.10).)**

1. El humano responde PB-1, PB-2 y DH-01 a DH-18 (puede aprobar 01a a 01c antes de PB-1 y PB-2) y aprueba el plan por escrito (carril sensible). Con DH-15 (a), confirma la dependencia.
2. **01a.** El programador: `config/env.ts`, `config/envivo.ts` y sus pruebas → `core/envivo/proveedor.ts` → `adapters/live/` con sus pruebas (sin red) → el doble → el script y su prueba → retiro de LiveKit (`infra/`, `eslint.config.mjs`, `README.md`, `liveService.ts`) y `backend/.env.example` → `adapters/README.md` → `envivo-sin-livekit.test.ts`. `lint` y la suite de los módulos tocados de backend (PA-3) y `npx vitest run src/services` en frontend. El orquestador transcribe los documentos de transición. Tester, manager, commit.
3. **Comprobaciones (§D-1).** Con 01a en la rama: el programador corre `version` y `firma`; el humano corre (o autoriza correr) `crear` y entra a la sala desde su navegador 2 o 3 minutos; el programador corre `grabaciones` y `video` cuando el proveedor termine; escribe `comprobaciones.md`. Si algo falla, PARADA y decisión del humano.
4. **01b.** `shared/src/envivo.ts` → `core/envivo/sesiones.ts`, `entrada.ts`, `core/eventos/envivo.ts` con sus pruebas → `schema.prisma` y la migración con `--create-only` → **PARADA: el SQL al humano; con su confirmación escrita, `prisma migrate dev`** → `adapters/db/sesiones-en-vivo.ts` y `colas.ts` → `handlers/envivo/sesiones.ts` y `app.ts` → pruebas de integración → C-1 a C-4 y la lista cerrada. `build` de `shared`, suites de backend y frontend de lo tocado. Tester, manager (suites completas de los dos paquetes), commit.
5. **01c.** `shared` → `core/envivo/salas.ts` y `entrada.ts` → `middleware/` (sexto paso y guarda) con sus pruebas → `adapters/db/salas.ts` y `proximas.ts` → `handlers/envivo/salas.ts` → pruebas → C-5 a C-8. Tester, manager, commit.
6. **Enmienda de arranque de 01d** (arquitecto) con el resultado de §D-1 y PB-1; revisión del manager.
7. **01d.** `shared` → `core/envivo/grabaciones.ts`, `core/eventos/envivo.ts` → `core/archivos/objetos.ts` (puerto de subida) → `adapters/storage` (`crearSubidaDeObjetos`), `adapters/live` (`abrirVideo`, `borrarGrabacion`), `adapters/queue` (`programar`, colas) → `adapters/db/grabaciones.ts` → `handlers/envivo/grabaciones.ts` → `workers/envivo.ts` y `worker.ts` → pruebas → C-9 a C-12. Tester, manager, commit.
8. **01e** (con PB-2): `shared` (conteo) → `core/envivo/vinculos.ts` y `recursos-compartidos.ts` → `adapters/db/vinculos.ts`, `borrado-de-clase.ts`, `grabaciones.ts`, `publicaciones.ts` → `handlers/envivo/vinculos.ts`, `handlers/clases/gestion.ts`, `handlers/clases/muro.ts` → pruebas → C-13 a C-16 y listas cerradas. Tester, manager (dos paquetes), commit.
9. **Enmienda de arranque de 01f** (arquitecto: inventarios del árbol y textos para el humano) → **01f** → tester → manager → commit.
10. Igual para **01g**, **01h** y **01i**. `docs/DESIGN.md` se escribe en cada una con la autorización del humano.
11. Cierre: documentos (abajo, con autorización), `docs/ESTADO.md` (orquestador), comprobación humana (DH-17), un solo PR (DH-16).

## Documentos a actualizar al cierre

Los aplica el orquestador con la autorización del humano (los agentes proponen el texto; `docs/ESTADO.md` §4). Los de 01a van en el commit de 01a.

**Con 01a (transición de LiveKit; filas de `ESTADO.md` §3):**
- `AGENTS.md`, regla 1: «… `argon2`, `jose` o `livekit-server-sdk`.» → «… `argon2`, `jose` o `fast-xml-parser`.» (o sin la última, si DH-15 b). "Comandos": «`docker compose up -d     # PostgreSQL y MinIO; también levanta el LiveKit de desarrollo, que ya no se usa y retira ENVIVO`» → «`docker compose up -d     # PostgreSQL y MinIO`». "Estructura": «`infra/         docker-compose, Caddyfile, respaldos (y livekit/, sin uso hasta que ENVIVO lo retire)`» → «`infra/         docker-compose, Caddyfile, respaldos`».
- `CLAUDE.md`: la viñeta de `/infra` sin la frase de `livekit`; `services/liveService.ts` sale de "Ubicaciones compartidas"; `adapters/` dice «live (BigBlueButton por su API)».
- `docs/ARCHITECTURE-ESSENTIALS.md`: "Capas" con la misma lista de la regla 1; "Clases en vivo", la tercera viñeta termina en «…sin llamar al proveedor.» (sale «El servicio `livekit`… lo retira ENVIVO»).
- `docs/ARCHITECTURE.md`: §4 "Contenedores" sin `livekit`; §5 la lista de librerías; §12 "Desarrollo" sin la frase de `infra/livekit/`.
- `.claude/agents/tester.md:84`: `livekit-server-sdk` → `fast-xml-parser` (si DH-15 a).
- `docs/ESTADO.md` §5: la nota del servicio `livekit` dice que se retiró en ENVIVO-01a.

**Al cierre de ENVIVO (texto propuesto; el arquitecto lo ajusta en la enmienda de cierre con lo que decidas):**
- `docs/PRD.md`: RF-41, la marca de pendiente → «La grabación es automática y el maestro no la controla (ENVIVO-01, DH-02).» (o lo elegido); RF-63, «Un bloque de grabaciones se definirá cuando se planee ENVIVO» → «El tercer bloque, "Grabaciones", muestra las grabaciones de la clase y las que recibe de su clase de origen (ENVIVO-01, DH-08).»; RF-75, RF-76 y RF-77 sin «Pendiente por confirmar», con lo decidido (DH-05, DH-12, PB-2, DH-10, DH-11); RNF-06 con el cupo de DH-04; RN-12, la cuarta viñeta con lo de DH-10 y PB-2; §6, las vistas de ENVIVO contadas; §11, las preguntas 19 a 21 «Resueltas el <fecha>» y la 20 con DH-01 a DH-04; la 22 sigue abierta en lo de producción.
- `docs/ARCHITECTURE-ESSENTIALS.md`: "Tablas" (las cinco nuevas, fuera de "Previsto"); "Eventos" (`SONDEAR_GRABACIONES`, `GRABACION_LISTA_FALLIDO`, `BORRAR_GRABACION_DEL_PROVEEDOR`); "Autorización" (el sexto paso `requireInvitacion` de las salas); "Archivos" (la excepción de PB-1 (a), si se elige: «Las grabaciones del proveedor las copia el worker en flujo, sin disco ni API: única excepción a esta regla (PB-1 de ENVIVO-01, decisión del humano)»); "Clases en vivo" (lo de "Abierto" pasa a decidido).
- `AGENTS.md`, regla 6, con la excepción de PB-1 (a), si se elige.
- `docs/ARCHITECTURE.md`: §7 fila `envivo` con las rutas reales; §8 las colas; §10 `CLASE_POR_COMENZAR` hecho; §11 punto 10 con la clave `grabaciones/{grabacionId}.mp4`; §12 completa; §14 modelo de datos; §18 lo que queda para DEPLOY; una decisión nueva D-34 con PB-1, PB-2 y DH-10.
- `CLAUDE.md`: la fila del módulo `envivo` (la página de la clase, las salas, grabaciones y vínculos del admin) y las ubicaciones nuevas (`components/en-vivo/`, `services/envivoService.ts`).
- `docs/DESIGN.md`: §7.35 (cada subentrega de frontend) y sus remisiones.
- `backend/src/handlers/README.md` y `adapters/README.md`: cada subentrega.
- `docs/ESTADO.md` §3, filas nuevas con destino DEPLOY: la ruta del aviso de grabación lista con su lector de formularios (DH-14); la cuenta del colegio, `BBB_URL` y `BBB_SECRET` en el servidor y **la aprobación de producción del proveedor (pendiente: gasto del cliente y cuenta a nombre del colegio)**; el volumen y el tráfico de las copias (R-04, R-09); `BBB_*` en la lista de verificación (DH-18); la grabación de punta a punta. Con destino NOTIFICACIONES: el consumidor de `CLASE_POR_COMENZAR`. Con destino propio: el calendario (DH-13), externos en salas (DH-05 d), propagar ediciones de recursos compartidos (R-12). Se cierran las filas de DOCS-05 con destino ENVIVO.

## Comprobación humana

**(Enmienda 1; N-16: historial. La vigente es §E1.9, ejecutable en local; el teléfono con datos móviles va a la prueba piloto de DEPLOY.)**

DH-17 (a): en la misma sesión, primero los 7 puntos de FORO-01 tal cual (`docs/trabajo/FORO-01-actividad-tipo-foro/revision.md`, "Revisión final — FORO-01e y cierre de FORO-01 (2026-11-17)", punto 11), y después estos 7 de ENVIVO. Máximo 10 minutos cada lista. Necesita la cuenta de prueba (`BBB_*` ya en `backend/.env`), la API, el worker y Vite en marcha, una clase con un maestro y un alumno, y un teléfono. Lo abre el humano; ningún agente.

1. **Maestro, escritorio:** en una clase, «Clases en vivo» → «Iniciar ahora»: se abre una pestaña con el aula de BigBlueButton, con su nombre y como moderador; habla y comparte pantalla un minuto.
2. **Alumno, teléfono con datos móviles:** desde «Próximas clases en vivo» del inicio, «Entrar»: entra sin instalar nada, con su nombre, como asistente y con el micrófono apagado; ve la pantalla del maestro. (Antes de que el maestro inicie, «Entrar» dice «Tu maestro todavía no inicia esta clase en vivo…».)
3. **Al terminar** (el maestro cierra la sala): en menos de una hora, la grabación aparece en «Recursos» › «Grabaciones» de la clase (el sondeo corre cada 10 minutos; el tiempo restante es del proveedor).
4. **Alumno, escritorio:** «Ver grabación» se reproduce; adelantar después de 6 minutos sigue reproduciendo (la URL se renovó).
5. **Alumno, teléfono:** el bloque «Grabaciones» y el reproductor caben a 360 px y la grabación se ve.
6. **Admin:** en «En vivo» › «Clases vinculadas», vincula una segunda clase a la primera: la grabación aparece en «Recursos» de la segunda. En «Grabaciones» ve el espacio ocupado.
7. **Admin, con el teclado:** crea una sala invitando a la segunda clase, la inicia; el alumno de esa clase entra desde su inicio. Al borrar la sala, el foco queda en un lugar visible.

**No verificado por decisión del humano, cubierto por pruebas automáticas:** cupo y sala llena, clase archivada, cursores y frases de recuperación, `VALIDACION` fuera de contrato, borrar una grabación y el borrado definitivo de una clase con grabaciones, recursos compartidos, el aviso de grabación lista (DEPLOY), el contraste (pruebas de tokens).
