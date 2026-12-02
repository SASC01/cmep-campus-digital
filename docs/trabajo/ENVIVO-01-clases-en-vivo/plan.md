# Plan — ENVIVO-01 · clases en vivo con BigBlueButton
Estado: **LISTO para 01g2c (Enmienda de arranque de 01g2c, 2026-12-01: §E-01g2c; la comprobación humana de 01g2b falló en los puntos 5 y 6 en Chromium; base `01516fd`; solo `frontend/` y `docs/DESIGN.md`, sin `backend/`, `shared/` ni migración, sin PARADA; 7 archivos tras la corrección (antes 8), sin C-n y con la lista cerrada vacía; DH-48 y DH-49, sobre los dos menores, no bloquean y el plan está escrito con la (a) de cada una; corregida con M-01, M-02 y N-01 a N-06 de la revisión del manager, §E-01g2c.R: el sostén dura hasta que la persona actúa, sin fin por la carga, y sobrevive a `StrictMode`); 01g2b cerrada (`01516fd`). Antes: LISTO para 01g2b (Enmienda de arranque de 01g2b, 2026-12-01: §E-01g2b; correcciones de la comprobación humana de 01g2; base: el commit de 01e2; solo `frontend/`, `docs/DESIGN.md` y `CLAUDE.md`, sin `backend/`, `shared/` ni migración, sin PARADA; 11 archivos, sin C-n y con la lista cerrada vacía; arranca con DH-44 a DH-47 decididas en (a) y GR-19 y GR-20 aprobados; sin decisiones pendientes; corregida con M-01 y N-01 a N-03 de la revisión del manager, §E-01g2b.R; PARADA del programador del 2026-12-01 por ATQ-CH4-33 resuelta en §E-01g2b.P: la marca de `usePantallaCompleta` guarda el `iframe` (`iframeEnPantallaCompletaRef`), sin C-n, y la unión de la selección es 98). 01e2 sigue LISTO, aprobada por el humano (plan `fe10162c…6796`, RC-01 tal cual y DH-43 (a)) y en implementación, con la PARADA del programador del 2026-12-01 resuelta en §E-01e2.P (VIVO-1E15 (c) dependía de las estadísticas; "Se toca" 11 y la lista cerrada con ese caso; sin código de producción ni decisión del humano; corregida con M-01 de la verificación: la comprobación del plan no depende del orden, del método de unión ni del de acceso, y R-41 sale; y con M-02: la llave se exige solo donde `g` lleva condición de índice, con la tabla de las formas; T-48 de la ronda 1 del tester, duplicar una vinculada mientras su origen publica, corregido en §E-01e2.T: la toma de la publicación pasa a `FOR NO KEY UPDATE`, sin tocar ADMIN-01 ni pedir decisión del humano, con C-49 para el tester); 01g2b arranca después de su commit. Orden: 01e2 → 01g2b → 01i → 01d2 → Enmienda 10 → adaptador del MP4. Antes: LISTO para 01e2 (Enmienda de arranque de 01e2, 2026-12-01: §E-01e2; base `523c16d`; solo `backend/`, sin `shared/`, `frontend/` ni migración, sin PARADA; 10 archivos, sin C-n y con la lista cerrada vacía; arranca con DH-43 y el texto RC-01 por decidir, el plan escrito con DH-43 (a); corregida con M-01 y N-01 a N-05 de la revisión del manager, §E-01e2.R); 01e cerrada (`523c16d`). Antes: LISTO para 01e (Enmienda de arranque de 01e, 2026-12-01: §E-01e; base `e615c70`; servidor y `shared/`, sin migración ni PARADA; 30 archivos; los recursos compartidos (PB-2 a) pasan a 01e2, por conteo; arranca con DH-39 a DH-41 decididas; la corrección por T-47 de la ronda 1 suma DH-42, §E-01e.3 y los textos VC-01 y VC-02 aprobados, §E-01e.9); 01g2 cerrada (`e615c70`; su comprobación humana sigue pendiente del humano). Antes: LISTO para 01g2 (Enmienda de arranque de 01g2, 2026-11-30: §E-01g2; base `2d0cb34`; solo `frontend/` y `docs/DESIGN.md`, sin `backend/`, `shared/` ni migración, sin PARADA; arranca con DH-33 a DH-38 decididas y los textos GR-01 a GR-18 aprobados en bloque, §E-01g2.8); 01d cerrada (`2d0cb34`). Antes: LISTO para 01d (Enmienda de arranque de 01d, 2026-11-30: §E-01d; rama `feat/envivo-02-grabaciones-y-recurrentes` desde `9271877`; orden 01d → 01g2 → 01e → 01i confirmado, sin PARADA; arranca con DH-27 a DH-32 decididas y D-01 aprobado; la PARADA-1 solo si DH-29 es a, y su migración no es de 01d); 01a a 01h2 fusionadas en `main` (PR #41). Antes: LISTO para 01h2 (Enmienda 9, 2026-11-26, corregida con M-01, N-01 y N-02 del manager: §E9, correcciones de la comprobación humana antes del PR; arranca con DH-24, DH-25 y DH-26 decididas, §E9.7; sin PARADA ni textos nuevos); 01h cerrada (`b4e0493`, `2e6f273`). Antes: LISTO para 01h (Enmienda 8, 2026-11-25: §E8; arranca con la aprobación en bloque de S-01 a S-30 y las decisiones DH-21 a DH-23, §E8.8; sin PARADA); 01g1 cerrada (`9ddd0e8`). Grabaciones (§E8.9, decisión del humano del 2026-11-25): 01d, 01e, 01g2 e 01i ya no esperan al proveedor y van después de 01h, con su enmienda de arranque; sin PARADA. Antes: LISTO para 01g1 (Enmienda 7, 2026-11-25: §E7) y 01h; 01f cerrada (`75dc22e`). Antes: LISTO para 01f (§E6.B escrita y corregida con K-01 a K-09), 01g1 y 01h; 01d, 01e, 01g2 y 01i EN ESPERA del proveedor (PARADA de §D-1: la API no lista el MP4; decisiones del humano sobre grabaciones en §E6.8). Enmienda 6 (2026-11-24)**: 01c2 cerrada (`c4b0c03`); comprobación 2 pasa, comprobación 3 no (PARADA; el humano pregunta al proveedor); §E6 manda en lo que toca. Antes: **LISTO, Enmienda 5 (2026-11-23)**: 01c cerrada (`3b70f0f`); la corrección ENVIVO-01c2 (§E5) va antes de 01d; §E5 manda en lo que toca. Antes: **LISTO, Enmienda 4 (2026-11-23)**: 01b cerrada (`601332e`); 01c lista con §E4, que manda sobre §E3, §E2 y §E1 en lo de 01c. Antes: **LISTO, Enmienda 3 (2026-11-18)**: aprobado por escrito por el humano el 2026-11-17 (PB-1 a, PB-2 a y las DH en a); 01a cerrada (`fff958a`); 01b lista con §E3, que manda sobre §E2 y §E1; 01d condicionada a las comprobaciones 2 y 3 (PARADA si fallan). Antes: **BLOQUEADO (parcial), Enmienda 2 (2026-11-17)** (§E2 manda sobre §E1); antes, Enmienda 1 (2026-11-17) sobre la revisión del manager; lo vigente para la aprobación está en §E1.1 a §E1.3. Antes (versión original): ENVIVO-01a, 01b y 01c están **LISTOS** y pueden aprobarse y arrancar ya. ENVIVO-01d espera **PB-1** y el resultado de las tres comprobaciones (§D-1); ENVIVO-01e espera **PB-2**. Las subentregas de frontend (01f a 01i) dependen de las de backend y llevan una enmienda corta de arranque (§D-R0). Las DH-01 a DH-18 traen una opción por omisión y no bloquean: el plan está escrito con la recomendada.
Carril: **sensible** (migración de Prisma en 01b; `middleware/` en 01c, por el sexto paso de las salas; `infra/` en 01a, por el retiro de LiveKit; restricción de acceso: el alumno restringido no obtiene entrada ni grabaciones). Aprobación **explícita y por escrito** del humano.
Requisitos: RF-20 y RF-22 (en parte, abajo), RF-23, RF-40, RF-41, RF-42 (en parte), RF-63 (el bloque de grabaciones), RF-75, RF-76, RF-77; RN-03 (alumno restringido), RN-10 (clase archivada y borrado definitivo), RN-12; RNF-06, RNF-09, RNF-10; PRD §6 (vistas "Desde DOCS-05"); PRD §11, preguntas 7, 9 y 18 a 22 (las que cierra este plan, en "Preguntas bloqueantes" y "Decisiones para el humano").

Rama: `feat/envivo-01-clases-en-vivo`, creada desde `main` = **`21de3c3`** (merge de FORO-01, PR #40). Base de "No se toca": **`21de3c3`**, fuera de los paquetes y, dentro de ellos, para 01a; para las siguientes, dentro de los paquetes, el commit de la subentrega anterior (`AGENTS.md`, "Commits y cierre de subentregas"). El plan se leyó contra el árbol de `d03368b`; los paquetes no cambiaron entre `d03368b` y `21de3c3` (dato del orquestador). `docs/trabajo/DEPLOY-investigacion-vps.md` es del humano y `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md` es del orquestador: este plan no los toca.

**Proveedor (regla 11), aprobación escrita del humano, literal:** "Apruebo Aulas en Vivo como proveedor alojado de BigBlueButton para desarrollo, con su plan gratuito. Para producción siguen pendientes la aprobación del gasto por el cliente y la cuenta a nombre del colegio; no la doy por aprobada." Así, en este plan Aulas en Vivo está aprobado **solo para desarrollo**. Nada del plan da por aprobada la producción ni propone pasos contra `prod`: la cuenta del colegio, su URL y su secreto en el servidor, el aviso de grabación lista conectado a la URL pública y la grabación de punta a punta son de DEPLOY, como pendientes (§"Documentos a actualizar", fila de `ESTADO.md` §3). `BBB_URL` y `BBB_SECRET` de la cuenta de prueba ya están en `backend/.env`, puestos por el humano; ningún agente los lee, los pide ni los escribe.

Prefijo de los ids de las pruebas: **`VIVO-`** (las del programador, `VIVO-1A01`…; las del tester, `ATQ-VIVO-…`). `rg "\b(ENV|VIVO|EV1)-[0-9A-Z]" backend frontend shared` no da ninguna coincidencia hoy.

Entrada de diseño aprobada: `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` (citada como "inv. §n"). Decisiones que este plan no reabre: BigBlueButton por su API con un proveedor alojado detrás de `adapters/live` (D-33); LiveKit descartado y retirado en la primera subentrega (DH-03 a de DOCS-05); las grabaciones se copian a nuestro almacenamiento y quedan ligadas a su clase; nada se borra automáticamente y solo el administrador borra grabaciones; la clase vinculada recibe las grabaciones en cuanto están listas; en `dev` no hay URL pública y las grabaciones se recuperan por sondeo; la plataforma sale sin NOTIFICACIONES; fuera de `prod` no sale un correo real y las pruebas nunca llaman al proveedor.

## §E-01g2c. Enmienda de arranque de 01g2c (2026-12-01): «Ir a Recursos» sostiene «Grabaciones» a la vista
Rama `feat/envivo-02-grabaciones-y-recurrentes`. Base de "No se toca": **`01516fd`** (01g2b).

Fuentes:
- `aprobacion.md`, "Commit de 01g2b y resultado de su comprobación humana": pasan 1, 2, 3 y 7; fallan 5 y 6, en Chromium; el 4 queda sin verificar;
- §E-01g2b (.3, C1; R-37 y R-38; .P);
- el código de `01516fd`:
  - `features/clases/hooks.ts` (`useIrAGrabacionesAlLlegar` y `usePantallaCompleta`);
  - `components/bloque-de-grabaciones.tsx` y `components/reproductor-de-grabacion.tsx`;
  - `recursos-view.tsx` y las consultas de Recursos (`claveTemasDeLaSeccion`, `claveRecursos` y `claveGrabacionesDeClase`);
  - `components/layout/contenedor-rol.tsx` y `barra-navegacion.tsx`;
  - el router.

**§E-01g2c manda sobre §E-01g2b en lo que toca:**
- §E-01g2b.3, la viñeta «Mientras carga lo de arriba»;
- R-37 y R-38;
- el manejador y la salida de la pantalla completa de §E-01g2b.2, solo en lo que se suelta la guarda.

No escribe la de 01i, la de 01d2 ni la Enmienda 10. Las búsquedas llevan la exclusión de §E1.4.

**El alcance:** solo `frontend/` y `docs/DESIGN.md`. Sin `backend/`, `shared/`, migración ni Docker. **Carril normal** (es conducta: foco, desplazamiento y escuchas).

**El estado: LISTO.** Las dos decisiones del humano (DH-48 y DH-49, sobre los dos menores) no bloquean: el plan está escrito con la recomendada de cada una.

**Sin corte:** "Se toca" son **7 archivos** (§E-01g2c.5; antes 8, M-01).

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | El diagnóstico de los cuatro síntomas: llegar, F5 y «atrás», y el teléfono | §E-01g2c.1 |
| 2 | El remedio: la llegada sostiene el `h2` arriba hasta que termina; el margen; el movimiento | §E-01g2c.2 |
| 3 | Los dos menores: la guarda de la pantalla completa y el atributo duplicado | §E-01g2c.3 |
| 4 | Qué prueban las pruebas automáticas y qué mira la comprobación humana | §E-01g2c.4 |
| 5 | "Se toca", "No se toca", lista cerrada, C-n, inventarios, matriz, selección y documentos | §E-01g2c.5 |
| 6 | Pruebas `VIVO-1G2C-01` a `VIVO-1G2C-10`, pasos y lo que va a `ESTADO.md` | §E-01g2c.6 |
| 7 | Para el humano: DH-48 y DH-49 | §E-01g2c.7 |
| R | Corrección de la revisión del manager: M-01 (sin fin por la carga), M-02 (`StrictMode`) y N-01 a N-06 | §E-01g2c.R |

### §E-01g2c.1. Diagnóstico (contra el código de `01516fd`)
**Lo que hay hoy:**
- `useIrAGrabacionesAlLlegar` (`hooks.ts:2399-2407`), en un efecto, la primera vez que ve cada objeto `location`, llama una sola vez a `encabezadoRef.current?.focus()`.
- **No hay `ScrollRestoration`** de React Router ni ningún restablecimiento propio del desplazamiento (`rg "ScrollRestoration|scrollTo\(|scrollRestoration" frontend/src` no da nada). Así que el navegador conserva su `history.scrollRestoration = "auto"`.
- La página se desplaza en la ventana: `contenedor-rol.tsx:35` (`min-h-svh p-4 pb-24 …`) no tiene un contenedor propio con desplazamiento.
- Por debajo de 768 px, la barra de navegación es fija abajo: `bottom-4 h-16`, unos 80 px desde el borde (`barra-navegacion.tsx:33`). La página reserva 96 px abajo (`pb-24`). La barra superior no es fija.

**Los síntomas:**
1. **Llegar con «Ir a Recursos» (1024×768 y 1280×800).**
   - `focus()` desplaza la página **una sola vez**, con la regla del navegador para el foco: lo mínimo para que el elemento se vea. Lo hace en el momento del efecto, cuando las listas de recursos de arriba todavía cargan: `scrollHeight` 1454 y el `h2` visible en top 526.
   - Un segundo después llegan los temas y los recursos de los dos bloques de arriba, crecen (`scrollHeight` 1790), y el `h2` baja a 781, fuera de la ventana, con `scrollY` igual (686).
   - **El anclaje de desplazamiento de Chromium no lo evita, y R-37 se equivocaba al esperarlo:** el anclaje fija el primer nodo visible cerca del borde de arriba de la ventana, no el elemento enfocado. Lo que crece está debajo de ese ancla y encima del `h2`, así que el `h2` baja.
   - El foco sí queda en el `h2`, y Tab sigue bien.
2. **F5 en esa página:** la recarga crea un router nuevo y es una llegada nueva (§E-01g2b.3). La secuencia es la misma de 1: un `focus()` temprano y las listas que crecen después. La restauración del navegador al recargar actúa al cargar el documento, con la página todavía corta, así que no cambia el resultado. Mismas cifras (781 de 768).
3. **«Atrás» desde Avisos:**
   - con `scrollRestoration = "auto"`, el navegador restaura en la entrada de Recursos el desplazamiento que guardó, pero lo restaura **al cambiar de entrada**, con la página de Recursos recién montada y corta, así que lo recorta (`scrollY` 87);
   - en esa página corta, el `focus()` de la llegada ve el `h2` cerca y apenas desplaza;
   - después llegan las listas (desde la caché o desde la red) y el `h2` termina en 1380, muy lejos.
   - El orden entre la restauración y el efecto no es fijo: depende de cuándo React confirma frente a cuándo el navegador restaura. Por eso un solo `focus()` no puede ser determinista.
4. **El teléfono (360 px):** `focus()` deja el `h2` justo dentro de la ventana, por su borde de abajo (top 633), y la barra fija (top 660) tapa la fila de la grabación que sigue. No es un problema de carga: es el desplazamiento mínimo del foco contra una barra fija.

**La causa común:** una sola acción temprana (`focus()`), con desplazamiento mínimo, en una página que sigue creciendo por encima del destino y que el navegador puede volver a mover. Lo que el humano aprobó en DH-46 («con la página desplazada hasta ella y el foco en su título», también con «atrás» y al recargar) **sí se puede cumplir**: hay que sostener el destino mientras la página se acomoda, y dejar de hacerlo en cuanto la persona actúe (§E-01g2c.2; corregido por M-01: el fin lo pone la persona, no la carga).

### §E-01g2c.2. El remedio
**(i) Recomendada: la llegada sostiene el `h2` arriba hasta que la persona actúa.** **(Corregida por M-01 y M-02 de la revisión, §E-01g2c.R: ya no hay un fin «por la carga», y el estado de la llegada vive por objeto `location`, no solo en el efecto.)** Cambia `useIrAGrabacionesAlLlegar`.

- **La firma no cambia:** `useIrAGrabacionesAlLlegar(encabezadoRef)`. La llamada de prueba de `caminos-01g2b.test.tsx:514` (VIVO-1G2B-10 (b)) sigue igual. No hace falta `claseId`: ya no se cuentan consultas.
- **La memoria por objeto `location` (M-02):** el `WeakSet` de §E-01g2b.3 pasa a un `WeakMap<object, { enfocada: boolean; terminada: boolean }>` a nivel de módulo en `hooks.ts`, `estadoDeLasLlegadas`, con el objeto `location` como llave. Sigue siendo memoria fuera del componente, y lo que el router ya no usa no se retiene.
- **El efecto, en cada pasada** (sobre `location` y `encabezadoRef`), en este orden:
  1. Si el estado de la navegación no es `ESTADO_HACIA_GRABACIONES`, no hace nada.
  2. Lee o crea el estado de esa `location`. Si está `terminada`, no hace nada: la persona ya actuó en esa llegada.
  3. Si todavía no está `enfocada`: `encabezado.focus({ preventScroll: true })` y `enfocada = true`. El foco va **una sola vez** por llegada, y el lector de pantalla anuncia «Grabaciones» una sola vez.
  4. **Empieza o retoma el sostén:**
     - `llevarArriba()`, que es `encabezado.scrollIntoView({ block: "start" })`, sin `behavior: "smooth"`;
     - otra vez en el siguiente cuadro (`requestAnimationFrame`, si existe);
     - y cada vez que cambia la altura de la página: un `ResizeObserver` sobre `document.body`, si existe, con el resguardo de `hooks.ts:2319`.
     - El `ResizeObserver` real llama una vez al empezar a observar (N-05). Ese primer aviso también lleva el título arriba, y no hace daño: es la misma posición.
     - Desplazar no es enfocar: el foco no se toca otra vez.
  5. **La limpieza del efecto** (el desmontaje, otra `location` o la limpieza de `StrictMode`) quita las escuchas, desconecta el observador y cancela el cuadro, **sin marcar la llegada como `terminada`**.
     - Por eso, en `StrictMode` (`main.tsx`), la segunda pasada del efecto encuentra la llegada `enfocada`, pero no `terminada`, y **retoma el sostén sin volver a enfocar**.
     - Un remontaje real **antes** de que la persona actúe, también: el título sigue arriba.
     - Uno **después** de que actuó no retoma nada.
- **Cuándo termina la llegada** (se marca `terminada = true` y se limpia), con lo primero que ocurra:
  1. **La persona actúa:** un `pointerdown`, `wheel`, `touchstart` o `keydown` en `window`, con `{ capture: true, passive: true }` (N-04).
     - Abarca el ratón (también el botón del medio), la rueda y el panel táctil, el dedo y el teclado, con Tab, las flechas, AvPág y Ctrl+F.
  2. **El foco sale del `h2` hacia otro elemento:** `focusout` del `h2` con el foco nuevo en un elemento conectado distinto de `<body>`, mirando `relatedTarget` o, si es `null`, el `document.activeElement` del cuadro siguiente.
     - Si el `h2` sale del documento (un remontaje o una recarga que lo quita), no cuenta como acción de la persona: no termina la llegada.
  - **No hay fin «por la carga» ni «por quietud»** (M-01; el porqué, en §E-01g2c.R).
  - Mientras la persona no actúa, el sostén solo hace algo cuando cambia la altura de la página, y lo único que hace es dejar el título donde ya estaba: arriba.
- **Dónde vive cada cosa:**
  - las escuchas, el observador y el cuadro: en variables locales de cada pasada del efecto;
  - lo que debe sobrevivir a la limpieza (`enfocada` y `terminada`): en el `WeakMap` del módulo.
  - No hay refs del componente ni guardas negadas sobre refs (ATQ-CH4-33; §E-01g2b.P).
  - La lista de eventos que terminan la llegada va en `data.ts` (`EVENTOS_QUE_TERMINAN_LA_LLEGADA`).
- **El margen (ii):** el `h2` de `bloque-de-grabaciones.tsx:178` suma `scroll-mt-5`: 20 px, la separación entre bloques de DESIGN.md §5, de la escala, sin corchetes.
  - Con `block: "start"`, el título queda arriba con aire, y la fila de la grabación queda debajo, a la vista. En el teléfono, la barra fija de abajo ya no la tapa.
  - No hace falta `scroll-margin-bottom`: el destino queda arriba, y la página ya reserva 96 px abajo (`pb-24`) frente a los 80 px de la barra.
- **El movimiento (vi):** `scrollIntoView` sin `smooth` salta sin animación, y no hay ninguna regla CSS de `scroll-behavior` en la app (`rg "scroll-behavior" frontend/src` no da nada). Se cumplen §6 de DESIGN.md (sin animaciones fuera de las permitidas) y `prefers-reduced-motion` sin una rama aparte.
- **Lo que vería la persona:**
  - **al llegar,** la página salta a «Grabaciones», con el título arriba, a 20 px del borde. El encabezado de la clase y sus secciones quedan fuera de la ventana, arriba (N-01).
    - Si lo de arriba crece mientras tanto (los temas y después los recursos, o una imagen), el título vuelve a quedar arriba enseguida.
    - En cuanto la persona toca, desplaza, pulsa una tecla o mueve el foco, la página ya no se mueve sola;
  - **con F5 y con «atrás»,** igual;
  - **en el teléfono,** el título arriba y la fila debajo, sin la barra encima.
- **(iv) «Atrás»: quién gana entre la restauración del navegador y la llegada.** En Chromium, la restauración de «atrás» ocurre antes de que React pinte la ruta (N-02 de la revisión), así que gana la llegada, que corre después y sigue mientras la persona no actúe.
  - Queda **R-43** como riesgo para otro navegador que restaurara más tarde. Con el sostén sin fin por la carga, la llegada lo corrige en el siguiente cambio de altura. Solo perdería si la restauración llegara tarde y ya sin cambios de altura después.
  - Si pasara, la salida determinista sería `history.scrollRestoration = "manual"` para toda la app: cambiaría «atrás» en todas las páginas, así que sería una decisión del humano con su propia enmienda. No se propone ahora.

**Otras opciones:**
- **(i′) Seguir enfocando con `focus()` sin `preventScroll`, y desplazar después.** Hace el mismo trabajo, pero suma un desplazamiento mínimo antes del bueno. No aporta nada.
- **(iii) Reservar altura o cambiar el orden de carga.**
  - Reservar altura para los bloques de arriba no se puede sin inventar alturas: dependen de cuántos temas y recursos hay, y cada sección pide de 5 en 5. Serían valores arbitrarios, y aun así la página crecería.
  - Cambiar el orden (pintar «Grabaciones» primero o esperar a que carguen los bloques de arriba para pintarla) contradice el orden aprobado de §7.30 y §7.35, o retrasa el bloque.
  - No.
- **(v) Volver a enfocar en cada ajuste.** El lector de pantalla anunciaría «Grabaciones» varias veces y le quitaría el foco a la persona. No.
- **Un tiempo fijo** («sostener durante 2 s»). Es arbitrario: corto con una red lenta y largo con todo en la caché. No.
- **`requestAnimationFrame` en las pruebas:** no hay precedente en `src/`. El gancho lo usa solo si existe, con el mismo resguardo que `ResizeObserver`. Sin él, no hay paso del cuadro siguiente. Las pruebas lo simulan para contar los cuadros.

### §E-01g2c.3. Los dos menores
**(a) La guarda de «Ver en pantalla completa» se queda tomada si la promesa nunca responde.**
- **Hoy:** `pidiendoRef` (`reproductor-de-grabacion.tsx:49-61`) se suelta solo en el `finally` de `await iframe.requestFullscreen()`. En un navegador que no concede la pantalla completa y nunca resuelve ni rechaza (el del asesor), el botón ignora todos los clics siguientes.
- **(a1) Recomendada: soltar la guarda también con las señales del navegador.** `usePantallaCompleta` ya escucha `fullscreenchange`; suma `fullscreenerror` y recibe la ref de la guarda: `usePantallaCompleta(iframeRef, botonRef, pidiendoRef)`.
  - **(Acotado por N-03 de la revisión)** Solo los eventos **de este reproductor** sueltan su guarda:
    - `fullscreenerror` cuyo `target` es su `iframe`;
    - `fullscreenchange` con `(document.fullscreenElement ?? null) === iframe`, es decir, entró.
    - Entonces `pidiendoRef.current = false`: una asignación a `false`, sin guarda negada; ATQ-CH4-33 no cambia.
    - Los eventos son del documento, y el de otra fila **no** suelta esta guarda. Sin ese acotamiento, el error de la fila B soltaría la guarda de la fila A con su petición pendiente; un segundo clic en A pediría otra vez, y A podría acabar con dos avisos GR-20.
  - **El aviso GR-20 sigue saliendo solo del `catch` de la promesa:** el evento suelta la guarda, pero no avisa. Con el acotamiento, cada reproductor tiene a lo más una petición viva, así que da a lo más un aviso por petición.
  - **Al entrar:** la otra guarda (`(document.fullscreenElement ?? null) !== null`) sigue impidiendo pedir otra.
  - **En un navegador que no responde de ninguna forma** (ni promesa ni evento), como el del asesor, **esta opción no cambia nada:** el botón sigue sin hacer nada. Ahí la pantalla completa no funciona, y queda «Abrir en otra pestaña» al lado. Lo registra R-42.
  - Nada de temporizadores.
  - Ninguna prueba llama a `usePantallaCompleta` directamente (`rg "usePantallaCompleta\(" frontend/src` solo da el reproductor), así que su firma puede cambiar.
- **(a2) Además, un tiempo límite** (por ejemplo, 3 s) que suelte la guarda: arbitrario, y en un navegador lento podría permitir una segunda petición mientras la primera sigue viva. No.
- **(a3) No hacer nada; se registra.**

**(b) La consola avisa «Allow attribute will take precedence over 'allowfullscreen'».**
- **Hoy:** el `iframe` lleva `allow="fullscreen"` (de `ATRIBUTOS_DEL_REPRODUCTOR`) y el atributo heredado `allowFullScreen` (`reproductor-de-grabacion.tsx:128`).
- **Qué los fija:**
  - `reproductor-01g2.test.tsx:346-347` (VIVO-1G2-04) fija los dos;
  - `traduccion-01g2.test.ts:310-318` fija solo el `sandbox`;
  - N-01 de 01g2 los dio por buenos en la comprobación con el reproductor real.
- **Los dos atributos solo gobiernan la pantalla completa que pida el contenido del `iframe`.** Esa no es la nuestra: la nuestra la pide la página. Y la del proveedor solo cambia su diseño por dentro.
- **(b1) Recomendada: no hacer nada; se registra.**
  - El aviso de Chromium es informativo: dice que `allow` manda, que es lo que queremos.
  - Quitar `allowFullScreen` solo silencia la consola. Tocaría una prueba normal de 01g2 y quitaría el respaldo para un navegador que no entienda `allow="fullscreen"` (no sé con certeza desde qué versión lo entiende Safari).
- **(b2) Quitar `allowFullScreen`:**
  - la lista cerrada sumaría `reproductor-01g2.test.tsx:347`, que pasaría a afirmar que no está;
  - el comentario de `ATRIBUTOS_DEL_REPRODUCTOR` se ajustaría;
  - "Se toca" sería 9.

### §E-01g2c.4. Qué prueban las pruebas automáticas y qué queda para el humano
**jsdom no calcula la disposición ni desplaza.** Las pruebas fijan **qué se llama, cuándo, cuántas veces y cuándo se deja de llamar**, con dobles:
- un espía en `Element.prototype.scrollIntoView` (ya lo usan las pruebas de 01g2 y 01g2b);
- un espía en `HTMLElement.prototype.focus`, para ver sus argumentos;
- un `ResizeObserver` falso que guarda su función y se dispara a mano;
- un `requestAnimationFrame` falso que avanza cuadro por cuadro;
- y las consultas retenidas, con promesas que la prueba suelta.
- Que la página quede de verdad en su sitio, y quién gana frente a la restauración del navegador, lo mira la comprobación humana (§E-01g2c.6).

### §E-01g2c.5. "Se toca", "No se toca", lista cerrada, C-n, inventarios, matriz, selección y documentos
**"Se toca": 7 archivos** (antes 8; M-01: `lib.ts` sale, porque ya no hay predicado). Salen de leer el código de las fuentes y de estas búsquedas:
- `rg -n "useIrAGrabacionesAlLlegar\(|usePantallaCompleta\(|scrollIntoView|ResizeObserver|requestAnimationFrame|scroll-behavior|allowfullscreen|pidiendoRef" frontend/src --glob '!**/.env' --glob '!**/.env.*'`;
- `rg -n "ScrollRestoration|scrollRestoration|scrollTo\(" frontend/src --glob '!**/.env' --glob '!**/.env.*'`.

1. `frontend/src/features/clases/hooks.ts` (`useIrAGrabacionesAlLlegar`, con el sostén y el `WeakMap` de las llegadas, y `usePantallaCompleta`, que suelta la guarda con los eventos de su `iframe`)
2. ~~`frontend/src/features/clases/lib.ts`~~ **sale (M-01): sin predicado**
3. `frontend/src/features/clases/data.ts` (`EVENTOS_QUE_TERMINAN_LA_LLEGADA`, con `pointerdown`, `wheel`, `touchstart` y `keydown`)
4. `frontend/src/features/clases/components/bloque-de-grabaciones.tsx` (`scroll-mt-5` en el `h2`; la llamada al gancho no cambia)
5. `frontend/src/features/clases/components/reproductor-de-grabacion.tsx` (pasa `pidiendoRef` al gancho)
6. `frontend/src/features/clases/llegada-01g2c.test.tsx` (nuevo; VIVO-1G2C-01 a 08)
7. `frontend/src/features/clases/pantalla-completa-01g2c.test.tsx` (nuevo; VIVO-1G2C-09 y 10)
8. `docs/DESIGN.md` (§7.35; lo transcribe el orquestador con la autorización del humano)

**"No se toca"** (base `01516fd`):
- `backend/`, `shared/`, `infra/`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md` y los documentos fuera de DESIGN.md y de la carpeta del encargo;
- de `frontend/src`, todo salvo los cinco archivos de producción y las dos pruebas de arriba. En particular:
  - `recursos-view.tsx`, `fila-de-grabacion.tsx`, `features/envivo/`, `lib/ruta-de-clase.ts`, `components/layout/` (la barra y el contenedor), `app/` (el router) y `styles/tokens.css`;
- toda prueba existente, normal o `*.ataque`.

**Lista cerrada de pruebas normales que el programador puede cambiar: vacía** (con DH-49 (b1); con (b2), suma `reproductor-01g2.test.tsx:347`). Por grep:
- **Llamadas a las funciones cuya firma cambia:**
  - `useIrAGrabacionesAlLlegar(encabezadoRef)` en `caminos-01g2b.test.tsx:514`: la firma no cambia (M-01). El caso VIVO-1G2B-10 (b), que monta el gancho dos veces bajo la misma `location`, sigue igual: el segundo montaje encuentra la llegada `enfocada` y no enfoca. Retoma el sostén, que no se ve sin `ResizeObserver`;
  - `usePantallaCompleta(`: solo la llama el reproductor.
- **Dobles y textos:** ninguno cambia.
- **Las pruebas que hoy producen una llegada** (las de `caminos-01g2`, `caminos-01g2b`, `grabaciones-01g2b-r1.ataque` y `reproductor-01g2b`) ya simulan `scrollIntoView` (`Element.prototype.scrollIntoView = vi.fn()`) y no tienen `ResizeObserver` (jsdom). Siguen igual:
  - el foco va una vez al `h2` (VIVO-1G2B-10 (c) cuenta un solo `focus`);
  - `focus({ preventScroll: true })` sigue siendo un `focus`;
  - un `focus()` en otro control termina la llegada (VIVO-1G2B-10 (a));
  - **(M-02)** VIVO-1G2B-10 (c), bajo `StrictMode`, cuenta un solo `focus`: la segunda pasada retoma el sostén sin enfocar, así que sigue en uno.
- **ATQ-1G2B-01** (`grabaciones-01g2b-r1.ataque.test.tsx:380`, «ningún gancho de Recursos le quita el foco», que escucha `blur` del `h2`): desplazar no quita el foco. Sigue igual.
- **ATQ-1G2B-08** («la guarda queda suelta: un tercer clic llama»): sigue igual.

**C-n: ninguno.** Ninguna `*.ataque` fija el número de desplazamientos, la falta de `ResizeObserver` ni el tiempo de la guarda. Si una queda en rojo, PARADA del tester.

**Inventario (1), con el método corregido de §E-01g2b.P** (cada `it` de las pruebas que leen el código, contra cada construcción nueva: un efecto con escuchas en `window`, con `capture` y `passive`, y en el `h2`, un `ResizeObserver`, un `requestAnimationFrame`, variables locales del efecto, un `WeakMap` del módulo con `{ enfocada, terminada }`, una asignación a `false` de una ref ajena, una clase `scroll-mt-5`, un argumento `{ preventScroll: true }` y una constante de eventos en `data.ts`; ya sin `useIsFetching` ni predicado, M-01):

| Regla (`it`) | ¿La alcanza algo nuevo? |
|---|---|
| `guardas-ch4-r1` ATQ-CH4-33 (guarda negada sobre una ref que se toma) | no: el estado de la llegada son variables locales, y `pidiendoRef.current = false` es una asignación a `false` |
| ATQ-CH4-30 a 32 y 34, y CH4-01 a 04 de `guardas-de-doble-clic-estatico` (mutaciones y `refetch`) | no: ni `mutate` ni `refetch` |
| `styles/clases-r1` V-04 (colores y valores arbitrarios de tipografía, radio, sombra, fondo y borde) y V-06 (`enEspera=`, `disabled`) | no |
| `components/layout/estatico-r1` V-15 (`animate-`, `@keyframes`), V-16 (`fixed`) y la lista exacta de valores arbitrarios | no: `scroll-mt-5` no lleva corchetes ni anima |
| `ver-mas-01e-r3:314` (tipos, `?? []`, `disabled`, valores arbitrarios en `hooks.ts`, `lib.ts` y `data.ts`) | no: sin tipos declarados. El `WeakMap<object, { enfocada: boolean; terminada: boolean }>` es un argumento de tipo, no una declaración `type` ni `interface`, y lo de los ganchos se infiere. Sin `?? []` |
| `estatico-03c1-r1` (tipos `Medida…` y la escala anulada en `hooks.ts`) | no |
| `features/clases/estatico-r1.ataque` (`?? []` y ternarios anidados en JSX en `features/clases`) | no, si el programador lo cuida (recordatorio en los pasos) |
| `features/clases/errores-ch3` CH3-B15 (4) (dónde se llama `erroresDeFormularioClases(`) | no |
| `traduccion-01g2` VIVO-1G2-18 (c), (d) y (f) (`_blank`, `sandbox` y textos sueltos en los tres archivos del bloque) | no: sin textos ni atributos nuevos |
| `estatico-02c-r1:108` y `:135` (`pathname` y `perspectivaDeRuta`) | no |
| `estado-por-id-estatico-ch6` (las `key` por id) | no |
| `reproductor-01g2b` VIVO-1G2B-01 (estática: las clases del contenedor y del `video`) | no: el reproductor solo cambia la llamada al gancho |
| `como-se-entrega-01a` (lee una constante de `features/clases/data.ts`) | no: la constante nueva no la toca |
| `styles/tokens-r1.ataque` (lee DESIGN.md y compara las tablas de tokens) | no: el cambio de §7.35 es prosa y no toca tablas de tokens |
| `entregas-01d-r1:896` (`_blank`) | no |
| las demás de las 36 (errores de API, `apiClient`, calificaciones, tareas y reloj) | no: no leen nada de lo que cambia |

- **(2) Conducta por conteo o sin observador:**
  - la llegada no pide nada ni navega, y no cambia ningún conteo de peticiones (VIVO-1G2B-11, `recursos-03d` y `recargas-ch6*`);
  - con el bloque desmontado, las escuchas se quitan, el `ResizeObserver` se desconecta y el cuadro pendiente se cancela.
- **(3) Mutaciones que cambian lo que se ve:** ninguna.
- **(4) Claves de caché nuevas:** ninguna, y ya no se leen claves (M-01).
- **(5) Listas paginadas que escriben la respuesta de una mutación:** ninguna.
- **(6) El foco:**
  - la llegada lo pone una vez en el `h2` y no lo vuelve a mover;
  - si un control desaparece en la recarga de arriba, lo atienden los ganchos de Recursos de hoy;
  - la clase que pasa a solo lectura no quita el `h2`.
- **(7) Conjuntos exactos:** `EVENTOS_QUE_TERMINAN_LA_LLEGADA` es una constante nueva, y ninguna prueba existente fija las llaves de `data.ts` del bloque (`rg "Object\.(keys|entries)\(" frontend/src/features/clases -g "*.test.*"` no la nombra).

**Matriz de avisos y recargas:**

| Disparador | Qué pasa | Avisos | Foco | En vuelo a la vez | Desmontado |
|---|---|---|---|---|---|
| La llegada («Ir a Recursos», F5, «atrás»; corregida por M-01 y M-02) | foco una vez; `scrollIntoView` al empezar, en el cuadro siguiente y en cada cambio de altura, hasta que la persona actúa | ninguno | el `h2`, una vez por llegada | otra llegada (otra `location`) tiene su propio estado. La limpieza de `StrictMode` o un remontaje antes de que la persona actúe retoman el sostén sin enfocar | nada se llama; todo se quitó, sin marcar la llegada como terminada |
| Lo de arriba crece durante la llegada (temas, después recursos, imágenes, fuentes o una recarga) | el título vuelve arriba con el cambio de altura | ninguno | no se mueve | — | — |
| Una consulta de arriba falla durante la llegada | su error en línea se pinta; si cambia la altura, el título vuelve arriba; el sostén sigue | los de Recursos de hoy (un aviso por fallo de recarga) | no se mueve | — | — |
| La persona actúa durante la llegada (toca, rueda, dedo, tecla, o el foco a otro elemento) | la llegada queda `terminada`; nada más desplaza, tampoco tras un remontaje | ninguno | donde lo puso la persona | — | — |
| `fullscreenerror` de su `iframe`, o `fullscreenchange` con su `iframe` en pantalla completa (N-03) | se suelta la guarda de **ese** reproductor | ninguno (GR-20 solo sale del rechazo de la promesa) | sin cambio | dos filas: el evento de una no suelta la guarda de la otra | sin escucha |

- **Frases de recuperación:** ninguna nueva. GR-20 y sus dos caminos (§E-01g2b.4) no cambian; con (a1), el camino «repetir el botón» también funciona después de un `fullscreenerror` sin rechazo.

**Selección de cada ronda** (`AGENTS.md`, "Suites por ronda", con las tres reglas): en Git Bash, desde `frontend/`, `npm run lint`, `npm run build` y:
```bash
lectores=$(rg -l -g '*.test.{ts,tsx}' --glob '!**/.env' --glob '!**/.env.*' 'import\.meta\.glob[^"]*"/src/\*\*' src) && [ -n "$lectores" ] && pantallas=$(rg -l -g '*.test.{ts,tsx}' --glob '!**/.env' --glob '!**/.env.*' '/recursos[^a-z/-]|/en-vivo[^a-z/-]|RecursosView|EnVivoView|BloqueDeGrabaciones|ReproductorDeGrabacion|FilaDeGrabacion|useIrAGrabacionesAlLlegar|usePantallaCompleta' src) && [ -n "$pantallas" ] && otras="src/features/clases/errores-ch3.test.ts src/features/clases/estatico-r1.ataque.test.ts src/lib/estado-por-id-estatico-ch6.test.ts src/features/clases/reproductor-01g2b.test.tsx src/features/tareas/como-se-entrega-01a.test.tsx src/styles/tokens-r1.ataque.test.ts src/styles/tokens.test.ts src/features/clases/clases-r4.ataque.test.tsx src/features/clases/foros-01c1-r1-foco.ataque.test.tsx" && ls $otras > /dev/null && seleccion=$(printf '%s\n' $lectores $pantallas $otras | tr '\\' '/' | sort -u) && echo "pruebas que leen todo src/: $(printf '%s\n' "$lectores" | wc -l); pruebas de las pantallas y los ganchos: $(printf '%s\n' "$pantallas" | wc -l); otras que leen código: 9; unión: $(printf '%s\n' "$seleccion" | wc -l)" && npx vitest run src/features/clases src/features/envivo $seleccion
```
- **Las 36** que leen todo `src/`, por grep, con su guarda.
- **Las de la regla de la ruta o la función cuyo camino cambia,** por grep, con su guarda: las pantallas de Recursos y de «Clases en vivo», los componentes del bloque y los dos ganchos. **(N-06)** Hoy son **66**, con la `*.ataque` de 01g2b, que no conté; con las dos pruebas nuevas, unas 68.
- **Las 9 que leen código fuera de las 36** (la propuesta del tester), **sumadas.** Son las 18 lectoras que no usan `"/src/**"`, menos las 9 que no leen nada de lo que cambia:
  - leen `features/clases`: `errores-ch3` y `estatico-r1.ataque` de `features/clases`, y `reproductor-01g2b`;
  - leen todo `features/**/*.tsx`: `estado-por-id-estatico-ch6`;
  - lee una constante de `features/clases/data.ts`: `como-se-entrega-01a`;
  - leen DESIGN.md o los tokens: `tokens-r1.ataque` y `tokens.test`;
  - leen un archivo de `features/clases` que no cambia, pero las pidió el tester por vecindad: `clases-r4.ataque` y `foros-01c1-r1-foco.ataque`.
  - **Las 9 que no se suman:** `badge-03b-r1`, `fondo-r1`, `xlsx-muestra`, `estatico-01g2-r1`, `errores-ch3-r2`, `participar-01d`, `tareas-01d-r3`, `cuentas-r1` y `maestros-03b-r1`. Leen otros módulos, `shared/` o el backend.
  - `ls $otras` hace de guarda: si una ya no existe, el comando se detiene.
- **`tr '\\' '/'`** iguala las rutas que `rg` escribe con `\` en Windows, para que la unión no repita archivos.
- **La unión (N-06):** el comando da hoy «36; 66; 9; unión: 107», y con las dos pruebas nuevas, unas 68 y 109. La cifra que vale es la del comando. No es casi toda la suite, así que se corre la selección.
- **Sin `rg`:** las listas se arman con la herramienta Grep del agente, como en §E-01g2b.8.
- **El tester** usa la misma selección.

**Documentos:**
- **`docs/DESIGN.md` §7.35, la primera viñeta** (la de 01g2b). Después de «…y pulsar «Recursos» en la barra de la clase sigue llevando al principio (ENVIVO-01g2b)», **se agrega:** «. Al llegar, la página deja el título arriba, a 20 px del borde (`scroll-mt-5`), sin animación, y lo vuelve a dejar ahí cada vez que cambia la altura de la página; deja de hacerlo en cuanto la persona toca, desplaza con la rueda o el dedo, pulsa una tecla o mueve el foco a otro control (ENVIVO-01g2c)». **(Corregido por M-01: ya no dice «mientras termina de cargar». P-02: «de la página», no «de lo que está encima».)**
- **`CLAUDE.md`:** nada.

### §E-01g2c.6. Pruebas requeridas, comprobación humana, riesgos y pasos
**Pruebas requeridas** (`VIVO-1G2C-01` a `VIVO-1G2C-10`). El prefijo no aparece hoy en `frontend/src` y no choca con `VIVO-1G2-` ni con `VIVO-1G2B-` en `npx vitest list`; los ataques del tester usan `ATQ-1G2C-`. Se montan con el router real y la configuración de `app/providers.tsx`. Cada guarda se comprueba quitándola (mutación real, restaurada).

**(Reescritas por M-01, M-02, N-03 y N-05 de la revisión.)**
- **El `ResizeObserver` falso** se comporta como el real: llama una vez al empezar a observar. Cada caso cuenta ese primer aviso aparte y no lo toma como crecimiento (N-05).

`features/clases/llegada-01g2c.test.tsx`:
- **VIVO-1G2C-01 (el inicio):** al pulsar «Ir a Recursos» con las consultas de arriba retenidas:
  - `focus` se llama **una vez**, sobre el `h2` y con `{ preventScroll: true }`;
  - `scrollIntoView` se llama sobre el `h2` con `{ block: "start" }` al empezar, otra vez en el cuadro siguiente y otra con el primer aviso del observador;
  - **mutación:** sin el cuadro, una llamada falta y el caso falla.
- **VIVO-1G2C-02 (la cascada, M-01):** se sueltan primero los temas de los dos bloques. Las secciones se montan y piden sus recursos, que siguen retenidos, y la cuenta de consultas pasa por 0. Después se sueltan los recursos.
  - Con cada crecimiento (un aviso del observador después de cada etapa), `scrollIntoView` vuelve a llamarse, también **después** de soltar los recursos, sin otro `focus`.
  - **Mutación:** con un fin «al quedar en 0 las consultas» (el de la versión anterior del plan), el aviso de después de los recursos no llama, y el caso falla.
- **VIVO-1G2C-03 (crecer sin consulta, M-01):** con todas las consultas ya resueltas, un aviso del observador (como el de una imagen o una fuente que carga) vuelve a llamar a `scrollIntoView`.
  - **Mutación:** sin el `ResizeObserver` (desplazar solo cuando cambian las consultas), el caso falla.
- **VIVO-1G2C-04 (el fin por la persona):** un `pointerdown`, un `wheel`, un `touchstart` o un `keydown` en `window`, o un `focus()` en otro control.
  - Después, ningún aviso del observador llama a `scrollIntoView`, las escuchas se quitaron y la llegada quedó `terminada`;
  - las escuchas de `window` se registran con `{ capture: true, passive: true }` (un espía de `window.addEventListener`; N-04);
  - **mutación:** sin ese fin, el caso falla.
- **VIVO-1G2C-05 (lo que no termina la llegada):**
  - un `focusout` del `h2` porque salió del documento (un remontaje que lo quita) no la termina;
  - un `scroll` sin `pointerdown`, `wheel`, `touchstart` ni `keydown` tampoco (§E-01g2c.R, N-04);
  - una consulta que falla del todo: su error en línea se pinta, y el aviso del observador que sigue vuelve a llamar a `scrollIntoView`. Ningún aviso de la llegada.
- **VIVO-1G2C-06 (F5, «atrás» y el desmontaje):**
  - un router nuevo con la entrada y su estado (F5) repite el ciclo, con un `focus`; «atrás» desde Avisos, también;
  - desmontar la vista (navegar a otra sección) quita todo: nada se llama después.
- **VIVO-1G2C-07 (`StrictMode` y remontajes, M-02):**
  - bajo `StrictMode`, la llegada enfoca **una sola vez**, y después de la segunda pasada del efecto un aviso del observador **sí** llama a `scrollIntoView`: el sostén sigue vivo;
  - un remontaje real del bloque **antes** de que la persona actúe retoma el sostén sin otro `focus`;
  - uno **después** de que actuó no retoma nada;
  - **mutación:** con solo un `WeakSet` de «atendida» (sin el estado `terminada` aparte), bajo `StrictMode` el aviso posterior no llama, y el caso falla.
- **VIVO-1G2C-08 (los resguardos y lo estático):**
  - sin `ResizeObserver` ni `requestAnimationFrame` (jsdom sin dobles) no falla nada y el foco va al `h2`;
  - **estática:** el `h2` del bloque lleva `scroll-mt-5`, y `hooks.ts` no contiene `behavior: "smooth"`.

`features/clases/pantalla-completa-01g2c.test.tsx`:
- **VIVO-1G2C-09 (la guarda se suelta con los eventos de su `iframe`, N-03):**
  - con la petición pendiente para siempre, un `fullscreenerror` con `target` en su `iframe` suelta la guarda: otro clic vuelve a llamar a `requestFullscreen`, y el evento no da ningún aviso;
  - lo mismo con un `fullscreenchange` con su `iframe` como `fullscreenElement`;
  - sin ningún evento, la guarda sigue tomada (R-42);
  - **mutación:** sin la escucha de `fullscreenerror`, el segundo clic no llama y el caso falla.
- **VIVO-1G2C-10 (dos filas, N-03):** A y B piden, y las dos quedan pendientes.
  - Un `fullscreenerror` con `target` en el `iframe` de B **no** suelta la guarda de A: un clic en A no llama.
  - Al rechazar las dos promesas, hay **un** GR-20 por fila.
  - **Mutación:** soltando con cualquier evento del documento, A vuelve a pedir y termina con dos avisos, y el caso falla.

**Comprobación humana** (máximo 7 puntos y 10 minutos; los caminos y las medidas del asesor, en un navegador Chromium; lo abre el humano, ningún agente):
1. **1024×768, «Clases en vivo» → «Ir a Recursos»** con Recursos sin abrir antes: «Grabaciones» queda arriba de la ventana, también después de que carguen los recursos de arriba.
2. **1280×800,** lo mismo.
3. **En esa página, F5:** «Grabaciones» queda arriba.
4. **Ir a «Avisos» y volver con «atrás»:** «Grabaciones» queda arriba.
5. **360 px:** el título queda arriba y la fila de la grabación se ve entera, sin la barra de abajo encima.
6. **Durante la llegada (con la red lenta del navegador, si se puede), desplazar con la rueda; en otra vuelta, arrastrar la barra de desplazamiento:** después, la página no vuelve a saltar, aunque termine de cargar lo de arriba. Este punto también mira N-04 y R-44.
7. **Con el teclado, después de llegar:** Tab va a «Ver grabación» y la página no salta.

**Lo hace en desarrollo** (con `StrictMode`): la corrección de M-02 deja el sostén vivo también ahí.

Sin verificar por decisión del humano, cubierto por pruebas: el número de llamadas, la cascada, el crecimiento sin consulta, el fin por la persona, `StrictMode`, los remontajes y la guarda de la pantalla completa.

**Riesgos:**
- **R-37 y R-38 salen;** los reemplaza esta sección.
- **R-42. La pantalla completa en un navegador que ni resuelve, ni rechaza, ni dispara eventos:** el botón no hace nada, y queda «Abrir en otra pestaña».
- **R-43 (sigue como riesgo, N-02).** En Chromium, la restauración de «atrás» ocurre antes de que React pinte la ruta, así que la llegada desplaza después.
  - Otro navegador podría restaurar más tarde. Con el sostén sin fin por la carga, la llegada lo corrige en el siguiente cambio de altura, salvo que restaure sin que la altura cambie después.
  - La salida sería `history.scrollRestoration = "manual"` en toda la app, con una decisión del humano.
  - Lo miran los puntos 3 y 4.
- **R-44. Arrastrar la barra de desplazamiento** no da `pointerdown` en todos los navegadores (N-04).
  - Si la persona arrastra sin otro gesto, la llegada sigue viva: **cada** cambio de altura de la página que venga después vuelve a subir el título, hasta que llega un toque, la rueda o una tecla (P-01).
  - No se escucha `scroll`: no se puede distinguir el desplazamiento de la persona del anclaje del navegador ni de su restauración, sin apagar el anclaje de toda la página (§E-01g2c.R).
  - Lo mira el punto 6.
- **R-45. Lectores de pantalla en modo de lectura** (el cursor virtual de NVDA o VoiceOver): pueden desplazar la página sin eventos para ella. La llegada sigue viva: **cada** cambio de altura de la página que venga después vuelve a llevarla a «Grabaciones», pero su cursor virtual no se mueve. Sigue así hasta que llega a la página un toque, la rueda o una tecla (P-01).

**Pasos:**
1. El orquestador lleva DH-48 y DH-49 al humano. No bloquean.
2. El tester, ronda 0: no hay C-n.
3. El programador, en orden:
   - `data.ts` (ya no `lib.ts`, M-01);
   - `hooks.ts`, con las pruebas en rojo primero;
   - `bloque-de-grabaciones.tsx` y `reproductor-de-grabacion.tsx`;
   - las dos pruebas nuevas.
   - **Recordatorios:**
     - ni «Ocultar» ni tipos nuevos en `hooks.ts`, `lib.ts` ni `data.ts`;
     - ni `?? []` ni ternarios anidados en JSX;
     - ninguna guarda negada sobre una ref;
     - ningún valor arbitrario ni `behavior: "smooth"`.
4. La selección de §E-01g2c.5, con su cifra en el resumen.
5. El tester ataca.
6. El manager, con la suite completa del frontend y la transcripción de DESIGN.md. Después, el commit de 01g2c y la comprobación humana.

**Filas de `docs/ESTADO.md` §3** (las escribe el orquestador):
- «ENVIVO-01g2b, comprobación humana: puntos 5 y 6 fallaron en Chromium (la llegada no sostenía «Grabaciones»); los menores (a) y (b)»: planeada en §E-01g2c. Se cierra con el commit de 01g2c y su comprobación.
- «ENVIVO-01g2b, punto 4 (Android, iPad e iPhone)»: sigue sin verificar, por falta de aparatos | DEPLOY (piloto).
- Nueva: «ENVIVO-01g2c (R-43): si «atrás» falla en un navegador, la salida es `history.scrollRestoration = "manual"` en toda la app | Decisión del humano, si pasa | `plan.md`, §E-01g2c.6».

### §E-01g2c.7. Para el humano: decisiones
**DH-48 · El botón «Ver en pantalla completa» se queda sin responder en un navegador que nunca contesta la petición.** Pasó en el navegador del asesor: la promesa no se resolvía y el botón ignoraba los clics siguientes.
- **(a) Recomendada: el botón vuelve a responder en cuanto el navegador avisa que esa grabación entró o que no pudo** (sus eventos), además de cuando contesta la petición.
  - El aviso de otra grabación abierta no lo suelta, así que nunca salen dos avisos de error por la misma grabación.
  - No usa temporizadores.
  - **No cambia lo que pasó en el navegador del asesor:** ahí no llegó ni la respuesta ni ningún aviso, así que el botón seguirá sin hacer nada. En ese navegador la pantalla completa no funciona, y queda «Abrir en otra pestaña» al lado.
- (b) Además, un tiempo límite (por ejemplo, 3 segundos) para que vuelva a responder: es arbitrario y podría dejar pedir dos veces en un navegador lento.
- (c) No hacer nada; se registra.

**DH-49 · El aviso de la consola sobre los atributos de pantalla completa del reproductor** («Allow attribute will take precedence over 'allowfullscreen'»).
- **(a) Recomendada: no hacer nada; se registra.** El aviso es informativo: dice que manda el atributo moderno, que es lo que queremos. El atributo viejo queda de respaldo para un navegador que no entienda el nuevo, y los dos ya se comprobaron con el reproductor real.
- (b) Quitar el atributo viejo: la consola queda limpia. Cambia una prueba de 01g2 y quita el respaldo.

**La llegada a «Grabaciones» no necesita decisión:** cumple lo que aprobaste en DH-46 («lleva a «Grabaciones», con la página desplazada hasta ella y el foco en su título», también con «atrás» y al recargar).
- **Lo que vas a ver (N-01):** el título «Grabaciones» arriba de la ventana, a 20 px del borde, y el encabezado de la clase con sus secciones fuera de la ventana, arriba; para verlos, desplazas hacia arriba.
- Cada vez que cambia la altura de la página (por ejemplo, porque lo de arriba todavía carga), la página salta para dejar el título arriba (P-01).
- En cuanto tocas, desplazas, pulsas una tecla o mueves el foco, la página ya no se mueve sola.

### §E-01g2c.R. Corrección de la revisión del manager (2026-12-01): M-01, M-02 y N-01 a N-06
Respuesta, uno por uno, a "Revisión de la enmienda de arranque de 01g2c" de `revision.md`. Todo cambia dentro de §E-01g2c y en la línea de Estado.

- **M-01 · El fin «por la carga» podía terminar antes de que la página dejara de crecer. Aceptado: sale el fin por la carga, y no hay fin por quietud.**
  - **Por qué no un fin por la carga, aunque fuera robusto:**
    - Recursos carga en cascada: los temas, y después cada sección pide su lista en un efecto pasivo, después de pintar. Entre las dos etapas, la cuenta pasa por 0.
    - Además hay crecimiento sin consulta: las imágenes de los adjuntos sin alto reservado (`max-h-80`) y las fuentes.
    - Cualquier señal de «terminó» tendría que adivinar si viene otra etapa.
  - **Por qué no un fin por quietud** («sin cambios de altura durante N ms»): cualquier N es arbitrario frente a la red. Si es corto, se corta entre los temas y los recursos, que es justo el hueco del síntoma; si es largo, alarga el sostén sin ganancia.
  - **Lo que queda:** el sostén dura hasta que la persona actúa (toca, rueda, dedo, tecla), el foco pasa a otro elemento o el bloque se desmonta. Nada más.
  - **El costo de sostener mientras la persona solo lee:**
    - el sostén solo actúa cuando cambia la altura de la página, y lo único que hace es dejar el título donde estaba: arriba. Para quien no se ha movido, la vista no cambia; es un ancla en el título;
    - **un «Ver más»** es un clic, así que la llegada ya terminó antes;
    - **una recarga en segundo plano** que cambie la altura de arriba mucho después (por ejemplo, al volver a la pestaña): si la persona no se movió, el título sigue arriba, que es donde lo estaba mirando; si se movió con un gesto que da evento, la llegada ya terminó;
    - el único caso molesto es moverse sin evento: la barra de desplazamiento en algunos navegadores (R-44) o un lector de pantalla en modo de lectura (R-45).
  - **Cómo se lee la señal:** ya no hay señal de carga que leer. El efecto no usa `useIsFetching` ni un predicado; `lib.ts` sale de "Se toca" (7 archivos). El `ResizeObserver` sobre `document.body` es la única señal, y ve por igual la cascada, las imágenes y las fuentes.
  - **Los casos con su mutación:** VIVO-1G2C-02 (los temas primero y los recursos después) y VIVO-1G2C-03 (crecer cuando la consulta ya terminó).
- **M-02 · `StrictMode` apagaba el sostén en desarrollo. Aceptado.**
  - El `WeakSet` de «atendida» pasa a un `WeakMap` del módulo por objeto `location`, con `{ enfocada, terminada }`.
  - La limpieza del efecto (también la de `StrictMode`) quita las escuchas y el observador **sin** marcar `terminada`. Solo la persona la marca.
  - Así, la segunda pasada de `StrictMode` y un remontaje antes de que la persona actúe retoman el sostén sin enfocar; un remontaje después de que actuó no retoma nada.
  - Lo fija VIVO-1G2C-07, con su mutación. VIVO-1G2C-08 ya no afirma lo contrario.
  - La comprobación humana se hace en desarrollo, y ahora vale.
- **N-01 · Aceptado:** «Para el humano» y «Lo que vería la persona» dicen que el título queda arriba, a 20 px, y que el encabezado de la clase queda fuera de la ventana.
- **N-02 · Aceptado:** R-43 se queda como riesgo, con lo que ocurre en Chromium (la restauración antes de que React pinte).
- **N-03 · Aceptado:**
  - DH-48 (a) dice que no cambia lo del navegador del asesor;
  - la guarda solo la sueltan los eventos de **su** `iframe` (`fullscreenerror` con ese `target`, o `fullscreenchange` con ese `fullscreenElement`). Sin esa condición, el error de la fila B soltaba la guarda de A con su petición pendiente, y A podía acabar con dos GR-20;
  - lo fija VIVO-1G2C-10, con su mutación.
- **N-04 · Aceptado:**
  - las escuchas de `window` van con `{ capture: true, passive: true }`;
  - **arrastrar la barra de desplazamiento** no da `pointerdown` en todos los navegadores. **No se escucha `scroll`:** no se puede distinguir el de la persona del anclaje del navegador (Chromium mueve `scrollY` cuando crece algo encima de su ancla) ni de su restauración, sin apagar el anclaje de toda la página durante la llegada (`overflow-anchor: none` en el documento), y eso no lo propongo;
  - el efecto: después de un arrastre sin otro gesto, la llegada sigue viva, y **cada** cambio de altura de la página vuelve a subir el título hasta que llega un toque, la rueda o una tecla (P-01). Lo registran R-44 y el punto 6 de la comprobación;
  - VIVO-1G2C-05 fija que un `scroll` solo no termina la llegada, por diseño.
- **N-05 · Aceptado:** el `ResizeObserver` real llama una vez al empezar a observar. El plan lo dice (§E-01g2c.2), y las pruebas cuentan ese primer aviso aparte.
- **N-06 · Aceptado:** la selección da hoy «36; 66; 9; unión: 107»; con las dos pruebas nuevas, unas 68 y 109.

**Qué cambia de lo que va al humano:**
- el texto de `docs/DESIGN.md` §7.35 por autorizar (§E-01g2c.5): ya no dice «mientras termina de cargar»;
- DH-48 (a), con el acotamiento y lo del asesor;
- «Para el humano», con lo que va a ver.
- DH-49 no cambia.

## §E-01g2b. Enmienda de arranque de 01g2b (2026-12-01): correcciones de la comprobación humana de 01g2
Rama `feat/envivo-02-grabaciones-y-recurrentes`. **Arranca después del commit de 01e2,** que hoy implementa el programador de backend. Base de "No se toca": **el commit de 01e2**. Ese commit todavía no existe; el orquestador anota su hash en `aprobacion.md`. 01e2 no cambia ningún archivo de `frontend/`, así que los greps de esta enmienda, hechos contra el árbol de hoy (`523c16d` más `plan.md`), valen para esa base.

Fuentes:
- `propuesta-comprobacion-01g2.md`, la propuesta de las tres observaciones;
- en `revision.md`, "Verificación de la propuesta de la comprobación de 01g2", con N-01 a N-05;
- las decisiones escritas del humano del 2026-12-01: DH-44 (a), DH-45 (a) con GR-19 y GR-20 aprobados, DH-46 (a) y DH-47 (a). Las registra el orquestador en `aprobacion.md`;
- `AGENTS.md`, "Suites por ronda", con la regla de ENVIVO-01e2 ya aplicada (SHA-256 `0f4948a7…5422`);
- §E-01g2 (el diseño del bloque, GR-01 a GR-18) y `docs/DESIGN.md` §5, §6, §7.30 y §7.35;
- el código de `features/clases` (reproductor, fila, bloque, `recursos-view.tsx`, `data.ts`, `lib.ts` y `hooks.ts`), `features/envivo/en-vivo-view.tsx` y `data.ts`, `lib/ruta-de-clase.ts` y `components/seccion/hooks.ts`.

**§E-01g2b manda sobre §E-01g2 y sobre §7.35 de `DESIGN.md` en lo que toca:**
- el orden de la nota GR-12 y del enlace (antes del reproductor);
- el alto del reproductor del proveedor en pantallas angostas;
- el botón de pantalla completa;
- a dónde lleva «Ir a Recursos».

No toca §E-01e2, que está aprobada y en implementación, ni escribe la de 01i, la de 01d2 ni la Enmienda 10. Las búsquedas llevan la exclusión de §E1.4.

**El alcance:** solo `frontend/` y dos documentos. Sin `backend/`, `shared/`, migración ni Docker. **Sin PARADA y sin preguntas: no queda ninguna decisión del humano.**

**El carril:** normal, con el flujo completo: tester y manager. B1 y C1 cambian conducta (el foco, un aviso, la API del navegador); no son solo un ajuste visual. No toca nada de la lista sensible.

**Sin corte:** "Se toca" son **11 archivos** (§E-01g2b.6).

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | A1: el reproductor del proveedor en angosto y el orden de la nota y del enlace (N-03) | §E-01g2b.1 |
| 2 | B1: «Ver en pantalla completa» (N-02) | §E-01g2b.2 |
| 3 | C1: «Ir a Recursos» lleva a «Grabaciones», también con atrás y al recargar (N-01) | §E-01g2b.3 |
| 4 | Matriz de avisos y recargas, el foco y los caminos | §E-01g2b.4 |
| 5 | Textos, `docs/DESIGN.md` y `CLAUDE.md` | §E-01g2b.5 |
| 6 | "Se toca" (11), "No se toca", lista cerrada, C-n y vigiladas | §E-01g2b.6 |
| 7 | Los inventarios (1) a (7) | §E-01g2b.7 |
| 8 | Pruebas `VIVO-1G2B-01` a `VIVO-1G2B-11`, comprobación humana, riesgos y pasos con la selección de cada ronda (N-04 y N-05) | §E-01g2b.8 |
| 9 | Respuesta a N-01 a N-05, y lo que va a `ESTADO.md` | §E-01g2b.9 |
| R | Corrección de la revisión del manager (2026-12-01): M-01 (solo el reproductor que entró en pantalla completa mueve el foco al salir, y sus vecinos), N-01 a N-03 | §E-01g2b.R |

**Lo que decidió el humano, en llano:**
- en el teléfono, el reproductor es más alto y la nota y el enlace van arriba;
- hay un botón nuestro de pantalla completa, que aparece en computadora, Android y iPad, y en iPhone no;
- «Ir a Recursos» lleva a «Grabaciones». Si vuelves a esa página con «atrás» o la recargas, también te lleva ahí. Pulsar «Recursos» en la barra de la clase sigue llevando al principio;
- todo va en esta subentrega, antes de 01i.

### §E-01g2b.1. A1: el reproductor del proveedor en pantallas angostas
**El contenedor del `iframe`**, en `reproductor-de-grabacion.tsx:64`, pasa de `aspect-video w-full overflow-hidden rounded-row border border-border` a `aspect-video w-full overflow-hidden rounded-row border border-border max-sm:aspect-auto max-sm:h-105 max-sm:max-h-svh`.
- **Desde 640 px:** 16:9, como hoy.
- **Por debajo de 640 px:** 420 px de alto, el valor que probó el humano, sin pasar del alto visible de la ventana.
- **De dónde salen los tamaños:**
  - `h-105` es la escala de espaciado (105 × 0.25 rem, DESIGN.md §5);
  - `max-h-svh` y `aspect-auto` son utilidades sin valor arbitrario;
  - `tokens.css` no anula `--spacing` ni los cortes (verificado por el manager);
  - sin corchetes: la lista exacta de valores arbitrarios de `components/layout/estatico-r1.ataque:138` no cambia.
- **Por qué 640 px (`sm`) y no 768 px (`md`), N-03:**
  - es el mismo corte con que la fila de la grabación pasa de columna a fila (`fila-de-grabacion.tsx:124`, `sm:flex-row`): el reproductor cambia de forma junto con su fila;
  - entre 640 y 767 px el marco ya está en modo de teléfono, pero con 16:9 el reproductor mide unos 360 a 390 px de alto, casi los 420 de abajo. No hay un hueco de uso que justifique otro corte.

**El orden:** la nota GR-12 y el enlace «Abrir en otra pestaña» salen de debajo del `iframe` y van **antes**, en todos los anchos. Con B1, el botón «Ver en pantalla completa» va en la misma línea que el enlace, después de él. Así:
- **El DOM** dentro del `div` con `id` (el exterior, el que nombra `aria-controls`) queda en este orden:
  1. la nota GR-12 (`<p>`);
  2. una línea con el enlace y el botón (`flex flex-wrap items-center gap-2`);
  3. el contenedor del `iframe`.
- **El orden de tabulación** queda: «Ocultar grabación», «Abrir en otra pestaña», «Ver en pantalla completa» y el reproductor.
- No se usa `order-*` ni ningún reordenamiento por CSS, ni se duplica el enlace (`_blank` una sola vez, VIVO-1G2-18 (c)).
- Ningún elemento nuevo con `id` entre el `div` exterior y el `iframe`: VIVO-1G2-04 comprueba `iframe.closest("[id]")`.

**La rama `video`** (nuestra copia) no cambia: 16:9 en todos los anchos, sin nota, enlace ni botón.

### §E-01g2b.2. B1: «Ver en pantalla completa»
- **Cuándo aparece:** solo en la rama del proveedor, y solo si `pantallaCompletaDisponible(document)` es verdadera.
  - Es una función nueva y pura de `features/clases/lib.ts`: `documento.fullscreenEnabled === true && typeof documento.documentElement.requestFullscreen === "function"`.
  - Se lee al pintar. Un botón que no está disponible **no se pinta**: nunca `disabled`.
- **Dónde aparece (N-02):** en computadora (Chrome, Edge, Firefox y Safari de macOS) y en Android. En iPad, desde iPadOS 16.4, donde `fullscreenEnabled` es verdadero. En iPhone, Safari no ofrece la función para un elemento que no es video, así que el botón no aparece y queda el enlace.
- **Cómo es:**
  - `Button` `variant="ghost"`, `size="sm"`, `type="button"`, icono `Maximize` (`aria-hidden`);
  - el texto GR-19 y el título de la grabación en `sr-only`, como «Ver grabación»;
  - sin `enEspera`, porque no hay petición. `clases-r1.ataque` V-06 (112 `enEspera=`; `reproductor-de-grabacion.tsx`: 0) no cambia;
  - una `ref` al `iframe` y otra al botón.
- **El manejador** `handlePantallaCompleta`, con nombre, en `ReproductorDeGrabacion`. Su orden importa (N-02):
  1. Una guarda síncrona: si `pidiendoRef.current` o `(document.fullscreenElement ?? null) !== null`, no hace nada. **(N-02 de la revisión)** En jsdom, y con la API solo prefijada, la propiedad es `undefined`: el `?? null` la cuenta como «nada en pantalla completa». Con la pantalla completa de **cualquier** elemento puesta (también la de otra fila), no se pide otra.
  2. `pidiendoRef.current = true`.
  3. **`const pedida = iframeRef.current.requestFullscreen()`, en el mismo turno del clic y antes de cualquier `await`.** La API exige la activación del gesto.
  4. `try { await pedida } catch { if (montado.current) toast.error(GR-20) } finally { pidiendoRef.current = false }`.
  - Si el `iframe` no existe, no hace nada. Un error síncrono de la llamada cae en el mismo `catch` (va dentro del `try`).
  - Un solo aviso, y ninguno con el componente desmontado (`useMontado`). Es la regla de errores del frontend: `try/catch/finally` y un aviso con `sonner`.
- **Qué entra en pantalla completa:** el `iframe` mismo, no nuestro contenedor. Así el teclado queda en el reproductor y nada nuestro queda encima.
  - `sandbox`, `allow` y `allowFullScreen` no cambian: la petición es de nuestra página sobre un elemento suyo (verificado por el manager).
- **Salir:** con lo del navegador (Esc, el gesto de atrás en Android o su propio control); no hay botón nuestro.
  - **(PARADA del programador del 2026-12-01: la marca `entroRef` pasa a `iframeEnPantallaCompletaRef`, con el elemento o `null`; manda §E-01g2b.P.)** **(Corregido por M-01 de la revisión)** El gancho es `usePantallaCompleta(iframeRef, botonRef)`, nuevo en `features/clases/hooks.ts`, con una ref propia, `entroRef`. Escucha `fullscreenchange` en `document`.
  - Con cada evento lee `const actual = document.fullscreenElement ?? null` (N-02) y decide:
    - si `actual === iframeRef.current` (y no es `null`), este reproductor entró: `entroRef.current = true`;
    - si `entroRef.current` y `actual !== iframeRef.current`, este reproductor salió: `entroRef.current = false`, y **solo si** `actual === null` y `focoPerdido(document)`, lleva el foco a **su** botón (si sigue montado). Si el foco quedó en el reproductor, no lo mueve;
    - en cualquier otro caso no hace nada: un reproductor que no entró nunca mueve el foco.
  - Quita la escucha al desmontar. Sin tipos en `hooks.ts`: lo que devuelva se infiere (N-05).
  - **Dónde se llama:** al principio de `ReproductorDeGrabacion`, antes de elegir la rama (las reglas de los ganchos). En la rama `video`, `iframeRef.current` es `null` y el gancho nunca marca ni mueve nada.
- **Los vecinos del mismo mecanismo (regla de hermanos de M-01), uno por uno:**
  - **Dos grabaciones abiertas (DH-38 (a)) y la salida:** cada reproductor tiene su gancho y su `entroRef`. Al salir de la pantalla completa de una, solo el que entró enfoca su botón; el otro no se mueve. Esto vale en los dos órdenes de apertura, sea cual sea el orden de las escuchas. Lo fija VIVO-1G2B-05 (b).
  - **Dos grabaciones abiertas y el rechazo:** el aviso lo da el manejador de la fila que se pulsó, en su `catch`. Los ganchos no avisan, así que hay **un solo** aviso, GR-20, y el foco sigue en el botón pulsado. Lo fija VIVO-1G2B-04 (b).
  - **Pedir la pantalla completa en una fila con otra ya en pantalla completa:** la guarda (`(document.fullscreenElement ?? null) !== null`) no pide nada; no hay pantalla completa anidada. Lo fija VIVO-1G2B-03.
  - **Si otro elemento quedara en pantalla completa por encima** (el navegador apila las pantallas completas): el reproductor que había entrado ve `actual !== iframe` distinto de `null`. Olvida que entró y no mueve el foco. Al salir de esa otra, si el navegador vuelve a su `iframe`, lo marca otra vez.
  - **Si otro elemento de la página pide la pantalla completa:** hoy nada más en `src/` la pide (`rg requestFullscreen frontend/src` no da nada). Si llegara a pasar, ningún reproductor la marca como suya: ninguno mueve el foco al salir.
    - El `<video>` de nuestra copia usa la pantalla completa de su propio control: su elemento no es un `iframe` nuestro, así que no lo marca ningún gancho.
    - Si el contenido del `iframe` pidiera su propia pantalla completa, para nuestra página el elemento en pantalla completa sigue siendo ese `iframe`. Se trata como nuestra (al salir, el foco perdido vuelve a su botón), y eso está bien.
  - **Cerrar, recargar o desmontar la fila estando en pantalla completa:** el navegador sale solo al quitar el `iframe`. El gancho de esa fila ya quitó su escucha al desmontarse, y los de las otras filas no habían entrado: ninguno mueve el foco. Lo atiende el bloque, como hoy (la vecina o el `h2`, §7.35); ningún gancho enfoca un botón desmontado. Lo fija VIVO-1G2B-05 (c).
- **En una clase archivada:** el botón aparece igual. No escribe nada (§7.32: solo se ocultan los controles de escritura).

### §E-01g2b.3. C1: «Ir a Recursos» lleva a «Grabaciones»
- **El enlace** (`en-vivo-view.tsx:63`): `<Link to={`${baseDeClase(perspectiva, claseId)}/recursos`} state={ESTADO_HACIA_GRABACIONES} …>`.
  - El `href` no cambia (VIVO-1G2-15). No se usa `#grabaciones`: `features/auth/hooks.ts:218` lee el `hash`.
- **Lo compartido** (regla 9), en `lib/ruta-de-clase.ts`, que ya usan `features/clases` y `features/envivo`:
  - `type EstadoHaciaGrabaciones = { seccion: "grabaciones" }` (este archivo ya exporta el tipo `Perspectiva`);
  - `ESTADO_HACIA_GRABACIONES: EstadoHaciaGrabaciones = { seccion: "grabaciones" }`;
  - `vaHaciaGrabaciones(estado: unknown): boolean`, que solo es cierta para un objeto con `seccion === "grabaciones"`.
- **El gancho** `useIrAGrabacionesAlLlegar(encabezadoRef)`, en `features/clases/hooks.ts`, que llama `BloqueDeGrabaciones`:
  - lee `useLocation()`;
  - si `vaHaciaGrabaciones(location.state)` y esa **llegada** no se atendió todavía, la marca como atendida y enfoca el `h2` «Grabaciones» con `focus()`. `focus()` lo desplaza a la vista, y el lector de pantalla lo anuncia.
  - **(N-03 de la revisión) Las dos cosas van en un efecto, nunca durante el render:** `useEffect(() => { … }, [location, encabezadoRef])`.
    - En `StrictMode` (lo usa `main.tsx`), el efecto corre dos veces al montar. La segunda pasada encuentra la llegada ya marcada y no hace nada.
    - El render no escribe en el `WeakSet` ni toca el foco.
  - No compara el `pathname` (`estatico-02c-r1:108`).
- **La memoria de las llegadas atendidas (N-01 de la verificación de la propuesta):** un `WeakSet<object>` a nivel de módulo en `hooks.ts`, con **el objeto `location`** como llave. No es una ref del componente ni `location.key`:
  - **Atrás, adelante y una navegación nueva:** React Router crea un objeto `location` nuevo en cada navegación, también al volver con atrás a la misma entrada, que conserva su `key` y su `state`. Cada vuelta es una llegada nueva: el foco va a «Grabaciones», como aprobó el humano.
  - **Un montaje nuevo del bloque sin navegar:** cualquier remontaje bajo el mismo estado del router ve el mismo objeto `location`, ya atendido. No roba el foco a quien ya está usando la página (por ejemplo, con «Ver grabación» abierta).
    - Con una ref, un remontaje volvería a enfocar el `h2`. Con «una vez por `location.key`», atrás no volvería a llevar a «Grabaciones», contra lo que aprobó el humano.
  - **Al recargar la página:** el historial del navegador conserva `state` y `key`, y la memoria del módulo empieza vacía. La primera llegada se atiende: vuelve a «Grabaciones», como aprobó el humano.
  - Es memoria fuera del componente, como pide `CLAUDE.md` para lo que debe durar más que el montaje. Con un `WeakSet`, lo que el router ya no usa no se retiene.
- **El estado nunca se limpia** con `navigate(…, { replace: true })` ni de otra forma. Eso crea otra `location.key` en la misma ruta, y `useRecargarAlPulsarLaSeccion` la tomaría como pulsar «Recursos» (una recarga de más).
- **Cómo convive con lo que hay:**
  - Llegar desde «Clases en vivo» es otra ruta: Recursos se monta de nuevo y su primera `location.key` no cuenta como pulsar la sección.
  - Pulsar «Recursos» en la barra de la clase, estando ahí o desde otra sección, no lleva estado: el foco no va a «Grabaciones» y la sección se recarga como hoy.
  - Saltar a Recursos de otra clase no lleva estado.
  - Los ganchos de foco de Recursos (`recursos-view.tsx:90-124`, las secciones y las filas) y los del bloque (`bloque-de-grabaciones.tsx:98-125`) solo actúan con el foco perdido, al cambiar de clase o tras «Ver más». Un `h2` enfocado no es foco perdido.
- **(Enmienda de arranque de 01g2c: esta viñeta la reemplaza §E-01g2c.2; el anclaje no sostuvo el `h2` y la llegada ahora lo sostiene.)** **Mientras carga lo de arriba:**
  - el `h2` se pinta desde el primer render, en carga, en error, vacío y con datos (`bloque-de-grabaciones.tsx:177-180`);
  - los bloques de recursos pueden llegar después y crecer por encima. En Chrome, Edge y Firefox, el anclaje de desplazamiento del navegador mantiene a la vista el elemento enfocado; en Safari no está verificado (comprobación, punto 5);
  - el código no vuelve a desplazar la página, para no pelear con la persona.
- **Si la vista de Recursos se reemplaza por un mensaje** (sin acceso o un error de la clase): el bloque no se monta y no hay a dónde llevar el foco; lo atiende `ClaseLayout`, como hoy.

### §E-01g2b.4. Matriz de avisos y recargas, foco y caminos
| Disparador | Bien | Rechazo o falla | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|
| «Ver en pantalla completa» (sin petición a la API; no aplican R, D, 409 ni 5xx) | el `iframe` en pantalla completa; el foco, en el reproductor | **un** aviso, GR-20; el foco sigue en el botón; el enlace sigue a la vista | dos clics seguidos: **una** llamada (la ref); con pantalla completa ya puesta, ninguna | ningún aviso |
| `fullscreenchange` al salir **(M-01)** | solo el reproductor que entró actúa: con el foco perdido, a **su** botón; con el foco en el reproductor, no se mueve. Los demás reproductores abiertos no hacen nada | — | con dos filas abiertas, el que entró y ninguno más | sin escucha (se quitó al desmontar) |
| La fila sale estando en pantalla completa | el navegador sale; el foco, a la vecina o al `h2` (el bloque) | — | — | — |
| Llegar con «Ir a Recursos» (sin petición propia) | el foco y la página van al `h2` «Grabaciones», con el bloque en carga, en error (su nota en línea, sin aviso), vacío o con datos | si Recursos se reemplaza por un mensaje, no hay `h2`: el foco lo atiende `ClaseLayout`; ante un error que redirige (`401`, `ACCESO_RESTRINGIDO`), redirige `apiClient`, sin aviso | — | — |

- Ningún aviso nuevo de recarga: las consultas de Recursos y de «Grabaciones» no cambian, y C1 no dispara ninguna petición.

**Frases de recuperación:**
- **GR-20** («…Ábrela en otra pestaña.») tiene dos caminos, y los dos se prueban:
  - pulsar «Abrir en otra pestaña», que sigue a la vista, con la URL de la reproducción, después del aviso;
  - repetir «Ver en pantalla completa», que vuelve a llamar a la API.
- **«Ir a Recursos»** no es una frase de recuperación, pero sus caminos se prueban con el router real (`rutas` de `app/router`) y la configuración de `app/providers.tsx`:
  - pulsarlo desde «Clases en vivo», en las tres perspectivas y en una clase archivada;
  - atrás a «Clases en vivo» y adelante;
  - de «Grabaciones» a otra sección y volver con atrás;
  - recargar (un router nuevo cuyo historial empieza en esa entrada, con su `state`);
  - pulsar «Recursos» estando ahí;
  - llegar a Recursos por la barra sin estado;
  - saltar a Recursos de otra clase.
  - Un caso por camino, con lo que hace cada uno según §E-01g2b.3.
- GR-12, GR-04 y GR-05 no cambian de texto ni de caminos.

### §E-01g2b.5. Textos, `docs/DESIGN.md` y `CLAUDE.md`
**Textos nuevos, ya aprobados por el humano** (DH-45 (a), 2026-12-01), en `TEXTOS_GRABACIONES` de `features/clases/data.ts`:
- `pantallaCompleta: "Ver en pantalla completa"` (GR-19);
- `pantallaCompletaFallida: "No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña."` (GR-20).

Ninguno más: GR-12, GR-17 y GR-18 no cambian.

**`docs/DESIGN.md` §7.35** (va en "Se toca"; lo transcribe el orquestador con la autorización del humano y lo verifica el manager):
- En la viñeta «"Grabaciones" en Recursos (ENVIVO-01g2)», **se cambia la oración:**
  - «Abierta, debajo de la fila va el reproductor a todo el ancho, en 16:9, con `--radius-row` y borde de 1 px en `--border`: el reproductor del proveedor dentro de la página y, siempre debajo, «Si el reproductor no carga, ábrelo en otra pestaña.» (`--text-small`, `--muted-foreground`) y el enlace «Abrir en otra pestaña» (tamaño `enlace`, icono `ExternalLink`, en una pestaña nueva); con la copia propia, el reproductor de video del navegador, sin el aviso ni el enlace.»
- **por esta otra:**
  - «Abierta, debajo de la fila va el reproductor a todo el ancho, con `--radius-row` y borde de 1 px en `--border`. Con el reproductor del proveedor, primero «Si el reproductor no carga, ábrelo en otra pestaña.» (`--text-small`, `--muted-foreground`) y, en una línea, el enlace «Abrir en otra pestaña» (tamaño `enlace`, icono `ExternalLink`, en una pestaña nueva) y, solo donde el navegador ofrece la pantalla completa (en computadora, Android y iPad; en iPhone no), «Ver en pantalla completa» (`ghost`, `sm`, icono `Maximize`), que pone el reproductor en la pantalla completa del navegador; se sale con lo del navegador y, si el foco se perdió, vuelve al botón; si el navegador la rechaza, el aviso es «No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña.». Después, el reproductor del proveedor dentro de la página: en 16:9 desde 640 px (el mismo corte de la fila) y, por debajo, de 420 px de alto (`h-105`), sin pasar del alto de la ventana, porque en un ancho angosto el reproductor muestra su sección lateral. Con la copia propia, el reproductor de video del navegador en 16:9, sin el aviso, el enlace ni el botón.»
- En la primera viñeta de §7.35 («La página «Clases en vivo»…»), después de «el enlace «Ir a Recursos» (tamaño `enlace`; ENVIVO-01g2)», **se agrega:** «, que lleva a la sección «Grabaciones» de Recursos con el foco en su `h2`; volver a esa página con «atrás» o recargarla también lleva ahí, y pulsar «Recursos» en la barra de la clase sigue llevando al principio (ENVIVO-01g2b)».

**`CLAUDE.md`** (va en "Se toca"; lo transcribe el orquestador con la autorización del humano):
- En la fila del módulo `clases`, «con el reproductor del proveedor dentro de la página y «Abrir en otra pestaña», o nuestra copia en `<video>`» pasa a «con el reproductor del proveedor dentro de la página, «Abrir en otra pestaña» y, donde el navegador la ofrece, «Ver en pantalla completa», o nuestra copia en `<video>`».
- En "Ubicaciones compartidas", la línea de `lib/ruta-de-clase.ts` termina con: «, y el estado de la navegación que lleva a «Grabaciones» de Recursos (`ESTADO_HACIA_GRABACIONES`, `vaHaciaGrabaciones` y su tipo; lo pone `features/envivo` y lo lee `features/clases`; ENVIVO-01g2b)».

`ARCHITECTURE-ESSENTIALS.md` y `PRD.md`: nada.

### §E-01g2b.6. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**"Se toca": 11 archivos.** Salen de leer el código de las fuentes y de estas búsquedas:
- `rg -n "aspect-video|ATRIBUTOS_DEL_REPRODUCTOR|Abrir en otra pestaña|Si el reproductor no carga|closest\(\"\[id\]\"\)|_blank|-\[" frontend/src -g "*.test.*"`;
- `rg -n "Ir a Recursos|irARecursos|están en Recursos|ruta-de-clase|useLocation|location\.state|fullscreen" frontend/src -g "*.test.*"`.

1. `frontend/src/features/clases/components/reproductor-de-grabacion.tsx` (A1 y B1)
2. `frontend/src/features/clases/components/bloque-de-grabaciones.tsx` (llama a `useIrAGrabacionesAlLlegar`)
3. `frontend/src/features/clases/data.ts` (GR-19 y GR-20 en `TEXTOS_GRABACIONES`)
4. `frontend/src/features/clases/lib.ts` (`pantallaCompletaDisponible`)
5. `frontend/src/features/clases/hooks.ts` (`usePantallaCompleta` y `useIrAGrabacionesAlLlegar`, con el `WeakSet` del módulo)
6. `frontend/src/features/envivo/en-vivo-view.tsx` (el `state` del enlace)
7. `frontend/src/lib/ruta-de-clase.ts` (`ESTADO_HACIA_GRABACIONES`, `vaHaciaGrabaciones` y su tipo)
8. `frontend/src/features/clases/reproductor-01g2b.test.tsx` (nuevo; VIVO-1G2B-01 a 05)
9. `frontend/src/features/clases/caminos-01g2b.test.tsx` (nuevo; VIVO-1G2B-06 a 11)
10. `docs/DESIGN.md` (§7.35, el texto de §E-01g2b.5)
11. `CLAUDE.md` (las dos líneas de §E-01g2b.5)

**"No se toca"** (base: el commit de 01e2):
- `backend/`, `shared/` e `infra/` enteros; los `.env*`, `.claude/` y `AGENTS.md`; los documentos de `docs/` fuera de los dos de arriba y de la carpeta del encargo;
- de `frontend/src`, todo salvo los siete archivos de producción y las dos pruebas nuevas de arriba. En particular:
  - `fila-de-grabacion.tsx`, `recursos-view.tsx` y `features/clases/types.ts` (sin tipos nuevos: el de C1 va en `lib/ruta-de-clase.ts`, y lo de los ganchos se infiere);
  - `features/envivo/data.ts` (GR-17 y GR-18 no cambian);
  - `components/seccion/`, `components/foco/`, `components/en-vivo/`, `app/` y `services/`;
- toda prueba existente, normal o `*.ataque`.

**Lista cerrada de pruebas normales que el programador puede cambiar: vacía.** La confirmo con el grep que pide `AGENTS.md`:
- **Llamadas a funciones cuya firma cambia:** ninguna. `ReproductorDeGrabacion` conserva sus props; `EnVivoView` y `BloqueDeGrabaciones`, las suyas.
- **Dobles de tipos que ganan o pierden campos:** ninguno.
- **Aserciones sobre textos que cambian:** ninguna. GR-12, GR-17 y GR-18 no cambian, y ninguna prueba fija las llaves de `TEXTOS_GRABACIONES` ni de `TEXTOS_EN_VIVO` (`rg "TEXTOS_GRABACIONES|TEXTOS_EN_VIVO" -g "*.test.*"` no da nada).
- **El orden del DOM:** ninguna prueba de 01g2 lo fija (verificado por el manager). Las que usan `closest("[id]")`, `closest("li")` y `closest("section")` siguen igual con el `id` en el `div` exterior.

**Una prueba normal no inventariada que quede en rojo: PARADA** del programador, con el archivo, el caso y por qué falla.

**C-n: ninguno**, ni en la ronda 0 ni en la ronda 0 bis. Confirmado: ninguna `*.ataque` fija lo que cambia. El siguiente número libre sigue siendo C-49.

**Vigiladas** (no cambian; lo nuevo no debe romperlas):
- `styles/clases-r1.ataque` V-06: 112 `enEspera=` (`reproductor-de-grabacion.tsx`: 0), ningún `disabled`;
- `components/layout/estatico-r1.ataque:138`: la lista exacta de valores arbitrarios, sin corchetes nuevos;
- `features/envivo/estatico-01f` VIVO-1F27 (c): en `en-vivo-view.tsx`, ni «Ocultar», ni `target=`, ni `rel=`, ni valores arbitrarios (`state=` sí se permite);
- `features/clases/traduccion-01g2`, VIVO-1G2-18:
  - (c): `_blank` una sola vez en el reproductor, con `rel`;
  - (d): el `sandbox` sale de `ATRIBUTOS_DEL_REPRODUCTOR`;
  - (f): ningún texto suelto en el JSX ni `aria-label`, `title` o `alt` literales;
- `features/tareas/entregas-01d-r1.ataque:896`: dónde hay `_blank` en todo `src/`;
- `features/clases/estatico-02c-r1.ataque:108` y `:135`: nadie compara el `pathname`, y la lista de quién llama a `perspectivaDeRuta` no cambia;
- `features/clases/refactor-01c-r1.ataque:407` y `:420`: `lib/ruta-de-clase.ts` sin `?? []`, `fetch(`, `console.` ni `_blank`, y `lib/` no importa de `features/`;
- `features/clases/ver-mas-01e-r3.ataque:314`: en `lib.ts`, `hooks.ts` y `data.ts`, ningún `type` ni `interface` salvo `Props`, ni `disabled`, ni `?? []`, ni valores arbitrarios;
- `features/clases/estatico-03c1-r1.ataque`: en `hooks.ts`, sin tipos `Medida…` y sin la escala anulada;
- `lib/guardas-de-doble-clic-estatico` y `lib/guardas-ch4-r1.ataque`: el botón no es una mutación ni un `refetch`;
- `components/layout/barra-inferior-01h2` y las demás de las 36 que leen todo `src/`;
- `features/clases/caminos-01g2` VIVO-1G2-15: el `href` de «Ir a Recursos» y el `h2` al llegar;
- `features/clases/reproductor-01g2` VIVO-1G2-04: los atributos del `iframe` y `aria-controls`;
- `features/clases/grabaciones-01g2` VIVO-1G2-19 (b): en el administrador, todo control del bloque dentro del contexto opaco y denso. Sin la API en jsdom el botón no se pinta; en la prueba nueva, con la API simulada, también va dentro.

### §E-01g2b.7. Los inventarios (1) a (7) (contra el árbol de hoy, que vale para la base)
1. **Pruebas que leen el código:**
   - Las 36 que leen todo `src/` (por grep). De ellas, 13 nombran alguno de los archivos que cambian; todas siguen en verde con lo de esta enmienda (verificado por el manager). Son las vigiladas de §E-01g2b.6.
   - **Consultas de `alert` sobre todo el documento:** GR-20 sale con `toast.error` solo cuando la API rechaza, y eso solo pasa en las pruebas nuevas. Ningún camino de las existentes lo provoca.
   - Ninguna prueba del backend lee el frontend.
2. **Conducta por conteo o sin observador:**
   - C1 no pide nada ni navega. Por eso no cambian los conteos de peticiones de Recursos (`recursos-03d`, `recursos-caminos-03d`, `recargas-ch6*` y `ver-mas-ch6`) ni las recargas al pulsar la sección (`estado-por-id-ch6*` y `avisos-al-redirigir-ch6`).
   - **Con la vista desmontada:** B1 no avisa (`useMontado`), y la escucha de `fullscreenchange` se quita al desmontar.
3. **Mutaciones que cambian lo que muestra una vista:** ninguna; 01g2b no agrega mutaciones ni peticiones.
4. **Claves de caché nuevas:** ninguna.
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna.
6. **El foco** (§E-01g2b.4):
   - el botón que desaparece: al cerrar la grabación lo quita «Ocultar grabación», que conserva el foco; la fila que sale lo pasa a la vecina o al `h2`;
   - la salida de la pantalla completa, con el foco perdido, va al botón;
   - la clase que pasa a solo lectura no quita el botón;
   - la llegada con «Ir a Recursos» lleva el foco al `h2` «Grabaciones».
   - Nunca a `<body>`.
7. **Pruebas que fijan un conjunto exacto** de claves, códigos, textos, campos o exportaciones de lo que cambia:
   - `rg -n "Object\.(keys|entries)\(|toHaveLength\(|toEqual\(\[" frontend/src/features/clases/traduccion-01g2.test.ts frontend/src/styles/clases-r1.ataque.test.ts frontend/src/features/clases/reexportaciones-01c.test.ts frontend/src/features/clases/refactor-01c-r1.ataque.test.tsx`;
   - la cuenta de `enEspera=` (no cambia);
   - los símbolos movidos a `lib/ruta-de-clase.ts` (`refactor-01c-r1:429`: dónde se define cada uno, que no cambia con dos exportaciones nuevas);
   - las importaciones de `reexportaciones-01c` (no fijan el conjunto);
   - **ninguna otra entra.**

### §E-01g2b.8. Pruebas, comprobación humana, riesgos y pasos
**Pruebas requeridas** (`VIVO-1G2B-01` a `VIVO-1G2B-11`; el prefijo no choca con `VIVO-1G2-…` en `npx vitest list`, porque hoy `rg "VIVO-1G2B|ATQ-1G2B"` no da nada; los ataques del tester usan `ATQ-1G2B-…`).
- **Cómo se monta:** con el router real (`rutas` de `app/router`) y la configuración de TanStack Query de `app/providers.tsx`.
- **Cómo se simula la API de pantalla completa**, que jsdom no tiene:
  - `Object.defineProperty(document, "fullscreenEnabled", { value, configurable: true })`;
  - `HTMLIFrameElement.prototype.requestFullscreen` y `document.documentElement.requestFullscreen` como espías;
  - un getter de `document.fullscreenElement`;
  - `document.dispatchEvent(new Event("fullscreenchange"))`.
  - Cada caso restaura lo que tocó.
- **Las guardas** se comprueban quitándolas (mutación real, restaurada).

`features/clases/reproductor-01g2b.test.tsx`:
- **VIVO-1G2B-01 (A1):**
  - en la rama del proveedor, la nota GR-12 y «Abrir en otra pestaña» van antes del `iframe` en el DOM (`compareDocumentPosition`), y el botón (con la API simulada) va después del enlace y antes del `iframe`;
  - `aria-controls` es el `id` del `div` exterior, y `iframe.closest("[id]")` es ese `div`;
  - la rama `video` no tiene nota, enlace ni botón;
  - **estática** (con `?raw` del reproductor): el contenedor del `iframe` lleva `aspect-video`, `max-sm:aspect-auto`, `max-sm:h-105` y `max-sm:max-h-svh`, y el `video` lleva `aspect-video` y ninguna de las tres de `max-sm:`. El alto real lo mira la comprobación humana.
- **VIVO-1G2B-02 (B1, cuándo aparece):**
  - `pantallaCompletaDisponible` es falsa sin la propiedad, con `false`, o con `true` pero sin `requestFullscreen` función; es verdadera con las dos;
  - sin la API no hay botón; con ella está, con el nombre «Ver en pantalla completa Grabación 1»;
  - no aparece en la rama `video`, nunca lleva `disabled` ni `aria-disabled`, y aparece también en una clase archivada.
- **VIVO-1G2B-03 (B1, el clic, N-02):**
  - el espía del `iframe` de esa fila (`this` es ese `iframe`) se llama **una vez y en el mismo turno**: se afirma justo después de `fireEvent.click`, sin `await` ni `waitFor`;
  - un segundo clic con la promesa pendiente no lo llama otra vez, y con `document.fullscreenElement` puesto, tampoco: también **con el `iframe` de otra fila en pantalla completa** (dos filas abiertas; M-01, hermano);
  - **(N-02)** sin definir `document.fullscreenElement` (`undefined`, como en jsdom), el clic sí llama;
  - **mutación:** sin la ref, el doble clic da dos llamadas; con un `await` antes de la llamada, la afirmación sincrónica falla; con `!== null` en lugar de `(… ?? null) !== null`, el caso sin la propiedad no llama y falla.
- **VIVO-1G2B-04 (B1, el rechazo):**
  - (a) **un** aviso, GR-20, con el foco en el botón;
  - el enlace sigue a la vista con la URL de la reproducción (camino 1 de GR-20), y repetir el botón vuelve a llamar (camino 2);
  - desmontar antes del rechazo no da ningún aviso;
  - **(b) (M-01, hermano)** con dos filas abiertas, el rechazo en la segunda da **un solo** aviso, el foco sigue en el botón de la segunda y la primera no cambia.
- **VIVO-1G2B-05 (B1, la salida; corregida por M-01):**
  - (a) con una fila abierta: después de entrar (`fullscreenElement` = su `iframe` y el evento), al salir con `fullscreenElement` en `null` y el foco en `<body>`, el foco va a su botón; con el foco en el `iframe`, no se mueve; después de desmontar, el evento no mueve nada ni falla;
  - **(b) con dos filas abiertas, en los dos órdenes de apertura** (primero la 1 y después la 2, y al revés, para que las escuchas queden en los dos órdenes):
    - entrar y salir con la segunda, con el foco perdido, lleva el foco al botón de la segunda;
    - el botón de la primera no recibe el foco en ningún momento: un `focus` escuchado en él no se dispara;
    - lo mismo al revés con la primera;
    - una salida sin entrada previa de ninguna (un `fullscreenchange` con `null` sin haber entrado) no mueve el foco;
    - **mutación:** sin `entroRef` (todo gancho actúa al ver `null`), el foco termina en el botón equivocado en uno de los dos órdenes, o el de la otra fila recibe el foco, y el caso falla;
  - **(c)** si la fila sale de la lista (una recarga sin ella) o se desmonta estando en pantalla completa, con otra fila abierta: el foco va al «Ver grabación» de la vecina o, sin ella, al `h2`, nunca a `<body>`; el botón de la otra fila abierta no lo recibe;
  - **(d)** la pantalla completa de otro elemento (un `div` de la prueba como `fullscreenElement`, y después `null`): ningún reproductor mueve el foco.

`features/clases/caminos-01g2b.test.tsx`:
- **VIVO-1G2B-06 (C1, lo compartido):** `vaHaciaGrabaciones` con `null`, `undefined`, `{}`, `{ seccion: "otra" }`, una cadena y `ESTADO_HACIA_GRABACIONES`; y `ESTADO_HACIA_GRABACIONES` es `{ seccion: "grabaciones" }`.
- **VIVO-1G2B-07 (C1, la llegada):**
  - en las tres perspectivas y en una clase archivada, pulsar «Ir a Recursos» deja `document.activeElement` en el `h2` «Grabaciones»;
  - con la lista de grabaciones en carga, con datos, vacía y en error;
  - el `href` sigue siendo el de hoy, y `router.state.location.state` es `ESTADO_HACIA_GRABACIONES`.
- **VIVO-1G2B-08 (C1, atrás, adelante y recargar):**
  - atrás a «Clases en vivo» y adelante: el foco vuelve al `h2`;
  - de Recursos a «Avisos» y atrás: lo mismo;
  - **recargar (corregido por N-01 de la revisión):** un router nuevo, con `createMemoryRouter(rutas, { initialEntries: [{ pathname, state: ESTADO_HACIA_GRABACIONES }] })`, **sin reiniciar módulos** (nada de `vi.resetModules` ni de importaciones dinámicas, que pueden cargar otra copia de React o de `react-router`). El foco va al `h2`.
    - Basta porque la llave del `WeakSet` es el **objeto** `location`: el router nuevo arma uno que la memoria nunca vio.
    - El caso corre después de una llegada anterior en el mismo archivo, así que afirma también que la memoria del módulo sí la tiene: un remontaje sin navegar bajo la `location` anterior no enfoca (lo mismo que VIVO-1G2B-10).
- **VIVO-1G2B-09 (C1, sin estado):**
  - pulsar «Recursos» estando ahí con el estado no mueve el foco al `h2` y recarga como hoy: se pide lo que pide hoy la política de CHORE-06, por conteo de peticiones;
  - llegar a Recursos por la barra, o a Recursos de otra clase, no mueve el foco.
- **VIVO-1G2B-10 (C1, sin robar el foco):**
  - después de llegar, la persona pulsa «Ver grabación»; una recarga de las grabaciones o de los recursos no devuelve el foco al `h2`;
  - con un componente de prueba que monta dos veces el gancho bajo el mismo `location`, el segundo montaje no enfoca;
  - **(N-03 de la revisión)** la llegada, montada bajo `<StrictMode>` (como `contrasena-r1.ataque`), enfoca el `h2` una sola vez: un `focus` escuchado en él se dispara una vez. Y después de mover el foco a «Ver grabación», la segunda pasada del efecto no lo devuelve;
  - **mutación:** sin el `WeakSet` (con una ref del componente), el segundo montaje enfoca y el caso falla. Que la marca y el enfoque vayan en el efecto lo revisa el manager en el código (una lectura del render no se puede vigilar con una mutación fiable).
- **VIVO-1G2B-11 (C1, nunca se limpia el estado):**
  - después de llegar, `router.state.location.key` es la misma y no hubo una navegación de reemplazo (un espía de `router.navigate`, o la cuenta de entradas del historial);
  - la recarga de Recursos no se disparó: el número de peticiones es el de la llegada.

**Comprobación humana** (máximo 10 minutos y 7 puntos; solo lo que jsdom no ve; lo abre el humano, ningún agente). Con una grabación del proveedor en una clase de prueba:
1. **Teléfono, a unos 360 px, «Ver grabación»:** la nota y «Abrir en otra pestaña» se ven arriba sin desplazarse; el reproductor mide unos 420 px de alto, con la sección lateral entera; al tocar su flecha, la presentación se ve.
2. **Computadora, a 1280 px:** el reproductor sigue en 16:9, con la nota, el enlace y el botón encima.
3. **Computadora, Chrome o Edge, «Ver en pantalla completa»:** ocupa toda la pantalla; Esc sale y el foco queda en el botón.
4. **Android o iPad,** lo que tengas: el botón aparece y funciona. **iPhone, si lo tienes:** el botón no aparece y queda el enlace. Sin iPhone, se registra como no verificado.
5. **«Clases en vivo» → «Ir a Recursos»,** en computadora (y en iPhone, si lo tienes), la primera vez que abres Recursos: llegas con «Grabaciones» arriba de la pantalla, aunque lo de arriba termine de cargar después.
6. **En esa página, recarga (F5); después ve a «Avisos» y vuelve con «atrás»:** las dos veces vuelves a «Grabaciones». Pulsar «Recursos» en la barra de la clase lleva al principio.
7. **Con el teclado:** después de «Ir a Recursos», Tab avanza de «Grabaciones» a «Ver grabación» de la primera fila.

**No verificado por decisión del humano, cubierto por pruebas automáticas:** el orden del DOM y del foco, la guarda del botón, el aviso de rechazo, el foco al salir, el estado de la navegación por cada camino y la rama `video`.

**Puntos de ataque para el tester (01g2b):**
- dos clics seguidos en «Ver en pantalla completa»; uno con la pantalla completa ya puesta; la API que dice que sí y rechaza; la que lanza en el mismo turno;
- salir de la pantalla completa con el foco en el `iframe` o en `<body>`; la fila que sale de la lista estando en pantalla completa; dos grabaciones abiertas a la vez y la pantalla completa de una;
- `location.state` con formas raras (`null`, otra sección o un objeto con más llaves);
- llegar, abrir una grabación y forzar una recarga o un remontaje: el foco no debe volver al `h2`;
- atrás, adelante y recargar en distinto orden, y una clase que pasa a archivada con la página abierta;
- «Ocultar» en un comentario o en un `.tsx` nuevo, un tipo en `hooks.ts` y un `disabled` (N-05);
- ningún valor arbitrario nuevo ni color suelto.

**Riesgos que se suman:**
- **(Enmienda de arranque de 01g2c: R-37 y R-38 ocurrieron en Chromium en la comprobación de 01g2b; los reemplaza §E-01g2c.)** **R-37. El anclaje de desplazamiento en Safari:** si no mantiene a la vista el `h2` mientras cargan los bloques de arriba, la persona llega con el foco en «Grabaciones», pero la página puede quedar más arriba. El código no vuelve a desplazar la página. Se mira en el punto 5.
- **R-38. Al recargar,** el navegador puede restaurar después su propio desplazamiento y mover la página. El foco sigue en el `h2`. Se mira en el punto 6.
- **R-39. Lo que el reproductor del proveedor muestra en pantalla completa es suyo:** en un ancho que le parezca angosto, puede seguir con la sección lateral (puntos 3 y 4).
- **R-40. La memoria del `WeakSet` depende de que React Router cree un objeto `location` por navegación,** también al volver a la misma entrada. Lo fijan VIVO-1G2B-08 y 10; si una versión nueva lo cambia, esos casos lo dicen.

**Pasos de 01g2b:**
1. El orquestador, después del commit de 01e2, anota su hash como base en `aprobacion.md` y hace la pregunta de "Trabajo en paralelo" (no hace falta Docker).
2. Tester, ronda 0: no hay C-n. Confirma con el grep de §E-01g2b.6 que ninguna `*.ataque` cambia; si una cambiara, PARADA.
3. Programador, en orden:
   - `lib/ruta-de-clase.ts`;
   - `features/clases/data.ts`, `lib.ts` y `hooks.ts`, con las pruebas en rojo primero;
   - `reproductor-de-grabacion.tsx` y `bloque-de-grabaciones.tsx`;
   - `en-vivo-view.tsx`;
   - las dos pruebas nuevas.
   - Las guardas se comprueban quitándolas:
     - en B1: la ref y el orden del clic, `entroRef` (M-01) y el `?? null` (N-02);
     - en C1: el `WeakSet`;
     - la comprobación de la API.
   - **Recordatorios (N-05):**
     - ningún «Ocultar» en un `.tsx` nuevo ni en un comentario de `en-vivo-view.tsx` (VIVO-1F27 (c)), ni en ningún comentario de los archivos que cambian (V-17, la lección de 01g2);
     - ningún tipo en `hooks.ts`, `lib.ts` ni `data.ts` (`ver-mas-01e-r3:314`): el único tipo nuevo va en `lib/ruta-de-clase.ts`, y lo de los ganchos se infiere;
     - el botón de pantalla completa se oculta cuando no está disponible: nunca `disabled` ni `enEspera`;
     - los dos textos solo en `data.ts`, y ningún `aria-label`, `title` ni `alt` literal.
4. **Suites por ronda** (solo `frontend/`; ni `backend/` ni `shared/` cambian, así que no se corre el backend):
   - **Dónde:** en Git Bash, la herramienta Bash de los agentes, donde `rg` existe; nunca en PowerShell (M-04 de 01e).
   - **La selección (N-04 y la regla de `AGENTS.md` desde ENVIVO-01e2)** tiene cuatro partes:
     1. la suite de los módulos tocados: `src/features/clases`, `src/features/envivo` y `src/lib`;
     2. las 36 que leen todo `src/`, por grep;
     3. toda prueba que ejercita las pantallas que cambian o nombra los componentes que cambian, por grep. Las pantallas son Recursos (`…/recursos`) y «Clases en vivo» (`…/en-vivo`). Los componentes son `RecursosView`, `EnVivoView`, `BloqueDeGrabaciones`, `ReproductorDeGrabacion` y `FilaDeGrabacion`. Hoy son **63**;
     4. las dos nuevas.
     - Los ganchos y las funciones de `lib/ruta-de-clase.ts` y de `features/clases/hooks.ts` que ya existen no cambian de camino (solo se agregan exportaciones), así que no suman un grep propio. Lo nuevo lo cubren las dos pruebas nuevas, y `src/lib` va entero.
   - **La cifra de hoy:** las 36 y las 63 se solapan en 3 (`estatico-01f`, `traduccion-01g1` y `barra-inferior-01h2`). La unión es **96** por mi grep, más los tres directorios (**§E-01g2b.P: con las dos pruebas nuevas son 65 y la unión, 98**). No es casi toda la suite, así que se corre la selección, no la suite completa.
   - **En `frontend/`**, `npm run lint`, `npm run build` y:
     ```bash
     lectores=$(rg -l -g '*.test.{ts,tsx}' --glob '!**/.env' --glob '!**/.env.*' 'import\.meta\.glob[^"]*"/src/\*\*' src) && [ -n "$lectores" ] && pantallas=$(rg -l -g '*.test.{ts,tsx}' --glob '!**/.env' --glob '!**/.env.*' '/recursos[^a-z/-]|/en-vivo[^a-z/-]|RecursosView|EnVivoView|BloqueDeGrabaciones|ReproductorDeGrabacion|FilaDeGrabacion' src) && [ -n "$pantallas" ] && seleccion=$(printf '%s\n' $lectores $pantallas | sort -u) && echo "pruebas que leen todo src/: $(printf '%s\n' "$lectores" | wc -l); pruebas de las pantallas: $(printf '%s\n' "$pantallas" | wc -l); unión: $(printf '%s\n' "$seleccion" | wc -l)" && npx vitest run src/features/clases src/features/envivo src/lib $seleccion
     ```
     - El patrón de las pantallas no lleva comillas ni acentos graves: `[^a-z/-]` toma el carácter que cierra la ruta (comilla, acento grave o `?`) y deja fuera `/recursos/:id` y `/recursos-…`.
     - Con las dos pruebas nuevas, la cifra de las pantallas sube a 65. El resumen dice cuántas y cuáles entraron.
     - Si una de las dos listas sale vacía: PARADA.
   - **Sin `rg`:** las dos listas se arman con la herramienta Grep del agente (modo de archivos, cada patrón, ruta `frontend/src`, `glob` `*.test.{ts,tsx}`), y las cifras van igual al resumen.
   - El resumen verificable trae:
     - la tabla de "Pruebas requeridas", con el archivo y el título de cada caso;
     - los conteos de las corridas;
     - **la matriz de §E-01g2b.4 contrastada con el código** (`AGENTS.md`, "Matriz de avisos y recargas").
   - **El tester** usa la misma selección.
5. Tester: ronda 0 bis, nada. Después, los ataques.
6. Manager:
   - `lint` y `build` del frontend, y la suite completa del frontend (el backend no cambia);
   - verifica las dos transcripciones de `docs/DESIGN.md` y de `CLAUDE.md` contra §E-01g2b.5;
   - después, el commit de 01g2b. La comprobación humana va después del commit, como en 01g2.

### §E-01g2b.9. Respuesta a N-01 a N-05 de la verificación, y lo que va a `ESTADO.md`
**Respuesta, uno por uno, a los puntos de "Verificación de la propuesta de la comprobación de 01g2" de `revision.md`:**
- **N-01 · Recargar y atrás; la memoria. Aceptado** (§E-01g2b.3):
  - la memoria de las llegadas atendidas es un `WeakSet` del módulo, con el objeto `location` como llave;
  - atrás, adelante y recargar vuelven a llevar a «Grabaciones», como aprobó el humano en DH-46;
  - un remontaje sin navegar no roba el foco;
  - el estado nunca se limpia con `navigate(…, { replace: true })`.
  - Lo fijan VIVO-1G2B-08, 10 y 11.
- **N-02 · El momento del clic y el iPad. Aceptado** (§E-01g2b.2):
  - `requestFullscreen()` se llama en el mismo turno del clic, después de la guarda síncrona y antes de cualquier `await`, y VIVO-1G2B-03 lo afirma sin esperar;
  - el botón aparece en computadora, Android y iPad (iPadOS 16.4 y después), y en iPhone no.
- **N-03 · 640 frente a 768 px. Aceptado** (§E-01g2b.1): es el corte de la fila (`sm:flex-row`), y entre 640 y 767 px el 16:9 da casi los mismos 420 px.
- **N-04 · `src/lib` en la selección. Aceptado** (§E-01g2b.8, pasos, 4): la selección suma `src/lib`, las 36 que leen todo `src/` y, por la regla nueva de `AGENTS.md`, las pruebas de las pantallas y de los componentes que cambian, por grep, con su guarda y su cifra.
- **N-05 · Los recordatorios. Aceptado** (§E-01g2b.8, pasos, 3):
  - ningún «Ocultar» en un `.tsx`, tampoco en comentarios;
  - ningún tipo en `hooks.ts`, `lib.ts` ni `data.ts`;
  - el botón se oculta, nunca `disabled`;
  - los textos, en `data.ts`.

**No queda ninguna decisión del humano.** DH-44 (a), DH-45 (a), DH-46 (a) y DH-47 (a) están decididas, y GR-19 y GR-20 aprobados. Lo único que el humano autoriza son las dos transcripciones de §E-01g2b.5, en `docs/DESIGN.md` y en `CLAUDE.md`.

**Filas de `docs/ESTADO.md` §3** (las escribe el orquestador):
- «ENVIVO-01g2, comprobación humana (A, B y C)»: **decidida el 2026-12-01 (DH-44 a DH-47) y planeada en §E-01g2b**. Se cierra con el commit de 01g2b.
- Nueva: «ENVIVO-01g2b: su comprobación humana (7 puntos de §E-01g2b.8), después del commit; sin iPhone, el punto 4 en iPhone y el 5 en Safari quedan no verificados (R-37) | El humano | `plan.md`, §E-01g2b.8».
- Nueva: «ENVIVO-01g2b (R-39): en pantalla completa, el diseño interno del reproductor es del proveedor | DEPLOY (piloto) | `plan.md`, §E-01g2b.8».

### §E-01g2b.R. Corrección de la revisión del manager (2026-12-01): M-01 y N-01 a N-03
Respuesta, uno por uno, a "Revisión de la enmienda de arranque de 01g2b" de `revision.md`. Todo cambia dentro de §E-01g2b y en la línea de Estado; §E-01e2 no se toca.

- **M-01 · Con dos grabaciones abiertas, la salida podía llevar el foco a otra fila. Aceptado y corregido** (§E-01g2b.2, «Salir»):
  - el gancho es `usePantallaCompleta(iframeRef, botonRef)`, con una ref propia, `entroRef`;
  - al entrar (`(document.fullscreenElement ?? null) === iframeRef.current`), ese reproductor recuerda que entró;
  - al salir, solo él mueve el foco, a su botón, si se perdió, y lo olvida. Un reproductor que no entró nunca mueve el foco;
  - el gancho se llama al principio del componente; en la rama `video` no marca nada;
  - la matriz de §E-01g2b.4 lo dice.
  - **Los vecinos del mismo mecanismo,** uno por uno, en §E-01g2b.2: dos reproductores y la salida; dos reproductores y el rechazo (un solo aviso, del manejador de la fila pulsada); pedir en una fila con otra en pantalla completa (la guarda no pide); otra pantalla completa apilada encima; la pantalla completa de otro elemento o del contenido del `iframe`; y cerrar, recargar o desmontar la fila estando en pantalla completa.
  - **Las pruebas:**
    - VIVO-1G2B-05 suma (b), dos filas abiertas en los dos órdenes de apertura, con su mutación sin `entroRef`; (c), la fila que sale con otra abierta; y (d), la pantalla completa de otro elemento;
    - VIVO-1G2B-04 (b) cubre el rechazo con dos filas;
    - VIVO-1G2B-03 cubre la otra fila en pantalla completa.
- **N-01 · Recargar sin `vi.resetModules`. Aceptado** (VIVO-1G2B-08):
  - un router nuevo, sin reiniciar módulos; basta porque la llave es el objeto `location`;
  - el caso afirma además que la memoria del módulo conserva la llegada anterior.
- **N-02 · La guarda con `?? null`. Aceptado:** la guarda del clic y la lectura del gancho usan `document.fullscreenElement ?? null`. VIVO-1G2B-03 suma el caso con la propiedad sin definir, y su mutación.
- **N-03 · Marcar y enfocar en un efecto. Aceptado** (§E-01g2b.3): `useEffect` sobre `location`, nunca en el render. VIVO-1G2B-10 suma la llegada bajo `<StrictMode>`, con un solo enfoque.

**Qué no cambia:**
- "Se toca" sigue en **11 archivos**;
- la selección de cada ronda y sus cifras (36, 63 y 96 hoy; las dos pruebas nuevas ya estaban contadas);
- la lista cerrada vacía y sin C-n;
- los textos de `docs/DESIGN.md` y de `CLAUDE.md` de §E-01g2b.5. Ya decían «si el foco se perdió, vuelve al botón», que con M-01 es el botón de ese reproductor;
- no hay decisiones nuevas del humano.

### §E-01g2b.P. PARADA del programador (2026-12-01): ATQ-CH4-33 y la marca de `usePantallaCompleta`
**El hecho** (verificado en el árbol de hoy, con la implementación de 01g2b sin commit, sobre la base `fa4ea20`):
- **La prueba:** `frontend/src/lib/guardas-ch4-r1.ataque.test.ts:97-106`, ATQ-CH4-33, del tester de CHORE-04, exige `[]`. Su regla: en cada archivo de producción, un `if (!<x>Ref.current) return` es falla si esa ref recibe en el mismo archivo una asignación que no sea `false` ni `null`.
- **Lo que la dispara:** `features/clases/hooks.ts:2368-2380` (`usePantallaCompleta`) tiene `entroRef = useRef(false)`, `entroRef.current = true` al entrar y `if (!entroRef.current) return` al salir. La prueba lo informa así: `"/src/features/clases/hooks.ts: if (!entroRef.current) return"`.
- **Lo demás:** es el único rojo de la selección («36; 65; unión: 98»).

**1 · Diagnóstico.**
- **Qué protege ATQ-CH4-33:** las guardas de doble clic de CHORE-04. La guarda correcta es `if (xRef.current) return` y después `xRef.current = true` antes de `mutate`.
  - La forma negada sobre una ref que se toma es una guarda **invertida**: corta cuando la acción no está en curso y deja pasar el segundo clic.
  - La prueba lo dice en su comentario de cabecera (líneas 3-9): CH4-01 «acepta una guarda negada», y esta regla cierra ese hueco.
- **`entroRef` cae en su expresión, no en su intención:**
  - no guarda ningún doble clic ni ninguna mutación;
  - es una **marca de estado** («este reproductor entró en pantalla completa»), y su forma negada es la lógica correcta: si no entró, no hace nada al salir.
  - Aun así, la regla tiene razón en que un booleano «tomado» que se lee negado se parece a una guarda invertida, y eso confunde a quien lee.
- **Por qué el inventario (1) de §E-01g2b.6 no la vio:**
  - revisé las 36 pruebas que leen todo `src/` **por archivo** y contra lo que pensé que cambiaba (el botón no es una mutación ni un `refetch`), no **por regla** contra cada construcción nueva;
  - de `guardas-ch4-r1.ataque` miré ATQ-CH4-30 a 32 y 34, que hablan de mutaciones y de `refetch`, y no ATQ-CH4-33, que habla de refs;
  - el gancho de M-01 (§E-01g2b.R) agregó después un `if (!…Ref.current) return` que nadie volvió a contrastar con las reglas de refs.
  - **El método corregido**, desde esta subsección: el inventario (1) recorre cada `it` de las pruebas que leen el código (no cada archivo) y busca en sus expresiones las formas nuevas de lo que cambia: refs, sus asignaciones y sus guardas, efectos, escuchas, memoria de módulo, `enEspera`, textos y valores arbitrarios. Hay que repetirlo cada vez que una corrección agrega código.

**2 · El remedio.**
- **(i) Recomendada: la marca guarda el propio elemento.**
  - `const iframeEnPantallaCompletaRef = useRef<HTMLIFrameElement | null>(null)`;
  - al entrar: `iframeEnPantallaCompletaRef.current = iframe`;
  - al salir: `const entro = iframeEnPantallaCompletaRef.current`, `if (entro === null) return`, y `iframeEnPantallaCompletaRef.current = null`;
  - el resto igual: si `actual !== null` o no hay foco perdido, no mueve nada; si no, enfoca su botón.
  - **Expresa mejor lo que es:** «qué `iframe` de este reproductor entró en pantalla completa», no «algo se tomó».
    - Es el mismo dato que se compara con `document.fullscreenElement`.
    - Si el `iframe` del reproductor se reemplazara entre la entrada y la salida, la marca sigue diciendo cuál entró.
  - **No esquiva la regla:** ya no hay un booleano que se toma y se lee negado, que es lo que ATQ-CH4-33 busca. La regla conserva intacta su protección sobre toda guarda booleana de doble clic.
  - Cambia solo `hooks.ts`, ya en "Se toca". El comentario del gancho se ajusta.
  - **No hace falta C-n.**
- **(ii) Invertir el nombre** (`sinEntrarRef = useRef(true)`, `if (sinEntrarRef.current) return`): la condición queda positiva, pero la lectura es una doble negación. No la recomiendo.
- **(a) Del programador, `if (entroRef.current === false) return`:** es la misma lógica escrita para no coincidir con la expresión. El código no queda más claro y la regla tampoco aprende nada. **No la acepto.**
- **(iii) Un C-n que haga a la regla distinguir las marcas de estado** (limitarla a refs que se toman antes de `mutate`, o una lista cerrada con `entroRef`): cambia una `*.ataque` de CHORE-04, la aplica el tester y la arbitra el manager.
  - Limitarla a refs junto a `mutate` la **debilitaría**: dejaría pasar una guarda invertida en un manejador sin mutación, por ejemplo en una subida o una descarga (las de §D-4 bis de CHORE-04).
  - La lista cerrada la conserva, pero agrega una excepción que (i) no necesita.
  - No la recomiendo.
- **No cambia nada de lo que aprobó el humano.** Es interno: el botón, sus textos y su conducta siguen iguales.

**3 · Hermanos:** las reglas estáticas que leen todo `src/` y tocan refs, guardas o esperas, contra `hooks.ts`, `reproductor-de-grabacion.tsx` y `bloque-de-grabaciones.tsx` tal como quedaron.

| Regla | Qué mira | `iframeEnPantallaCompletaRef` (con (i)) | La guarda del clic (`pidiendoRef`, `reproductor-de-grabacion.tsx:50-60`) | El `WeakSet` de llegadas |
|---|---|---|---|---|
| `guardas-ch4-r1` ATQ-CH4-33 | `if (!xRef.current) return` sobre una ref que se toma | ok: sin la forma negada | ok: la guarda es positiva (`if (pidiendoRef.current \|\| …) return`) | no es una ref |
| ATQ-CH4-30 a 32 y 34 | mutaciones desestructuradas, como valor o fuera de un manejador; `refetch` | no aplica | no aplica: `requestFullscreen` no es una mutación | no aplica |
| `guardas-de-doble-clic-estatico` CH4-01 a 04 (`REF_TOMADA` solo cuenta cerca de un `mutate`) | toda llamada a `mutate` con su guarda; ninguna flecha en línea con `mutate`; «Ver más» y `refetch` | la asignación del elemento no está cerca de ningún `mutate` | sin `mutate` | no aplica |
| `estado-por-id-estatico-ch6` CH6-A30 | `key` en los render props de `ConClaseDeLaRuta` y en las vistas con id | no aplica | no aplica | no aplica |
| `styles/clases-r1` V-06 | `enEspera=` por archivo, `disabled` y `aria-busy` | no aplica | sin `enEspera` ni `disabled` (0 en el reproductor) | no aplica |
| `ver-mas-01e-r3:314` | tipos fuera de `types.ts` en `hooks.ts` | `useRef<HTMLIFrameElement \| null>` es un argumento de tipo, no una declaración | no aplica | `new WeakSet<object>()`, ídem |
| `estatico-03c1-r1` | tipos `Medida…` y la escala anulada en `hooks.ts` | no aplica | no aplica | no aplica |

- **Ninguna otra regla alcanza a la marca, a la guarda del clic ni al `WeakSet`.**
- Con (i), ATQ-CH4-33 vuelve a `[]` y las demás no cambian.

**4 · "Se toca", la lista cerrada, los C-n, la cifra y la precisión del programador.**
- **"Se toca":** sigue en **11 archivos**; el cambio va en `features/clases/hooks.ts` (número 5).
- **La lista cerrada** sigue vacía, y **sin C-n** (con (i), ninguna `*.ataque` cambia).
- **Las pruebas de 01g2b que nombran la marca:** VIVO-1G2B-05 (b), la mutación «sin `entroRef`», pasa a «sin la marca (`iframeEnPantallaCompletaRef`)». Su conducta y su mutación no cambian: quitar la marca hace que todo gancho actúe al ver `null`. Las notas de §E-01g2b.2 y §E-01g2b.R que dicen `entroRef` se leen con el nombre nuevo.
- **La cifra de la unión:** con las dos pruebas nuevas, «pruebas de las pantallas» da **65**, y la unión, **36 + 65 − 3 = 98**. El 96 de §E-01g2b.8 se calculó con 63; el plan corrige la cifra a 98. El comando no cambia.
- **La precisión sobre §E-01g2b.3: aceptada.**
  - «Cualquier remontaje bajo el mismo estado del router ve el mismo objeto `location`» vale **dentro de la app**, con el mismo `RouterProvider`, que es el caso de producción. Montar de nuevo el `RouterProvider` mismo arma otro objeto: es lo que pasa al recargar, y cuenta como llegada nueva, como aprobó el humano.
  - VIVO-1G2B-08 (c), el remontaje dentro de la app con `resetQueries` del detalle de la clase, prueba lo correcto.

**Lo que sigue:**
1. El manager revisa esta subsección (copia previa guardada por el orquestador).
2. El programador aplica (i) en `hooks.ts` con su comentario y corre la selección: espera «36; 65; unión: 98», con ATQ-CH4-33 en verde. Después reanuda `build`, las mutaciones (la de la marca, renombrada) y la matriz.
3. Sigue el tester.

## §E-01e2. Enmienda de arranque de 01e2 (2026-12-01): los recursos de aprendizaje compartidos con las clases vinculadas (PB-2 (a))
Rama `feat/envivo-02-grabaciones-y-recurrentes`. Base de "No se toca": **`523c16d`** (01e). Fuentes:
- en el plan:
  - PB-2 (a), aprobada el 2026-11-17 ("Preguntas bloqueantes"), con N-11 (§E1.8: una vinculada archivada no recibe la copia) y DH-12 (a);
  - §D-4 («Copias de recursos»), la subentrega «ENVIVO-01e» (su parte de recursos compartidos), la `VIVO-1E06` de antes, el punto de ataque 9 y R-12;
  - §E-01e: .2 (DH-39), .3 (el orden de bloqueo y el reintento del registro), .4 (el borrado definitivo) y .9 (DH-40 (a) y la fila de `ESTADO.md` de 01e2);
- en el PRD: RF-76 y RN-12. La vinculada recibe «los recursos de aprendizaje (los que publica la administración); los recursos del docente no se comparten»;
- el código de `523c16d`:
  - en `adapters/db/`: `publicaciones.ts` (`crearPublicacion`), `recursos.ts`, `referencias.ts`, `duplicado-de-clase.ts`, `copias-de-archivos.ts`, `borrado-de-clase.ts` y `grabaciones.ts` (`tomarClasesParaRegistrar` y el reintento);
  - en `core/`: `clases/duplicado.ts`, `recursos.ts`, `envivo/grabaciones.ts` (`vinculadasSinTomar`), `eventos/avisos-de-clase.ts` y `eventos/objetos.ts`;
  - `handlers/clases/muro.ts` y `gestion.ts` (`encolarCopias` de duplicar), `workers/objetos.ts` y `schema.prisma` (solo lectura).

**§E-01e2 manda sobre lo anterior en lo que toca a 01e2:**
- §D-4, «Copias de recursos»;
- la parte de recursos compartidos de la subentrega «ENVIVO-01e» y de su paso 8 en "Pasos de implementación";
- la `VIVO-1E06` de "Pruebas requeridas" › 01e;
- el punto de ataque 9.

No escribe la de 01i, la de 01d2 ni la Enmienda 10. Las búsquedas llevan la exclusión de §E1.4.

**Sin PARADA y sin migración.** Todo lo que usa ya existe:
- `publicaciones`, con `bloque` y `version`;
- `archivos`, de ADMIN-01: `copia_de`, su índice, su llave foránea `RESTRICT` y el `CHECK` `archivos_copia_solo_confirmado`;
- `temas`, con el índice `(clase_id, orden, id)`;
- `clases_vinculadas`, de 01b, con el índice `origen_id`.

Ningún índice nuevo (§E-01e2.7).

**Solo `backend/`.**
- Sin `shared/`: ningún esquema ni código de error que vea el cliente cambia.
- Sin `frontend/`: la vinculada muestra la copia en «Recursos» como cualquier recurso.
- Sin `infra/`, `middleware/` ni migración.
- 01e2 no toca nada de la lista del carril sensible; sigue el carril del encargo.

**Sin corte.** "Se toca" son **10 archivos** (§E-01e2.6), lejos de 30. Son las mismas piezas que §E-01e contaba como «unos 8», más una prueba de carreras y una de autorización aparte.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Qué recibe la vinculada y qué pasa con cada evento: publicar, editar, borrar, vincular, quitar, archivar, restaurar y borrar definitivamente | §E-01e2.1 |
| 2 | `crearPublicacion` con las copias, paso a paso, y lo que encola `muro.ts` | §E-01e2.2 |
| 3 | El orden de bloqueo: la tabla de §E-01e.3 ampliada, par por par | §E-01e2.3 |
| 4 | Los avisos (`MATERIAL_CREADO`) y la regla 5 | §E-01e2.4 |
| 5 | Los adjuntos: `COPIAR_OBJETOS`, `BORRAR_OBJETOS` y la regla 6 | §E-01e2.5 |
| 6 | "Se toca" (10), "No se toca", la lista cerrada (vacía), los C-n (ninguno) y las vigiladas | §E-01e2.6 |
| 7 | Los inventarios (1) a (7) y el acceso a datos | §E-01e2.7 |
| 8 | Autorización, pruebas `VIVO-1E2-01` a `VIVO-1E2-12`, textos, ataques, riesgos y pasos, con la selección de cada ronda | §E-01e2.8 |
| 9 | Para el humano: DH-43, RC-01, las filas de `ESTADO.md` y los documentos del cierre | §E-01e2.9 |
| R | Corrección de la revisión del manager (2026-12-01): M-01 (la selección suma por grep las pruebas de la ruta de publicar y de `crearPublicacion`), N-01 a N-05, y la regla propuesta para `AGENTS.md` | §E-01e2.R, al final de §E-01e2 |

**Lo que el humano aprueba, en llano:**
- Cuando el administrador publique un recurso de aprendizaje en una clase de origen, cada clase vinculada activa recibe al mismo tiempo su propia copia:
  - con el título, el texto y los adjuntos;
  - con el tema, si la vinculada tiene uno con el mismo nombre; si no, «Sin tema».
- Sus alumnos recibirán el aviso de recurso nuevo cuando exista NOTIFICACIONES.
- Es lo que aprobaste en PB-2 (a):
  - corregir o borrar el original no toca las copias;
  - al vincular no se copian los recursos que ya había;
  - una vinculada archivada no recibe copias;
  - cada clase tiene sus comentarios.
- No hay pantalla nueva: la copia sale en «Recursos» de la vinculada.
- Decides una cosa: DH-43, si restaurar una vinculada archivada le trae lo que se publicó mientras estuvo archivada.
- Apruebas un texto del servidor que la interfaz no muestra: RC-01.

### §E-01e2.1. Qué recibe la vinculada y qué pasa con cada evento
**Qué se copia:** un recurso de aprendizaje, es decir, una publicación `material` con `bloque = 'aprendizaje'`.
- Hoy solo el administrador los publica (`bloqueAlPublicar`, S-01 de CLASES-03a). Es lo que pide RF-76: «los que publica la administración».
- No se copian los recursos del docente, los anuncios, las tareas ni los foros (RF-76; PB-2 (a)).

**A quién:** a cada vinculada **activa** de la clase donde se publica, leída con la clase tomada (§E-01e2.2).
- Una archivada no recibe la copia (N-11, aprobada), aunque sí recibe las grabaciones (§E-01e.2).
- El vínculo es de un solo sentido: lo que se publica en la vinculada no llega al origen.
- Como no hay cadenas (DH-12 (a)), una vinculada no tiene vinculadas.

**Evento por evento:**

| Evento | En la vinculada | Fuente |
|---|---|---|
| Publicar en el origen un recurso de aprendizaje | una copia en cada vinculada activa, en la misma transacción | PB-2 (a), N-11 |
| Publicar en el origen cualquier otra cosa | nada | RF-76, PB-2 (a) |
| Editar el original (título, texto, tema, adjuntos) o moverlo de tema | nada: el admin edita cada copia | PB-2 (a), R-12 |
| Borrar el original | nada: la copia sigue. Si sus objetos todavía se copian, la copia termina igual (§E-01e2.5) | PB-2 (a) |
| Comentar | cada clase tiene los suyos | PB-2 (a) |
| Vincular (ruta 20) | no recibe los recursos que el origen ya tenía; sí recibe lo que se publique después de que el vínculo confirme | PB-2 (a) y DH-12 (a). Es distinto de las grabaciones (DH-39 (a)) a propósito: la vinculada suele nacer de «Duplicar clase», que ya copió los recursos |
| Quitar el vínculo o cambiar de origen | las copias se quedan, porque son publicaciones de la vinculada; lo que el origen publique después ya no llega | DH-12 (a) |
| Archivar el origen | nada en la vinculada. Un origen archivado no publica (sexto paso), así que no hay copias nuevas. Una publicación que pasó el sexto paso antes del archivado confirma con sus copias (R-03 de ADMIN-01, ADM-T1A04) | RN-12 |
| Archivar la vinculada | conserva lo recibido; mientras esté archivada no recibe copias | N-11 |
| Restaurar la vinculada | no recibe lo publicado mientras estuvo archivada; desde la restauración, sí | **DH-43** (recomendada (a)) |
| Borrar definitivamente el origen | nada en la vinculada: sus copias tienen filas y objetos propios. Si una copia de objetos sigue en curso, el borrado responde `409 CLASE_CON_COPIAS_EN_CURSO` y se repite en unos minutos | RN-12, ADMIN-01 |
| Borrar definitivamente la vinculada | sus copias se borran como todo lo suyo; el origen no pierde nada | RN-12 |
| Duplicar el origen o la vinculada | como hoy: la clase nueva recibe los recursos de aprendizaje, también las copias, que son de la vinculada. Si la clase que se duplica tiene copias en curso, `409 CLASE_CON_COPIAS_EN_CURSO` | ADMIN-01 |

**La copia, en la vinculada:**
- es una publicación `material`, con `bloque = 'aprendizaje'` y `version = 0`;
- lleva el mismo autor (el administrador, con la firma «Administración»), el mismo título y el mismo texto;
- su tema es el de la vinculada cuyo nombre coincide por `claveDeNombre`, de `shared/src/tareas.ts` (ignora mayúsculas, acentos, espacios e invisibles). Si no hay ninguno, «Sin tema» (`tema_id` nulo);
- sus adjuntos son archivos nuevos de la vinculada (§E-01e2.5).

Con eso, las reglas de CLASES-03 ya la cubren:
- solo el admin la edita, la mueve o la borra (RN-07, `core/recursos.ts`); el maestro de la vinculada no;
- los alumnos de la vinculada la ven y la comentan.

**La regla de concurrencia:** una vinculada recibe la copia si y solo si su vínculo confirmó antes que la publicación y estaba activa cuando la publicación la tomó (§E-01e2.3).

### §E-01e2.2. `crearPublicacion` con las copias
**La firma** `crearPublicacion(datos, alGuardar, ejecutor?)` no cambia de forma. Sigue sirviendo a sus siete llamadas de hoy (una en `muro.ts` y seis en pruebas).
- El callback gana un segundo argumento: `alGuardar: (sql: EjecutorSql, copias: CopiasDeLaPublicacion) => Promise<void>`.
- `CopiasDeLaPublicacion = { publicaciones: { id: string; claseId: string }[]; archivoIds: string[] }` es una interfaz exportada de `publicaciones.ts`.
  - No hace falta sumarla a `adapters/db/index.ts`: `muro.ts` la recibe por el tipo del callback.
- Fuera del camino con copias, o sin receptoras, llega `{ publicaciones: [], archivoIds: [] }`.
- Las seis pruebas que la llaman directo (§E-01e2.6) pasan callbacks de uno o de ningún parámetro: siguen compilando. El tercer argumento sigue siendo el ejecutor (`lecturas-fx-r2:684`).

**Dos caminos:**
- **Sin copias**, todo lo que no es `tipo === "material" && bloque === "aprendizaje"`: idéntico a hoy, con una transacción y las mismas sentencias.
- **Con copias**, un recurso de aprendizaje, tenga o no vinculadas:
  - hasta `INTENTOS_AL_PUBLICAR = 3` transacciones;
  - cada una con `timeout: 15_000` (`TIMEOUT_DE_LA_PUBLICACION_CON_COPIAS_MS`, como el registro), porque puede esperar la fila de una vinculada que se está borrando;
  - toma siempre la fila del origen, aunque no tenga vinculadas. Eso cierra la ventana en que un vínculo nuevo confirma entre la lectura y la escritura (§E-01e2.3).

**Cada intento del camino con copias, en orden.** Corre en READ COMMITTED, el nivel de `enTransaccion`; la relectura depende de eso, como en el registro.
1. **Primera lectura**, sin bloqueo: `claseVinculada.findMany({ where: { origenId: claseId }, select: { claseId: true } })`.
2. **(T-48 de la ronda 1: la toma pasa a `FOR NO KEY UPDATE`; manda §E-01e2.T.)** **Toma de clases**, en una sentencia, en orden de `id` y antes de escribir nada. Es la función privada `tomarClasesParaCopiar`, en `publicaciones.ts`; nunca se llama `bloquearClase`, que es el `FOR NO KEY UPDATE` de `bloqueo-clase.ts`:
   ```sql
   SELECT id::text AS id, archivada_en IS NOT NULL AS archivada
   FROM clases
   WHERE id = ANY($ids::uuid[])
   ORDER BY id
   FOR SHARE
   ```
   - `$ids` son el origen y las vinculadas de la primera lectura, sin repetidos.
   - Devuelve un `Map` de las clases que siguen existiendo, con su `archivada`.
   - Tras esperar una fila, `FOR SHARE` devuelve su versión confirmada. Desde ahí, nadie la archiva ni la restaura hasta que la publicación confirma.
3. **Si el origen ya no existe** (se borró después del sexto paso): `403 SIN_ACCESO_A_LA_CLASE`, sin escribir, como `bloquearClase`. Hoy ese caso daba un `23503` al insertar.
4. **Relectura** de las vinculadas del origen, con la misma consulta del paso 1.
5. **Si la relectura trae una vinculada que no se tomó** (`vinculadasSinTomar`, de `core/envivo/grabaciones.ts`, sin cambios):
   - lanza la marca privada `ReintentoDeLaPublicacion`;
   - la transacción se revierte sin escribir nada y empieza otro intento;
   - solo esa marca se atrapa;
   - si el tercer intento tampoco converge, lanza `errorPublicacionSinConverger()` (500, RC-01), sin escribir nada.
6. **Las receptoras** son `vinculadasQueReciben(relectura, tomadas)`, de core: las de la relectura que están tomadas y no archivadas, en orden de `id`.
   - La relectura es la verdad (la lección de T-47).
   - Una vinculada de la primera lectura que la relectura ya no trae (se quitó o se borró en medio) no recibe nada.
7. **Lo de hoy, sin cambio:**
   - `bloquearTemaParaUsar` del tema del origen (404 si ya no existe);
   - `publicacion.create` del original;
   - la confirmación de sus archivos, un `updateMany` condicionado (400 si no confirma todos).
   - No se comprueba si el origen se archivó en medio (R-03 de ADMIN-01, ADM-T1A04).
8. **Con receptoras:**
   - a. el nombre del tema del original, si lleva tema (`tema.findUnique` por llave primaria);
   - b. los temas de las receptoras: `tema.findMany({ where: { claseId: { in: receptoras } }, select: { id: true, claseId: true, nombre: true } })`;
   - c. los archivos confirmados del original: `archivo.findMany({ where: { publicacionId: id, estado: "confirmado" }, select: { id, nombre, tipo, tamano, subidoPor, creadoEn }, orderBy: [{ creadoEn: "asc" }, { id: "asc" }] })`. No se leen si `archivos` vino vacío;
   - d. el plan, puro: `planDeCopiasDeRecurso` (core, abajo), con `ahora = new Date()` y `generarId = randomUUID`;
   - e. `publicacion.createMany({ data: plan.publicaciones })` y, si hay archivos, `archivo.createMany({ data: plan.archivos })`. Son dos sentencias, sea cual sea el número de receptoras y de adjuntos.
9. Llama a `alGuardar(ejecutorSqlDe(tx), copias)`, con:
   - `publicaciones`: `plan.publicaciones.map(({ id, claseId }) => ({ id, claseId }))`;
   - `archivoIds`: `plan.archivos.map(({ id }) => id)`.
10. Responde el original, como hoy. La respuesta no dice nada de las copias.

**`core/envivo/recursos-compartidos.ts`** (nuevo; solo importa de `core/` y de `@campus/shared`, ATQ-VIVO-30):
- `INTENTOS_AL_PUBLICAR = 3`.
- `errorPublicacionSinConverger(): AppError`: `PUBLICACION_SIN_CONVERGER`, 500, con el texto RC-01.
- `vinculadasQueReciben(vinculadas: readonly { claseId: string }[], tomadas: ReadonlyMap<string, { archivada: boolean }>): string[]`.
- `planDeCopiasDeRecurso(original: RecursoCompartido, receptoras: readonly string[], temas: readonly TemaDeReceptora[], { ahora, generarId }: Omit<DatosDeLaCopia, "claseId">): PlanDeCopiasDeRecurso`. **(N-02 de la revisión)** `DatosDeLaCopia` de `core/clases/duplicado.ts:72` exige `claseId`, que aquí no significa nada porque hay varias receptoras: se usa `Omit`, nunca un `claseId` de relleno.
  - Sus tipos:
    - `RecursoCompartido = { autorId; titulo: string | null; texto; nombreDelTema: string | null; archivos: readonly { id; nombre; tipo; tamano; subidoPor; creadoEn: Date }[] }`;
    - `TemaDeReceptora = { id; claseId; nombre }`;
    - `PlanDeCopiasDeRecurso = { publicaciones: RecursoDeLaCopia[]; archivos: ArchivoDeLaCopia[] }`.
    - `RecursoDeLaCopia`, `ArchivoDeLaCopia` y `DatosDeLaCopia` (este, con `Omit<…, "claseId">`) se importan de `core/clases/duplicado.ts`; no se copian.
  - Por cada receptora, una publicación con `creadoEn = ahora`.
  - Por cada adjunto del original, en su orden `(creadoEn, id)`, un archivo `confirmado`:
    - `claveObjeto = claveDeMaterial(receptora, id)`, de `core/archivos/politica.ts`;
    - `copiaDe` = el id del original, y el `subidoPor` del original;
    - `creadoEn = ahora + i` ms, para conservar el orden de los adjuntos, como N-04 de duplicar.
  - El tema es el de la receptora con `claveDeNombre(nombre) === claveDeNombre(nombreDelTema)`; si no hay, `null`.

**`handlers/clases/muro.ts`:** el callback de `POST /clases/:claseId/publicaciones` pasa a una función con nombre, exportada para las pruebas de carreras: `encolarLoDeLaPublicacion(tipo, aviso)`, que devuelve `(sql, copias) => …`. Encola:
- el aviso del original, como hoy: `encolar(colaDePublicacion(tipo), aviso, { id: aviso.publicacionId, sql })`;
- si hay copias, **un** `encolarVarios(COLA_MATERIAL_CREADO, …)`, con un trabajo por copia: `id` = el id de la copia y `datos = { publicacionId: <copia>, claseId: <vinculada> }`;
- si hay archivos, **un** `encolarVarios(COLA_COPIAR_OBJETOS, partirEnLotes(archivoIds, MAXIMO_COPIAS_POR_TRABAJO).map((lote) => ({ id: randomUUID(), datos: { archivoIds: lote } })), { sql })`, como duplicar en `gestion.ts`.

La cadena de middleware de la ruta no cambia: `protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" })`.

### §E-01e2.3. El orden de bloqueo con las copias
**El principio de §E-01e.3 sigue:** primero las filas de las clases, en orden de `id` y en una sola sentencia; después, las grabaciones que cambian, en orden de `id`; al final, lo que cuelga. La tabla de §E-01e.3 suma estas filas (las demás no cambian):

| Operación | 1.º: filas de clase, en orden de `id` | 2.º: grabaciones | Después |
|---|---|---|---|
| **Publicar un recurso de aprendizaje (01e2)** | el origen y sus vinculadas de la primera lectura, `FOR SHARE` (**T-48: `FOR NO KEY UPDATE`, §E-01e2.T**), en una sentencia (`tomarClasesParaCopiar`). Relee, y reintenta si aparece una vinculada | ninguna | el tema del origen (`FOR KEY SHARE`, `referencias.ts`), la publicación, la confirmación de sus archivos y las copias. Las llaves foráneas de las copias toman `FOR KEY SHARE` de las vinculadas y de sus temas, que la toma ya protege, y de los archivos originales, que esta misma transacción acaba de confirmar |
| Publicar otra cosa; editar, mover o borrar un recurso; comentar (CLASES; no cambian) | ninguna | ninguna | la fila de la publicación (`FOR UPDATE` o `FOR NO KEY UPDATE`) y sus archivos |
| Temas y categorías de una clase (TAREAS-01a; no cambian) | esa clase, con `bloquearClase` | ninguna | lo suyo |
| `COPIAR_OBJETOS` (el worker; no cambia) | ninguna | ninguna | las filas de las copias, ya confirmadas (`terminarCopias` o `descartarCopias`) |

**Con quién choca `FOR SHARE`:**
- es compatible con `FOR SHARE` (el registro, duplicar, otra publicación) y con `FOR KEY SHARE`;
- choca con `FOR NO KEY UPDATE` (`bloquearClase`, vincular, quitar, archivar y restaurar) y con `FOR UPDATE` (el borrado definitivo).
- Así, mientras la publicación tiene sus clases tomadas, nadie vincula al origen, nadie quita el vínculo de una vinculada tomada, nadie archiva ni restaura ninguna de ellas y nadie escribe contenido en ellas.

**Por qué reintentar en lugar de tomar el origen y después sus vinculadas:**
- con el origen tomado, pedir una vinculada de `id` menor rompe el orden;
- un `PUT` V→O repetido que ya tiene a V y espera a O formaría un ciclo (`40P01`);
- es el mismo razonamiento del registro (§E-01e.3), y reutiliza su función pura.

**Por qué tomar siempre el origen**, también sin vinculadas en la primera lectura:
- sin esa toma, un `PUT` V→O podría confirmar después de la primera lectura y antes de que la publicación confirme;
- V se quedaría sin la copia de un recurso que confirmó después de su vínculo;
- con la toma, ese `PUT` espera (orden (b), abajo) o se ve en la relectura (orden (a)).

**Par por par** (P es publicar un recurso de aprendizaje en el origen O; V es una vinculada):
- **P y vincular V→O** (ruta 20, que toma V y O con `FOR NO KEY UPDATE`):
  - (a) el `PUT` primero: P espera; su relectura ve a V sin tomar, reintenta y V recibe la copia;
  - (b) P primero: el `PUT` espera; el recurso ya existía al vincular y V no recibe la copia (PB-2 (a));
  - un resultado por orden y sin ciclo, porque los dos toman en orden de `id`.
- **P y quitar el vínculo de V** (ruta 21, que toma V):
  - (a) quitar primero: la relectura ya no trae a V y no recibe nada;
  - (b) P primero: V recibe la copia, y al desvincularse la conserva.
- **P y cambiar el origen de V a O2** (toma V y O2): como quitar.
- **P y archivar o restaurar V:**
  - (a) si archivar llega primero, V no recibe (N-11); si restaurar llega primero, sí recibe;
  - (b) si P llega primero, decide con el estado de antes y la otra operación espera.
- **P y archivar O:** archivar espera a P, o P ve a O archivada y publica igual (R-03).
- **P y una escritura de contenido en O o en V** (`bloquearClase`: temas, categorías, tareas…): van en serie sobre esa clase.
  - Crear o renombrar en V el tema que coincide: si llega primero, la copia lo usa; si no, la copia queda en «Sin tema».
  - Borrar ese tema de V: si llega primero, «Sin tema»; si no, la copia queda en «Sin tema» por el `SET NULL` de la llave foránea.
  - Sin `23503` en ningún orden.
- **(T-48: esta viñeta la reemplaza §E-01e2.T; P va en serie con otra P, con el registro y con duplicar.)** **P y otra P en el mismo origen, el registro de grabaciones o duplicar:** los `FOR SHARE` son compatibles; no se esperan.
- **P y el borrado definitivo de O** (`FOR UPDATE`):
  - (a) el borrado primero: P responde `403 SIN_ACCESO_A_LA_CLASE` sin escribir. Antes de 01e2 daba `23503` y 500;
  - (b) P primero: si P llevaba adjuntos y tenía receptoras, el borrado ve las copias en curso (`originalDeOtra`) y responde `409 CLASE_CON_COPIAS_EN_CURSO`; sin adjuntos no hay `copia_de` y el borrado sigue, y las copias de las vinculadas se quedan (N-05).
- **P y el borrado definitivo de V** (V está archivada, así que no es receptora):
  - (a) el borrado primero: V ya no se toma ni sale en la relectura;
  - (b) P primero: V no recibe nada (está archivada) y el borrado sigue.
- **P y la ruta 17 o el borrado de grabaciones:** no comparten filas.
- **P y `COPIAR_OBJETOS`:** el worker solo ve copias confirmadas.
- **P y editar o borrar el original:** la publicación nueva no existe para nadie hasta que P confirma.

Nadie toma una clase después de una fila que P tiene (la publicación nueva, los archivos que confirma, los temas). **Ningún par forma ciclo.**

### §E-01e2.4. Los avisos y la regla 5
- **Sí avisa.** Cada copia encola su `MATERIAL_CREADO`, con el `claseId` de la vinculada:
  - en la misma transacción que la copia (regla 5);
  - por el callback de `muro.ts`, porque `adapters/db` no importa la cola.
- **Por qué:**
  - es lo que aprobó PB-2 (a): «la copia avisa a los alumnos de la vinculada con `MATERIAL_CREADO` como cualquier recurso»;
  - para los alumnos de la vinculada es un recurso nuevo de su clase, y el consumidor de NOTIFICACIONES (que todavía no existe) avisa por clase: el aviso del original no les llega.
  - Un alumno inscrito en las dos clases recibirá dos avisos, uno por clase, como con cualquier publicación en dos clases.
- **El trabajo:**
  - su id es el id de la copia (el eventId idempotente, como el del original), y sus datos son solo ids;
  - `encolarVarios` hereda la política de la cola (`cola.integracion:126`): 3 reintentos, `AVISO_FALLIDO` y 7 días.
- **(N-03 de la revisión) Los interruptores de `configuracion`:** el `MATERIAL_CREADO` de cada copia sigue los mismos que cualquier otro `MATERIAL_CREADO` (regla 12: los correos de aviso, apagados por omisión). Los aplica el consumidor de NOTIFICACIONES al avisar, no quien encola; 01e2 no los lee ni los cambia, y encola igual con ellos apagados (como hoy el original).
  - El doble aviso al alumno inscrito en el origen y en la vinculada queda para NOTIFICACIONES, por si quiere agruparlos (fila de `ESTADO.md`, §E-01e2.9).
- **`muro-c-r1:633` sigue igual:** los nombres de las colas de avisos siguen solo en `core/eventos/avisos-de-clase.ts`, `adapters/queue/colas.ts`, `handlers/clases/muro.ts` y `handlers/tareas/hilo-privado.ts`.
  - Ni `publicaciones.ts` ni `core/envivo/recursos-compartidos.ts` los nombran, tampoco en comentarios.
  - FORO-1A53 prohíbe además, en los comentarios de `publicaciones.ts`: los nombres de esas colas, `DELETE FROM`, `TRUNCATE`, los niveles de aislamiento e `instantaneaUnica: true`.
- **Editar, mover o borrar no encolan nada:** S-04 de CLASES-03; `muro-c-r1`, «borrar una publicación o un comentario no encola nada».

### §E-01e2.5. Los adjuntos: objetos propios, copiados del lado del almacén
- **Regla 6: nada pasa por Node.** Es lo mismo que duplicar (ARCHITECTURE-ESSENTIALS, "Archivos", ADMIN-01):
  - la transacción crea las filas de las copias: `confirmado`, con clave `materiales/{vinculada}/{archivoNuevo}` y `copia_de` = el original;
  - encola `COPIAR_OBJETOS`;
  - el worker de ADMIN-01, sin cambios, copia con `copyObject` y pone `copia_de` en nulo.
- **El objeto no se comparte: se copia.** Cada clase tiene sus objetos.
  - El `BORRAR_OBJETOS` del borrado definitivo del origen solo lee las claves de sus propios archivos, así que nunca alcanza a la vinculada.
  - Es el principio de 01e («se conserva lo que otra clase muestra») en su forma más simple: después de la copia, no queda nada compartido.
- **Mientras la copia está en curso:**
  - la descarga del adjunto en la vinculada responde `409 ARCHIVO_EN_COPIA`; el texto y sus caminos ya existen (ADM-1C10);
  - la fila del original no se puede borrar: la llave foránea `copia_de` es `RESTRICT`, y nada borra filas de `archivos` fuera del borrado definitivo. Ese borrado responde `409 CLASE_CON_COPIAS_EN_CURSO` en el origen (`originalDeOtra`) y en la vinculada (`copiaPropia`);
  - borrar o editar el original deja su archivo `descartado`, con su objeto en el almacén (CLASES-c), así que la copia termina igual;
  - `LIMPIEZA_DIARIA`, que todavía no existe, no debe borrar el objeto de un `descartado` que otro archivo tiene en `copia_de` (R-07 de ADMIN-01, ya en `ESTADO.md` §3);
  - si la copia falla tres veces, `COPIAR_OBJETOS_FALLIDO` la descarta: la copia queda sin ese adjunto, y el admin lo vuelve a adjuntar editándola (R-05 de ADMIN-01; R-35).
- **Cuánto:** hasta 5 adjuntos por publicación (ESSENTIALS, "Archivos"). Con k vinculadas activas son 5k archivos, en un trabajo de `COPIAR_OBJETOS` por cada 100.
- **Sin cambios** en `workers/objetos.ts`, `copias-de-archivos.ts` ni `borrado-de-clase.ts`, ni en el conteo del borrado: los archivos de la vinculada cuentan en su clase.

### §E-01e2.6. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**(PARADA del programador del 2026-12-01: manda §E-01e2.P; "Se toca" pasa a 11 archivos y la lista cerrada a un caso, VIVO-1E15 (c).)**
**"Se toca": 10 archivos. No se parte.** Salen de leer el código de las fuentes y de estas búsquedas:
- `rg -n "crearPublicacion\(|colaDePublicacion|COLA_MATERIAL_CREADO|COLA_COPIAR_OBJETOS|encolarVarios" backend/src backend/test --glob '!**/.env' --glob '!**/.env.*'`;
- `rg -n "adapters/db/publicaciones\.ts|handlers/clases/muro\.ts|core/envivo|backend/src" backend/test frontend/src --glob '!**/.env' --glob '!**/.env.*'`.

1. `backend/src/core/envivo/recursos-compartidos.ts` (nuevo)
2. `backend/src/core/envivo/recursos-compartidos.test.ts` (nuevo; VIVO-1E2-01 y 02)
3. `backend/src/adapters/db/publicaciones.ts` (`crearPublicacion` con sus dos caminos, `tomarClasesParaCopiar`, la marca del reintento y `CopiasDeLaPublicacion`)
4. `backend/src/handlers/clases/muro.ts` (`encolarLoDeLaPublicacion`)
5. `backend/test/ayudas-envivo.ts` (solo agrega: un escenario de origen con vinculadas, un adjunto pendiente en el almacén en memoria, y la lectura de las copias y de sus trabajos; nada de lo que ya hay cambia)
6. `backend/test/envivo-recursos-compartidos.integracion.test.ts` (nuevo; VIVO-1E2-03 a 06 y 12)
7. `backend/test/envivo-recursos-compartidos-carreras.integracion.test.ts` (nuevo; VIVO-1E2-07 a 10)
8. `backend/test/envivo-recursos-compartidos-autorizacion.integracion.test.ts` (nuevo; VIVO-1E2-11)
9. `backend/src/adapters/README.md` (en la línea de `db/publicaciones.ts`: el camino con copias, su toma y su reintento)
10. `backend/src/handlers/README.md` (la línea 100: el callback de publicar encola también el `MATERIAL_CREADO` de cada copia y `COPIAR_OBJETOS`)

**"No se toca"** (base `523c16d`):
- `shared/` y `frontend/` enteros;
- `backend/prisma/` (sin migración), `middleware/`, `config/`, `infra/`, los `.env*` y `.claude/`;
- `AGENTS.md`, `CLAUDE.md` y los documentos de `docs/` fuera de la carpeta del encargo;
- de `adapters/db/`, todo salvo `publicaciones.ts`. En particular: `index.ts`, `cliente.ts`, `bloqueo-clase.ts`, `referencias.ts`, `recursos.ts`, `temas.ts`, `archivos.ts`, `copias-de-archivos.ts`, `duplicado-de-clase.ts`, `borrado-de-clase.ts`, `grabaciones.ts` y `vinculos.ts`;
- `adapters/queue/` y `adapters/storage/`;
- de `core/`, todo salvo los dos archivos nuevos. En particular: `core/envivo/grabaciones.ts`, `core/clases/duplicado.ts`, `core/recursos.ts`, `core/archivos/` y `core/eventos/`;
- de `handlers/`, todo salvo `clases/muro.ts`; también `app.ts` y `workers/` entero;
- toda otra prueba normal y toda `*.ataque`.

**Lista cerrada de pruebas normales que el programador puede cambiar: vacía.** Por el grep que pide `AGENTS.md` ("Reglas del equipo"):
- **Llamadas directas a la función cuya firma cambia:** `rg -n "crearPublicacion\(" backend/test` da seis:
  - `archivos.integracion:452`, `lecturas-fx-r2.ataque:684`, `muro-admin.integracion:246`, `muro-c-r1.ataque:477`, `muro.integracion:260` y `recursos.integracion:309`;
  - ninguna cambia: el callback gana un parámetro que pueden ignorar, y el tercer argumento sigue siendo el ejecutor;
  - las seis van por el camino sin copias: un anuncio, o un material sin `bloque` (que queda `null`).
- **Dobles de tipos que ganan o pierden campos:** ninguno; ninguna respuesta ni esquema cambia.
- **Aserciones sobre textos que cambian:** ninguna; RC-01 es nuevo.

**Una prueba normal no inventariada que quede en rojo después de implementar: PARADA** del programador, con el archivo, el caso y por qué falla.

**C-n: ninguno,** ni en la ronda 0 ni en la ronda 0 bis. El siguiente número libre sigue siendo C-49. Las `*.ataque` que leen el código o fijan conjuntos no cambian con lo de §E-01e2 (vigiladas, abajo). Si una queda en rojo, PARADA del tester.

**Vigiladas** (no cambian; lo que 01e2 no debe romper):
- `muro-c-r1.ataque:633`: solo los cuatro archivos de siempre nombran las colas de avisos.
- `foros-estatico` FORO-1A53: los comentarios de `adapters/db/publicaciones.ts` no nombran las colas de avisos, `DELETE FROM`, `TRUNCATE`, los niveles de aislamiento ni `instantaneaUnica: true`.
- `lecturas-fx-r1.ataque:842`: sigue `"adapters/db/publicaciones.ts:2"`. Ninguna lectura nueva con la instantánea única, y ese texto tampoco en un comentario.
- `lecturas-fx-r2.ataque`:
  - `:679`: las escrituras del muro corren en READ COMMITTED, con el ejecutor como tercer argumento;
  - `:918`: solo `muro.ts` llama a `listarPublicaciones` y a `listarComentarios`, con un argumento;
  - la lista de modelos que se borran: 01e2 no borra filas.
- `temas-01a-r1.ataque:985`, `hilo-01c-r1.ataque:718` y `entregas-01b-r1.ataque:1005`:
  - ningún `FOR KEY SHARE` escrito en el código nuevo (la toma es `FOR SHARE`);
  - `bloquearClase` se define solo en `bloqueo-clase.ts`.
- `bloqueo-usuario` E6: el SQL nuevo vive en `publicaciones.ts`, que ya está en la lista, y `core/` no tiene SQL.
- `envivo-01a-r1` ATQ-VIVO-30: el archivo nuevo de `core/envivo/` solo importa de `core/` (`../errores.js`, `../archivos/politica.js`, `../clases/duplicado.js` y `./grabaciones.js`) y de `@campus/shared`.
- `hilo-01c-r1.ataque:735`: `adapters/db` no importa `adapters/queue`.
- `arquitectura-cuentas-r1.ataque`, `temas-01a-r3.ataque`, `tareas-01b-r1.ataque:789` y `higiene-de-pruebas`:
  - ni `console.`, ni `executeSql` ni `obtenerDb` fuera de `adapters/`;
  - ningún `$queryRawUnsafe` nuevo, y nadie escribe en `notificaciones`;
  - ningún `.addHook(`, y todo bloqueo de tabla de una prueba lleva `NOWAIT`.
- **`frontend/src/lib/errores-ch3-r2.ataque.test.ts:283`, del frontend, que lee `backend/src/{core,handlers,middleware,adapters}`:** ningún literal nuevo puede tener la forma «nombre: otroNombre:». Por eso la selección de cada ronda corre también esa prueba en `frontend/` (§E-01e2.8).
- `clases-archivadas-r1.ataque` ADM-T1A04 (R-03): una publicación que pasó el sexto paso confirma aunque la clase se archive en medio.
- `cola.integracion:126`: `encolarVarios` hereda la política de la cola.
- Las pruebas del muro, de Recursos y de archivos que publican (`muro*`, `recursos*`, `archivos*`, `temas-01a-r1`):
  - publican en clases sin vinculadas;
  - para un recurso de aprendizaje, el camino con copias solo suma la toma `FOR SHARE` del origen, que no choca con las filas que esas pruebas retienen (publicaciones, comentarios y archivos);
  - las retenciones de la fila de la clase (`clases-archivadas-r1`, `duplicado-de-clase`, `envivo-01b`, `envivo-01c` y `envivo-salas`) no publican recursos de aprendizaje.

### §E-01e2.7. Los inventarios (1) a (7) y el acceso a datos (contra `523c16d`)
1. **Pruebas que leen el código:**
   - **Cambian:** ninguna.
   - **No cambian:** las vigiladas de §E-01e2.6.
     - Las del backend entran en cada ronda por el grep de las 48 (hoy).
     - La del frontend que lee el backend (`errores-ch3-r2.ataque`) va aparte, por su ruta.
   - **Las 36 del frontend que leen todo `src/`:** no aplican, porque ningún archivo de producción del frontend cambia.
   - **Consultas de `alert`:** no aplica; no hay interfaz.
2. **Conducta por conteo o sin observador:**
   - Siguen igual porque publican en clases sin vinculadas:
     - los conteos de trabajos por publicación (`muro-c-r1`: `leerTrabajosDeCola` y `trabajosQueMencionan`);
     - el de `archivos.integracion:467` (`contarTrabajos` por clase).
   - El espía de transacciones de `lecturas-fx-r2:679` publica un anuncio: va por el camino sin copias, con una transacción.
   - Las pruebas de `COPIAR_OBJETOS` (`worker-objetos`, `colas-objetos` y `objetos-reintento-r2`) cuentan por id o en colas propias.
   - **(M-01 de la revisión) Las que ahora van por el camino con copias:** todo recurso de aprendizaje que el admin publica por `POST /api/clases/:claseId/publicaciones` toma `FOR SHARE` del origen, hace dos lecturas más y corre con su `timeout` y su reintento, **aunque la clase no tenga vinculadas**.
     - Las pruebas de esa ruta o de `crearPublicacion` son **47** hoy (`rg -l -g '*.test.ts' 'publicaciones`|crearPublicacion\(|/publicaciones"' src test`, en `backend/`). La selección de 01e2 nombraba por prefijo solo 25; las otras **22** quedaban fuera.
     - Tres de esas 22 publican recursos de aprendizaje como administrador y van por el camino nuevo: `admin-muro-02b-r1.ataque` (7 materiales con el token del admin), `autoria-02b-r1.ataque` y `logs-02b-r1.ataque`. Deben seguir verdes sin cambios: sin vinculadas, el resultado visible es el de hoy (la publicación, su aviso y su respuesta). Si alguna cuenta sentencias, transacciones o líneas de log de la publicación y queda en rojo, es PARADA del programador, no un cambio a la prueba.
     - Por eso la selección de cada ronda suma, por grep, las 47 (§E-01e2.8, pasos, 4).
   - Ninguna fija la conducta con la vista desmontada: no hay interfaz.
3. **Mutaciones que cambian lo que muestra una vista:**
   - Publicar un recurso de aprendizaje en el origen cambia, en cada vinculada:
     - «Recursos» (la lista y sus conteos por tema);
     - el conteo de borrado (los archivos);
     - si se puede duplicar o borrar mientras dura la copia (409).
   - El frontend invalida solo las claves de la clase donde se publica; las de la vinculada no las toca nadie.
     - Las del servidor se leen frescas en cada petición.
     - La vista de la vinculada abierta en otra pestaña muestra la copia al vencer su `staleTime` o al pulsar «Recursos» (CHORE-06).
     - Es lo mismo que publicar en una clase desde otra pestaña; sin cambio de frontend (R-36).
4. **Claves de caché nuevas:** ninguna.
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna. La respuesta de publicar es el original, como hoy.
6. **El foco:** no aplica; no hay interfaz.
7. **Pruebas que fijan un conjunto exacto:**
   - Búsquedas:
     - `rg -n "toEqual\(\[|toHaveLength\(" backend/test/muro-c-r1.ataque.test.ts backend/src/core/eventos/objetos.test.ts backend/test/lecturas-fx-r1.ataque.test.ts`;
     - `rg -n "SIN_CONVERGER|CODIGOS_" backend frontend/src shared/src --glob '!**/.env' --glob '!**/.env.*'`.
   - Una por una:
     - **La lista de archivos que nombran las colas de avisos** (`muro-c-r1:655`): no cambia.
     - **La lista de colas** (`core/eventos/objetos.test.ts:22-28`): no cambia, porque no hay cola nueva.
     - **Las cuentas de instantánea única** (`lecturas-fx-r1:842`): no cambian.
     - **El inventario de prefijos** de `lib/errores-ch3-r2.ataque` (líneas 231-269): no cambia, porque `shared/` no cambia.
     - **Los códigos de error:** `PUBLICACION_SIN_CONVERGER` es interno, como `REGISTRO_SIN_CONVERGER`, que solo nombran su archivo y sus pruebas. Ninguna prueba fija el conjunto de códigos del backend, y no entra en `CODIGOS_ENVIVO` ni en ningún `CODIGOS_CON_MENSAJE_DEL_SERVIDOR` del frontend.
     - **Ninguna otra entra.**

**Acceso a datos** (regla 4: cada consulta por índice y ninguna en un ciclo; todas en la transacción de publicar, una vez por intento):

| Consulta | Tablas | Índice | Filas | Cuándo |
|---|---|---|---|---|
| Primera lectura y relectura de las vinculadas | `clases_vinculadas` | `origen_id` | las vinculadas del origen (pocas; sin tope en DH-12) | camino con copias |
| `tomarClasesParaCopiar` | `clases` | `clases_pkey` (`id = ANY`) | 1 + vinculadas | ídem |
| Nombre del tema del original | `temas` | llave primaria | 1 | con receptoras y tema |
| Temas de las receptoras | `temas` | `(clase_id, orden, id)`, por su prefijo | hasta 30 por receptora | con receptoras |
| Archivos confirmados del original | `archivos` | `publicacion_id` | hasta 5 | con receptoras y adjuntos |
| Copias | `publicaciones`, `archivos` | — | un `createMany` por tabla | con receptoras |
| Avisos y copias de objetos | `pgboss.job` | — | un `encolarVarios` por cola | ídem |

### §E-01e2.8. Autorización, pruebas, textos, ataques, riesgos y pasos
**Autorización.** No hay ruta nueva. La de publicar, `POST /api/clases/:claseId/publicaciones`, conserva su cadena: `protegido({ roles: ["maestro", "admin"], pertenencia: "propiedad" })`.
- **Quién dispara una copia:** solo el administrador, porque solo él publica recursos de aprendizaje (`bloqueAlPublicar`).
  - Un maestro del origen publica recursos del docente, que no se copian.
  - Ningún campo del cuerpo elige ni evita las vinculadas: `crearPublicacionSchema` no cambia y `z.object` descarta las llaves de más.
- **Quién ve la copia:** los miembros de la vinculada, por su propio sexto paso.
  - Un alumno del origen que no está en la vinculada no la ve (`403 SIN_ACCESO_A_LA_CLASE`).
  - Un alumno restringido de la vinculada recibe `403 ACCESO_RESTRINGIDO`.
  - El maestro de la vinculada la ve, pero no la edita, no la mueve y no la borra (RN-07).
- **Ninguna respuesta** lleva `estadoPago`, `accesoRestringido`, correos, `copiaDe` ni `clave_objeto`. Los datos de los trabajos llevan solo ids.

**Pruebas requeridas** (`VIVO-1E2-01` a `VIVO-1E2-12`). Reemplazan la `VIVO-1E06` de antes.
- El prefijo `VIVO-1E2-` no choca en `npx vitest list` con `VIVO-1E01` a `VIVO-1E15`: hoy `rg "VIVO-1E2|ATQ-1E2"` no da nada. Los ataques del tester usan `ATQ-1E2-…`.
- Las carreras siguen "Bloqueos en las pruebas":
  - `formadasDetrasDe` sobre **esa** fila;
  - `ejecutorConPausa`, `ejecutorConGancho` o `ejecutorConGanchoRepetido`, de `ayudas-envivo.ts`, pasados como tercer argumento de `crearPublicacion`;
  - como callback, `encolarLoDeLaPublicacion`, para que las carreras también vean los trabajos;
  - un `timeout` explícito mayor que la espera más larga, y `NOWAIT` en todo bloqueo de tabla;
  - cada caso comprueba que no hubo `40P01`, `23503` ni 500.
- Para los adjuntos se usa el almacén en memoria; para `COPIAR_OBJETOS`, `procesarCopiaDeObjetos` de `workers/objetos.ts` con ese almacén.

- **VIVO-1E2-01** (`core/envivo/recursos-compartidos.test.ts`), `planDeCopiasDeRecurso`:
  - una copia por receptora, con el autor, el título y el texto del original, `bloque` `aprendizaje`, `version` 0 y `creadoEn = ahora`;
  - el tema por `claveDeNombre`: otra capitalización, un acento, dos espacios o un invisible siguen coincidiendo. Sin coincidencia, o con el original sin tema, `null`;
  - por cada (receptora, adjunto), un archivo `confirmado`, con `copiaDe` = el original, `claveObjeto` = `materiales/{receptora}/{id}`, el `subidoPor` del original y `creadoEn` creciente en el orden `(creadoEn, id)` del original;
  - los ids salen de `generarId` y son distintos;
  - sin receptoras, el plan va vacío; sin adjuntos, solo trae publicaciones.
- **VIVO-1E2-02** (ídem):
  - `vinculadasQueReciben`: solo las de la relectura que están tomadas y no archivadas, en orden de `id` y sin repetidos;
  - `errorPublicacionSinConverger`: código, 500 y el texto RC-01;
  - `INTENTOS_AL_PUBLICAR` es 3.
- **VIVO-1E2-03** (`envivo-recursos-compartidos.integracion.test.ts`), **publicar con copias.** El admin publica en O, por la API, un recurso de aprendizaje con tema y dos adjuntos. O tiene dos vinculadas activas (V1, con un tema del mismo nombre escrito con otra capitalización y un acento; V2, sin él) y una archivada (V3).
  - `201`, con el original igual que hoy.
  - V1 y V2 tienen una copia cada una, con el tema de V1 o «Sin tema» en V2, y dos archivos con `copia_de`, `confirmado` y la clave de su clase.
  - V3 no tiene nada.
  - Los trabajos:
    - el `MATERIAL_CREADO` de O, con el id del original;
    - uno por copia, con el id de la copia y `{ publicacionId, claseId }` de su vinculada, con `retry_limit` 3, `retry_backoff`, `dead_letter` `AVISO_FALLIDO` y 7 días de retención;
    - un `COPIAR_OBJETOS` con los cuatro `archivoIds`;
    - en ningún dato, texto, nombres ni correos.
  - «Recursos» de V1, pedido por un alumno de V1, muestra la copia con «Administración» y sus adjuntos.
  - «Descargar» un adjunto todavía en copia da `409 ARCHIVO_EN_COPIA`. Después de `procesarCopiaDeObjetos`, `copia_de` queda nulo y la descarga funciona.
- **VIVO-1E2-04** (ídem), **lo que no copia:** cero copias, cero `COPIAR_OBJETOS` y el mismo aviso único de hoy en cada caso:
  - un recurso del docente publicado por el maestro de O;
  - un anuncio del admin en O;
  - un recurso de aprendizaje del admin en una clase sin vinculadas (sí toma su fila: va por el camino con copias);
  - un recurso de aprendizaje del admin en V1, que no llega a O;
  - un cuerpo con llaves de más (`vinculadas`, `copiar`, `bloque`): el resultado es idéntico al del cuerpo sin ellas.
- **VIVO-1E2-05** (ídem), **después de publicar:**
  - editar el original (título, texto, tema, quitar y poner adjuntos), moverlo de tema o borrarlo no cambia la copia;
  - con la copia de objetos todavía en curso, borrar el original no la impide: después de `procesarCopiaDeObjetos`, la copia se descarga;
  - un comentario en el original no aparece en la copia, ni al revés;
  - el maestro de V1 no puede editar, mover ni borrar la copia (los `403` de RN-07); el admin sí;
  - quitar el vínculo de V1 conserva su copia, y cambiar V2 de origen conserva la suya;
  - vincular una clase nueva no le copia lo ya publicado (PB-2 (a));
  - con V1 archivada, una publicación no le llega; restaurada, no aparece lo de mientras estuvo archivada (DH-43 (a)); una publicación posterior sí le llega.
- **VIVO-1E2-06** (ídem), **el borrado definitivo:**
  - con la copia de objetos en curso, borrar O (archivada) responde `409 CLASE_CON_COPIAS_EN_CURSO` sin escribir; borrar V1 (archivada), lo mismo;
  - después de `procesarCopiaDeObjetos`, borrar O deja en V1 la copia, sus archivos y sus objetos;
  - el `BORRAR_OBJETOS` de ese borrado solo lleva claves `materiales/{O}/…`;
  - el conteo de O no cuenta los archivos de V1;
  - borrar V1 lleva solo claves de V1, y O sigue intacta.
- **VIVO-1E2-07** (`envivo-recursos-compartidos-carreras.integracion.test.ts`), **publicar y vincular a la vez,** en los dos órdenes:
  - (a) el `PUT` V→O retiene sus filas y la publicación se forma detrás: la publicación reintenta **una** vez (un espía del ejecutor cuenta las transacciones) y V recibe la copia;
  - (b) la publicación retiene sus clases (el gancho, antes de `alGuardar`) y el `PUT` se forma detrás: V no recibe la copia;
  - **la guarda se comprueba quitándola** (mutación real, restaurada): sin el reintento, decidiendo con la primera lectura, (a) deja a V sin copia y el caso falla.
- **VIVO-1E2-08** (ídem), en los dos órdenes cada una:
  - publicar y quitar el vínculo de V;
  - publicar y cambiar el origen de V;
  - publicar y archivar V;
  - publicar y restaurar V.
  - El caso fija el resultado de cada orden según §E-01e2.3.
  - **Mutación:** sin la toma de las vinculadas (decidiendo sin `tomarClasesParaCopiar`), archivar en medio deja una copia en una archivada y el caso falla.
- **VIVO-1E2-09** (ídem):
  - **publicar y el borrado definitivo de O.**
    - (a) La publicación pasó el sexto paso y se detiene antes de su toma; mientras, O se archiva y se borra. Al seguir: `403 SIN_ACCESO_A_LA_CLASE`, sin filas, sin archivos confirmados y sin trabajos.
    - (b) Con O ya archivada (la llamada directa a `crearPublicacion` no pasa por el sexto paso) y una vinculada activa, la publicación **lleva un adjunto**, retiene O y el borrado se forma detrás: `409 CLASE_CON_COPIAS_EN_CURSO`. **(N-05 de la revisión)** Sin adjunto no hay `copia_de` y el borrado sigue; el caso suma ese control: la misma carrera sin adjunto termina con O borrada y la copia de V intacta, sin `23503` ni 500.
    - **Mutación:** sin la comprobación del origen tomado, (a) da `23503` o 500 y el caso falla.
  - **Publicar y el borrado definitivo de V** (archivada), en los dos órdenes: sin error y sin copia.
  - **Dos publicaciones a la vez en O:** dos copias en V, sin esperarse una a otra.
  - **Publicar en O y crear, renombrar o borrar en V el tema que coincide,** en los dos órdenes: la copia queda con el tema o en «Sin tema» según §E-01e2.3, sin `23503`.
- **VIVO-1E2-10** (ídem), **el reintento se agota.** Con `ejecutorConGanchoRepetido`, un vínculo nuevo al origen confirma entre la primera lectura y la toma en los tres intentos:
  - `500 PUBLICACION_SIN_CONVERGER`;
  - sin publicación, sin copias, sin archivos confirmados (siguen pendientes) y sin trabajos;
  - un envío posterior con los mismos archivos publica.
- **VIVO-1E2-11** (`envivo-recursos-compartidos-autorizacion.integracion.test.ts`), la autorización de arriba, actor por actor:
  - un estudiante que intenta publicar: `403 ROL_NO_PERMITIDO`;
  - el maestro de V publicando en O: `403 SIN_ACCESO_A_LA_CLASE`;
  - un alumno de O fuera de V pidiendo «Recursos» y el detalle de la copia en V: `403 SIN_ACCESO_A_LA_CLASE`;
  - un alumno restringido de V: `403 ACCESO_RESTRINGIDO`;
  - el maestro de V editando, moviendo y borrando la copia: `403`;
  - ningún cuerpo (publicar, «Recursos» y detalle) lleva las palabras de `PALABRAS_QUE_NUNCA_SALEN` ni `estadoPago`.
- **VIVO-1E2-12** (`envivo-recursos-compartidos.integracion.test.ts`), **sin consultas en un ciclo:**
  - las sentencias de la transacción de publicar, contadas con un ejecutor espía (el de `lecturas-fx-r2`, `ejecutorEspia`, o uno equivalente que elige el programador y lo dice en su resumen), son las mismas con 1, 2 y 5 vinculadas activas y con 1 y 5 adjuntos;
  - **mutación:** con un `createMany` por receptora en un ciclo, el caso falla.

**Textos.** Ninguno de interfaz: `frontend/` no cambia, y `docs/DESIGN.md` no cambia en 01e2. Del servidor, uno para aprobar:

| Id | Código | Texto | Dónde se ve |
|---|---|---|---|
| RC-01 | `PUBLICACION_SIN_CONVERGER` 500 | No pudimos publicar el recurso. Inténtalo de nuevo. | En ningún lugar de la interfaz: ante un 500, la de Recursos muestra su genérico de hoy, «Algo salió mal. Inténtalo de nuevo.», y conserva lo escrito. Queda en la respuesta y en el log |

**Sin matriz de avisos, frases de recuperación nuevas ni `VALIDACION` fuera de contrato:** no hay vista, formulario ni texto nuevo de interfaz.
- Los dos mensajes a los que la persona puede llegar ya existen con sus caminos probados:
  - «Este archivo todavía se está copiando. Inténtalo en unos minutos.», `ARCHIVO_EN_COPIA`, en ADM-1C10;
  - «Esta clase tiene archivos que todavía se están copiando. Inténtalo en unos minutos.», `CLASE_CON_COPIAS_EN_CURSO`, en ADM-1C04, ADM-1C11 y ADM-1C13.
- 01e2 solo suma una forma de llegar a ellos: un recurso compartido.

**Comprobación humana: ninguna en 01e2.** Vincular sin pantalla exige llamar a la API a mano. Se propone sumarla a la de 01i (fila de `ESTADO.md`, §E-01e2.9).

**Puntos de ataque para el tester (01e2):**
- un recurso con 5 adjuntos y muchas vinculadas (21 × 5 = 105 archivos: dos lotes de `COPIAR_OBJETOS`);
- temas con nombres que solo difieren en acentos, mayúsculas, espacios dobles o invisibles; un tema renombrado o borrado en medio;
- vincular, quitar, cambiar de origen, archivar o restaurar la vinculada mientras se publica;
- dos publicaciones a la vez; publicar mientras se borra el origen o la vinculada;
- borrar o editar el original mientras se copian los objetos;
- quitar de la copia un adjunto que todavía se copia, o descargarlo;
- el maestro de la vinculada contra la copia; un alumno restringido; un alumno del origen fuera de la vinculada;
- llaves de más en el cuerpo de publicar;
- agotar el reintento;
- ningún 500, `40P01` ni `23503` en el log (PA-07), salvo el 500 de RC-01 cuando la prueba lo provoca;
- ningún dato de pago en las respuestas y ningún texto, nombre ni correo en los datos de los trabajos.

**Riesgos que se suman:**
- **R-32. El reintento al publicar se agota.** La publicación responde 500 sin escribir nada; la persona ve el genérico, y lo escrito se conserva. Hacen falta tres vínculos nuevos al mismo origen en tres ventanas de milisegundos seguidas. Aceptado.
- **R-33. Publicar un recurso de aprendizaje ahora espera** las escrituras de su clase y de sus vinculadas: `bloquearClase`, vincular, quitar, archivar, restaurar y borrar.
  - La espera llega hasta 15 s. **(N-01 de la revisión)** Más allá, Prisma responde `P2028` y `traducirErrorDeTransaccion` (`adapters/db/errores.ts:84`) lo vuelve **`503 SERVICIO_OCUPADO`**, sin escribir nada (no un 500).
  - El caso típico es esperar detrás del borrado definitivo de una vinculada archivada, que dura hasta 30 s: esa vinculada se toma aunque, archivada, no vaya a recibir nada.
  - PA-07 cuenta ese `P2028` como esperado solo cuando una prueba lo provoca.
  - Antes no esperaba nada.
  - Solo afecta al administrador. Se mide en el piloto (fila para DEPLOY).
- **R-35. `COPIAR_OBJETOS` falla tres veces:** la copia queda sin ese adjunto (R-05 de ADMIN-01), y el admin lo vuelve a adjuntar editándola.
- **R-36. Entre pestañas:** la vista de «Recursos» de la vinculada abierta en otra pestaña muestra la copia al vencer su `staleTime` o al pulsar «Recursos», no al instante.
- **R-12 sigue:** propagar ediciones y borrados es un encargo propio. R-07 de ADMIN-01 (`LIMPIEZA_DIARIA` y `copia_de`) cubre también estas copias.

**Pasos de 01e2:**
1. El orquestador lleva al humano DH-43 y RC-01. No bloquean: el plan está escrito con DH-43 (a). Lleva también la pregunta de Docker y red de cada día (PA-3) y la de "Trabajo en paralelo".
2. Tester, ronda 0: no hay C-n. Confirma con el grep de §E-01e2.6 que ninguna `*.ataque` cambia; si una cambiara, PARADA.
3. Programador, en el orden de `CLAUDE.md`:
   - `core/envivo/recursos-compartidos.ts`, con su prueba en rojo primero;
   - `adapters/db/publicaciones.ts`;
   - `handlers/clases/muro.ts`;
   - las ayudas y las tres pruebas de integración;
   - los dos README.
   - Cada guarda y cada orden de bloqueo declarados se comprueban quitándolos (mutación real, restaurada): el reintento, el filtro de archivadas, la toma antes de escribir, la comprobación del origen tomado y las dos sentencias de las copias.
4. **Suites por ronda.** 01e2 no toca `shared/` ni el frontend: se verifica el backend y, en el frontend, solo la prueba que lee el backend. Se corren una después de otra, nunca a la vez.
   - **Dónde:** en Git Bash, la herramienta Bash de los agentes, donde `rg` existe; nunca en PowerShell (M-04 de 01e).
   - **La selección** **(corregida por M-01 de la revisión)** tiene cuatro partes:
     1. la suite de los módulos tocados;
     2. las pruebas que nombra esta enmienda, con las tres del camino nuevo por su nombre, como mínimo: `admin-muro-02b-r1.ataque`, `autoria-02b-r1.ataque` y `logs-02b-r1.ataque`;
     3. **todas las que leen el código**, buscadas por grep en cada corrida (hoy 48, `AGENTS.md`, DH-41);
     4. **todas las que ejercitan la ruta o la función cuyo camino cambia** (`POST …/publicaciones` y `crearPublicacion`), también por grep en cada corrida: hoy **47**. Con las pruebas nuevas de 01e2 que llaman a `crearPublicacion` (las carreras), la cifra sube; el resumen dice cuántas y cuáles entraron.
     - Las dos listas se unen sin repetidos. El resumen trae las dos cifras y la de la unión; si una cambia, dice por qué. Si una de las dos listas sale vacía, PARADA: no se corre sin ella.
   - **En `backend/`**, `npm run lint`, `npm run build` y:
     ```bash
     lectores=$(rg -l -g '*.test.ts' --glob '!**/.env' --glob '!**/.env.*' 'readFileSync|readdirSync|readdir\(|readFile\(|import\.meta\.glob|printRoutes' src test) && [ -n "$lectores" ] && publicadoras=$(rg -l -g '*.test.ts' --glob '!**/.env' --glob '!**/.env.*' 'publicaciones`|crearPublicacion\(|/publicaciones"' src test) && [ -n "$publicadoras" ] && seleccion=$(printf '%s\n' $lectores $publicadoras | sort -u) && echo "pruebas que leen el código: $(printf '%s\n' "$lectores" | wc -l); pruebas de publicar: $(printf '%s\n' "$publicadoras" | wc -l); unión: $(printf '%s\n' "$seleccion" | wc -l)" && npx vitest run test/envivo test/muro test/recursos test/archivos test/borrado test/vinculos-01e-r1.ataque.test.ts test/clases-archivadas test/temas test/duplicado-de-clase.integracion.test.ts test/worker-objetos.integracion.test.ts test/objetos-reintento-r2.ataque.test.ts test/cola.integracion.test.ts test/lecturas-consistentes.integracion.test.ts test/admin-muro-02b-r1.ataque.test.ts test/autoria-02b-r1.ataque.test.ts test/logs-02b-r1.ataque.test.ts src/core/envivo src/core/clases $seleccion
     ```
     - El patrón de las publicadoras va entre comillas simples: en Git Bash, el acento grave queda literal (no ejecuta nada). Es el mismo grep con que el manager contó las 47.
     - Las 47 y las 48 se solapan en 12 (por ejemplo, `muro-c-r1.ataque`, `clases-archivadas-matriz` y `lecturas-fx-r2.ataque` están en las dos). Por mi grep, la unión de hoy es **83** (48 + 47 − 12), más los archivos fijos del comando; la cifra que vale es la que da el comando en cada corrida.
   - **En `frontend/`**, solo `npx vitest run src/lib/errores-ch3-r2.ataque.test.ts`: es la única prueba del frontend que lee `backend/src`. No hacen falta `lint`, `build` ni las 36 que leen todo `src/`, porque ningún archivo del frontend cambia.
   - **Sin `rg`:** las dos listas se arman con la herramienta Grep del agente, como en §E-01e.8: modo de archivos, cada patrón, ruta `backend/src` y `backend/test`, `glob` `*.test.ts`. Las cifras van igual al resumen.
   - El resumen verificable trae la tabla de "Pruebas requeridas", con el archivo y el título de cada caso, y los conteos de las corridas.
   - **El tester** usa la misma selección en sus rondas.
5. Tester: ronda 0 bis, nada. Después, los ataques.
6. Manager:
   - `lint` y `build` del backend;
   - la suite completa del backend;
   - en el frontend, `src/lib/errores-ch3-r2.ataque.test.ts`. La suite completa del frontend no hace falta: ni `frontend/` ni `shared/` cambian;
   - revisa el log (PA-07);
   - después, el commit de 01e2.

### §E-01e2.9. Para el humano: decisiones, textos y lo que va a `ESTADO.md`
**DH-43 · Restaurar una vinculada archivada: ¿recibe los recursos que su clase de origen publicó mientras estuvo archivada?** PB-2 (a) y N-11 dicen que una vinculada archivada no recibe copias, pero no dicen qué pasa al restaurarla.

Ejemplo: «Historia A asíncrona», vinculada a «Historia A», se archiva en julio. En agosto, el administrador publica «Guía de la unidad 3» en «Historia A». En septiembre restaura la asíncrona.
- **(a) Recomendada: no la recibe.**
  - Conserva lo que ya tenía, y desde la restauración recibe lo nuevo.
  - Si el administrador quiere esa guía en la asíncrona, la publica ahí.
  - Es la misma regla de «al vincular no se copian los que ya existían» (PB-2 (a)): solo llega lo que se publica mientras la vinculada puede recibirlo.
  - No cambia nada de ADMIN-01.
- (b) Al restaurarla, recibe las copias de lo que su origen publicó mientras estuvo archivada.
  - Restaurar (ruta de ADMIN-01) tendría que saber qué recursos se publicaron en ese tiempo. Por fechas es frágil si se archiva y se restaura varias veces; si no, hace falta guardar a quién no llegó cada recurso, que es una migración (PARADA).
  - Además, restaurar encolaría copias y avisos.
  - Cambia 01e2 y una ruta de ADMIN-01.

**RC-01** (§E-01e2.8): «No pudimos publicar el recurso. Inténtalo de nuevo.». La interfaz no lo muestra; se aprueba porque es un texto en español de la respuesta.

**No hay más decisiones.** PB-2 (a), N-11 y DH-12 (a) ya fijan:
- qué se copia y a quién;
- que editar o borrar no alcanza a la copia;
- que al vincular no se copia lo anterior;
- que quitar el vínculo conserva lo recibido;
- que cada clase tiene sus comentarios.

**Sin PARADA y sin migración** (§E-01e2, al inicio).

**Filas de `docs/ESTADO.md` §3 que deja esta enmienda** (las escribe el orquestador):
- «ENVIVO-01e2: los recursos de aprendizaje compartidos…»: **planeada en §E-01e2**. Al cerrarse, va con su commit.
- Nueva: «ENVIVO-01e2 (para la enmienda de 01i): la comprobación humana de 01i suma, si cabe en sus 7 puntos: publicar en la clase de origen un recurso de aprendizaje con un adjunto, verlo en «Recursos» de la vinculada con «Administración» y descargar su adjunto unos minutos después | La enmienda de arranque de 01i | `plan.md`, §E-01e2.8».
- Nueva: «ENVIVO-01e2 (R-33): publicar un recurso de aprendizaje espera las escrituras de su clase y de sus vinculadas, hasta 15 s; más allá, `503 SERVICIO_OCUPADO` sin escribir (el caso típico, detrás del borrado definitivo de una vinculada archivada) | DEPLOY (medir en el piloto) | `plan.md`, §E-01e2.8». **(N-01 de la revisión.)**
- Nueva **(N-03 de la revisión)**: «ENVIVO-01e2: un alumno inscrito en una clase de origen y en su vinculada recibirá dos `MATERIAL_CREADO` del mismo recurso, uno por clase; el consumidor puede agruparlos | NOTIFICACIONES | `plan.md`, §E-01e2.4».
- Sigue: «propagar ediciones de recursos compartidos (R-12)», con destino propio, ya en "Documentos a actualizar al cierre".

**Documentos que cambian al cierre** (solo propuestos; los autoriza el humano y los aplica el orquestador):
- **`docs/PRD.md`:**
  - **RN-12:** la oración «Si borrar o editar un recurso compartido en la clase de origen alcanza a la vinculada sigue abierto (RF-76, pregunta 21).» pasa a «Borrar o editar un recurso compartido en la clase de origen no alcanza a la copia de la vinculada, y borrar o archivar la clase de origen tampoco (ENVIVO-01, PB-2 (a)).».
  - **RF-76:** en el cierre de ENVIVO, que ya lo reescribe ("Documentos a actualizar al cierre"), la parte de recursos dice: «Los recursos de aprendizaje llegan como copias al publicarse: cada vinculada activa recibe la suya, con sus adjuntos y sus propios comentarios; corregir o borrar el original no alcanza a la copia; al vincular no se copian los que ya existían, y una vinculada archivada no recibe copias ni las recupera al restaurarse (ENVIVO-01, PB-2 (a), N-11 y DH-43).» La última oración se ajusta si DH-43 es (b).
- **(N-04 de la revisión) `docs/ARCHITECTURE-ESSENTIALS.md`, "Clases vinculadas" (línea 124, aplicada al cierre de 01e):** la oración «Los recursos compartidos con las vinculadas llegan con ENVIVO-01e2.» pasa a «Los recursos de aprendizaje que el admin publica en una clase de origen llegan como copias a cada vinculada activa, con sus adjuntos copiados del lado del almacén y sus propios comentarios; editar o borrar el original no alcanza a la copia (ENVIVO-01e2, PB-2 (a)).».
- **`docs/ARCHITECTURE-ESSENTIALS.md`, "Archivos":** al final de la viñeta «Duplicar y borrar una clase (ADMIN-01; DH-03 y DH-04)…», se agrega: «Los recursos de aprendizaje compartidos con las clases vinculadas (ENVIVO-01e2, PB-2 (a)) usan la misma maquinaria: al publicar en una clase de origen, la misma transacción crea en cada vinculada activa la publicación copia y sus filas de `archivos` con `copia_de`, y encola `COPIAR_OBJETOS`.»
- **`docs/ARCHITECTURE.md`, §8:**
  - en la fila de `PUBLICACION_CREADA`, `MATERIAL_CREADO` y `TAREA_CREADA`, «Aviso a cada alumno de la clase» pasa a «Aviso a cada alumno de la clase (también el de cada copia de un recurso compartido, a los alumnos de su vinculada; ENVIVO-01e2)»;
  - en la fila de `COPIAR_OBJETOS`, se agrega «y los adjuntos de las copias de un recurso de aprendizaje en las vinculadas (ENVIVO-01e2)».
  - La decisión D-34 del cierre de ENVIVO ya incluye PB-2.
- **`CLAUDE.md` y `docs/DESIGN.md`:** nada; no hay cambio de frontend ni de módulos.

### §E-01e2.R. Corrección de la revisión del manager (2026-12-01): M-01 y N-01 a N-05
Respuesta, uno por uno, a "Revisión de la enmienda de arranque de 01e2" de `revision.md`. Todo cambia dentro de §E-01e2 y de la línea de Estado.

- **M-01 · La selección no corría todas las pruebas de la ruta que cambia. Aceptado y corregido.**
  - §E-01e2.8, pasos, 4: la selección del backend suma, por grep en cada corrida, las pruebas que ejercitan `POST /api/clases/:claseId/publicaciones` o llaman a `crearPublicacion` (hoy **47**), con su guarda de lista no vacía y su cifra en el resumen, como las 48 lectoras.
  - Nombra además, por su archivo, las tres que van por el camino nuevo: `admin-muro-02b-r1.ataque`, `autoria-02b-r1.ataque` y `logs-02b-r1.ataque`.
  - La unión de hoy, por mi grep: **83** (48 + 47 − 12 en común), más los archivos fijos del comando.
  - §E-01e2.7, inventario (2), las cuenta entre las que ahora van por el camino con copias, y dice qué hacer si una queda en rojo (PARADA del programador).
  - **Hermanos del mismo hueco** (otras rutas o funciones cuyo camino cambia en 01e2):
    - `muro.ts` cambia solo el callback de esa ruta: entra por el mismo grep;
    - `crearPublicacion` es la única función de producción con un camino nuevo; `borrarPublicacion`, `editarRecurso`, el borrado definitivo, duplicar y `COPIAR_OBJETOS` no cambian. Sus pruebas sí ven copias nuevas en clases con vinculadas, pero ninguna de las existentes publica un recurso en una clase con vinculadas, y las del borrado, de duplicar y de `COPIAR_OBJETOS` ya estaban en la selección (`test/borrado`, `duplicado-de-clase`, `worker-objetos`, `objetos-reintento-r2`).
- **N-01 · R-33 decía «500». Aceptado.** R-33 y su fila de `ESTADO.md` dicen ahora `503 SERVICIO_OCUPADO` (el `P2028` traducido por `traducirErrorDeTransaccion`), con el caso típico (el borrado definitivo de una vinculada archivada, hasta 30 s) y la nota para PA-07.
- **N-02 · `DatosDeLaCopia` exige `claseId`. Aceptado.** La firma de `planDeCopiasDeRecurso` usa `Omit<DatosDeLaCopia, "claseId">` (§E-01e2.2).
- **N-03 · Los interruptores de `configuracion`. Aceptado.** §E-01e2.4 dice que el `MATERIAL_CREADO` de cada copia sigue los mismos interruptores que cualquier otro y que los aplica el consumidor de NOTIFICACIONES. Suma la fila de `ESTADO.md` del doble aviso, con destino NOTIFICACIONES (§E-01e2.9).
- **N-04 · ESSENTIALS:124. Aceptado.** §E-01e2.9 propone el reemplazo de «Los recursos compartidos con las vinculadas llegan con ENVIVO-01e2.».
- **N-05 · VIVO-1E2-09 (b) necesita un adjunto. Aceptado.** El caso lleva un adjunto y una vinculada activa, y suma el control sin adjunto (el borrado sigue y la copia de V se queda). El par «P y el borrado definitivo de O» de §E-01e2.3 dice lo mismo.

**Regla propuesta para `AGENTS.md`** (la autoriza el humano; la aplica el orquestador). Es la tercera omisión de la misma clase: M-01 de la revisión final de 01g2, M-02 de la enmienda de 01e y este M-01. En las tres, la selección nombraba las pruebas por prefijo de archivo o por módulo, y quedaban fuera pruebas que ejercitan lo que cambia desde otros archivos. Texto propuesto, como oración nueva al final de la viñeta «Suites por ronda» de "Pruebas":

> **Desde ENVIVO-01e2 (decisión del humano, <fecha>):** cuando una subentrega cambia el camino de una ruta o de una función de producción (otra consulta, otro bloqueo, otra transacción, otro callback), la selección de cada ronda suma, por grep en cada corrida, toda prueba que ejercita esa ruta (por su URL) o llama a esa función (por su nombre), además de la suite del módulo y de las pruebas que leen el código. El plan escribe el patrón literal, con la guarda de lista no vacía; el resumen trae la cifra y, si cambia, por qué. Una selección por prefijo de archivo o por módulo no basta. Motivo: M-01 de la revisión final de ENVIVO-01g2, M-02 de la enmienda de ENVIVO-01e y M-01 de la enmienda de ENVIVO-01e2.

### §E-01e2.P. PARADA del programador (2026-12-01): VIVO-1E15 (c) depende de las estadísticas
**El hecho** (del programador; verificado contra el código, sin correr nada):
- La prueba es `backend/test/envivo-borrado-de-clase.integracion.test.ts:760-833`, VIVO-1E15 (c) de 01e (commit `523c16d`).
- Pasa sola (19 de 19) y en la suite completa del cierre de 01e (4376 casos). En la selección de 01e2 (130 archivos, una sola base) falla en la aserción de las líneas 823-832, que exige que el nodo de `g` use `grabaciones_pkey` **con `Index Cond`**.
- Ahí el planificador eligió un `Merge Join` (`Merge Cond: g.id = "ANY_subquery".grabacion_id`), con `g` como un `Index Scan` de `grabaciones_pkey` recorrido entero, en orden y sin condición.
- El código de 01e2 no toca `grabaciones` ni `tomarGrabacionesDeClase`.

**1 · Diagnóstico.**
- **Qué fija la prueba de verdad:** nació con M-03 de la verificación de la enmienda de 01e. La forma anterior (un `OR` de dos `IN (subconsulta)`) no se vuelve semiunión: PostgreSQL la evalúa como un `SubPlan` por fila y recorre toda `grabaciones`. La forma actual (un solo `IN` con `UNION`) sí se vuelve semiunión, y **permite** llegar a cada fila de `g` por su llave. La prueba quería fijar esa **capacidad** de la sentencia.
- **Por qué depende de las estadísticas:** con `enable_seqscan = off` el planificador todavía elige el método de unión por costo.
  - **Con una semiunión** caben tres:
    - el bucle anidado, con `g` por dentro y `Index Cond`: el que pide la prueba;
    - el `Merge Join` sobre `grabaciones_pkey` recorrido en orden, que además ya entrega el `ORDER BY g.id`;
    - el `Hash Join`.
  - **El costo de cada uno** depende de cuántas filas cree que tiene `grabaciones` y de cuántas cree que devuelve la subconsulta. La subconsulta sin estadísticas usa estimaciones por omisión.
  - **En la selección de 01e2,** con muchas grabaciones creadas por otros archivos en la misma base, y con un `ANALYZE` automático que puede correr a mitad de la corrida, la estimación de la subconsulta queda grande frente a la tabla. Recorrer el índice en orden sale más barato que sondearlo fila por fila.
  - Es una elección de costo válida, no un error. La prueba fallaba porque afirmaba **la elección del planificador**, no la propiedad de la sentencia.
- **¿Es aceptable el `Merge Join` para la regla 4? Sí,** y no señala un problema de la sentencia de producción.
  - La regla pide que la consulta filtre por columna indexada, y lo hace: `grabaciones_de_clase` por el prefijo `clase_id` de su llave primaria, `sesiones_en_vivo` por `clase_id` y `grabaciones` por su llave primaria.
  - El planificador solo recorre `grabaciones_pkey` entero cuando estima que la parte de la clase es una fracción grande de la tabla; entonces es lo más barato.
  - En producción, con estadísticas al día y `grabaciones` creciendo (R-09), una clase toca unas decenas de filas: el bucle anidado con `Index Cond` gana.
  - La sentencia ya no tiene la forma que impedía la semiunión, que es lo que M-03 corrigió.

**2 · El remedio.**
- **(a) Afirmar solo la forma, sin depender del método de unión:**
  - que no haya ningún nodo con `"Parent Relationship": "SubPlan"` (la forma del `OR`);
  - que `g` sea un `Index Scan` o `Index Only Scan` de `grabaciones_pkey`;
  - que no haya `Seq Scan` sobre `grabaciones`.
  - No depende de las estadísticas, pero **ya no vigila «llegar por la llave».** Una sentencia que rompa el índice (por ejemplo, `g.id::text IN (…)`) daría un `Hash Join` con `grabaciones_pkey` recorrido entero, la misma forma que el `Merge Join` legítimo, y pasaría. No basta sola.
- **(b) Recomendada (corregida por M-01 de la verificación de esta subsección): comprobar la propiedad de la sentencia con una función que no depende del orden de la unión, del método de unión ni del método de acceso, y demostrarlo con un control.**
  - **Lo que cambió frente a la versión anterior de (b):** esa versión apagaba el `Merge Join` y el `Hash Join` y seguía exigiendo `Index Cond` sobre `g`. No era determinista: con solo el bucle anidado quedan tres formas legítimas y la aserción aceptaba una sola:
    1. el bucle anidado con `g` por dentro, con `Index Cond`;
    2. el bucle anidado con `g` por fuera: un `Index Scan` completo y en orden (gratis para el `ORDER BY g.id`), con la subconsulta materializada y un `Join Filter`. Gana con una tabla mediana y una subconsulta que se estima grande, que es el régimen de la selección de 01e2;
    3. el `Bitmap Heap Scan` de `g`, con `Recheck Cond`, sobre un `Bitmap Index Scan` de `grabaciones_pkey`.
  - **Las `SET LOCAL`:** queda **solo** `SET LOCAL enable_seqscan = off`, que ya está.
    - Hace falta: con una tabla diminuta, el planificador leería `g` de forma secuencial, y ese plan es legítimo pero no deja ver si hay un camino por índice.
    - `enable_mergejoin` y `enable_hashjoin` **no se apagan**: la función nueva acepta los tres métodos de unión. Así el plan comprobado queda más cerca del de producción.
    - No se usa `ANALYZE`.
  - **La función de comprobación,** `fallasDelPlan(plan): string[]`, local del caso. Recorre el JSON de `EXPLAIN (FORMAT JSON)` y devuelve una falla con su nombre por cada regla que no se cumple:
    1. **«subplan»:** hay algún nodo con `"Parent Relationship": "SubPlan"`. Es la forma del `OR`, que no se vuelve semiunión.
    2. **«secuencial»:** hay algún nodo `"Seq Scan"` con `"Relation Name": "grabaciones"`.
    3. **«sin la llave»** **(corregida por M-02 de la verificación)**. La llave se exige solo donde el plan la usa para unir:
       - **No hay nodo `g`** (`"Alias": "g"` con `"Relation Name": "grabaciones"`): falla.
       - **`g` es un `"Index Scan"` o un `"Index Only Scan"` con `"Index Cond"`:** falla si el `"Index Name"` no es `grabaciones_pkey`, o si su `"Index Cond"` no compara la columna sola (`(id = ` o `= id)`, como la regla 5).
       - **`g` es un `"Bitmap Heap Scan"`** (que siempre viene de una condición de índice): falla si ningún descendiente `"Bitmap Index Scan"` tiene `"Index Name": "grabaciones_pkey"` con un `"Index Cond"` que compara la columna sola.
       - **`g` es un `"Index Scan"` o un `"Index Only Scan"` sin `"Index Cond"`,** es decir, `g` recorrida entera (el `Hash Join`, el `Merge Join` o el bucle anidado con `g` por fuera): basta con que sea un recorrido por índice, **de cualquier índice**.
         - Con `enable_seqscan = off`, el planificador elige el índice más barato para recorrerla. Puede ser `grabaciones_pkey`, pero también `grabaciones_sesion_id_idx`, `grabaciones_grabada_en_id_idx`, `grabaciones_record_id_key` o `grabaciones_clave_objeto_key`, y el `Merge Join` puede leer otro índice y ordenar después.
         - Ahí la unión por `id` sin conversión la vigilan las reglas 4 y 5.
       - **`g` es cualquier otro tipo de nodo:** falla. El `"Seq Scan"`, además, lo marca la regla 2.
    4. **«conversión»:** alguna condición de `g` aplica una conversión o una función a su `id`. Las **condiciones de `g`** son:
       - el `"Index Cond"`, el `"Recheck Cond"` y el `"Filter"` del nodo `g`;
       - el `"Index Cond"` de su `Bitmap Index Scan`, si lo hay;
       - y todo `"Join Filter"`, `"Merge Cond"` o `"Hash Cond"` del plan que nombre `g.` (con `(?<![\w.])g\.`, para no tomar `g2.`).
       - Hay falla si alguna contiene `(g.id)::`, `(id)::` o un nombre de función inmediatamente antes de `(g.id)` o de `(id)` (expresión de guía: `/\((?:g\.)?id\)::|\b\w+\((?:g\.)?id\)/`).
       - Las conversiones de constantes, como `'…'::uuid` o `'borrada'::estado_grabacion`, no cuentan.
    5. **«sin la unión por id»:** ninguna condición de `g` compara la columna sola.
       - En las condiciones del nodo `g` y de su `Bitmap Index Scan`, la columna sale sin calificar: se busca `(id = ` o `= id)`.
       - En `Join Filter`, `Merge Cond` y `Hash Cond`, sale como `g.id`: se busca `(g.id = ` o `= g.id)`, en cualquier lado de la igualdad.
  - **Las tres formas legítimas pasan:**
    - la (1), por `Index Cond: (id = "ANY_subquery".grabacion_id)`;
    - la (2), por `Join Filter: (g.id = "ANY_subquery".grabacion_id)`;
    - la (3), por `Recheck Cond` y el `Index Cond` de su hijo.
    - También pasan el `Merge Join` (`Merge Cond: (g.id = …)`) y el `Hash Join` (`Hash Cond`, en cualquier orden). El estado (`Filter: (estado <> 'borrada'::…)`) no estorba.
  - **Repaso de las cinco reglas contra cada forma (M-02).** El texto de las condiciones es el que imprime PostgreSQL 17 (verificado por el manager).
    - En la tabla, «ok» quiere decir que la regla no da falla.
    - R1 a R5 son «subplan», «secuencial», «sin la llave», «conversión» y «sin la unión por id».
    - `g` se busca por su alias en todo el árbol, así que un `Memoize` o un `Materialize` en medio no cambia nada.

    | Forma | Cómo se lee `g` y dónde queda la unión | R1 | R2 | R3 | R4 | R5 | Resultado |
    |---|---|---|---|---|---|---|---|
    | 1. Bucle anidado, `g` por dentro (con o sin `Memoize` encima) | `Index Scan using grabaciones_pkey on grabaciones g`, `Index Cond: (id = "ANY_subquery".grabacion_id)`; el `Memoize` solo suma `Cache Key` | ok | ok | ok: con condición, `grabaciones_pkey` y `(id = ` | ok | ok: `(id = ` | `[]` |
    | 2. Bucle anidado, `g` por fuera (la subconsulta, con `Materialize`) | `Index Scan` de **cualquier** índice sin `Index Cond`; en el bucle, `Join Filter: (g.id = "ANY_subquery".grabacion_id)` | ok | ok | ok: recorrido entero por índice | ok | ok: `(g.id = ` | `[]` |
    | 3. `Bitmap Heap Scan` de `g` (dentro de un bucle anidado) | `Recheck Cond: (id = …)` en `g`, y su hijo `Bitmap Index Scan on grabaciones_pkey`, `Index Cond: (id = …)` | ok | ok | ok: hijo `grabaciones_pkey` con `(id = ` | ok | ok: `(id = ` | `[]` |
    | 4. `Merge Join` | `Index Scan` de `grabaciones_pkey` en orden, o de otro índice con un `Sort` encima, sin `Index Cond`; `Merge Cond: (g.id = "ANY_subquery".grabacion_id)` | ok | ok | ok: recorrido entero por índice | ok | ok: `(g.id = ` | `[]` |
    | 5. `Hash Join` (con `g` de cualquier lado) | `Index Scan` de cualquier índice (por ejemplo, `grabaciones_sesion_id_idx`) sin `Index Cond`; `Hash Cond: (g.id = …)` o `("ANY_subquery".grabacion_id = g.id)` | ok | ok | ok: recorrido entero por índice | ok | ok: `(g.id = ` o `= g.id)` | `[]` |
    | 6. `Index Only Scan` de `g` | No lo elige el planificador: `FOR NO KEY UPDATE OF g` necesita leer la fila. Si saliera, cuenta como `Index Scan`: con condición, como la 1; sin ella, como la 2, la 4 o la 5 | ok | ok | ok | ok | ok | `[]` |
    | Control: la forma con `OR` | `g` recorrida por índice, con `Filter` sobre `(hashed SubPlan 1)` y `(hashed SubPlan 2)`, y nodos con `"Parent Relationship": "SubPlan"` | **falla** | ok | ok | ok | puede dar ok (el `Filter` contiene `(id = `) | contiene **«subplan»** |
    | Control: `g.id::text IN …` | `g` recorrida por índice, sin condición de índice (no hay índice sobre `id::text`); `((g.id)::text = …)` en `Hash Cond`, `Merge Cond` o `Join Filter`, o `((id)::text = …)` en el `Filter` de `g` | ok | ok | ok: recorrido entero por índice | **falla** | **falla** | contiene **«conversión»** |

    - **Por qué la tabla es completa:** con la semiunión, los únicos métodos de unión de PostgreSQL son el bucle anidado (con `g` de un lado o del otro), el `Merge Join` y el `Hash Join`. Los únicos accesos por índice a `g` son el `Index Scan`, el `Index Only Scan` y el `Bitmap Heap Scan`.
    - **Las condiciones solo pueden quedar en estos lugares:** en `g` (formas 1 y 3) o en el nodo de unión (formas 2, 4 y 5). PostgreSQL no empuja la condición de unión dentro de una subconsulta con `UNION` (verificado por el manager).
    - **Ninguna forma legítima da falla, y cada forma del control da la suya.**
    - **Las expresiones exactas las ajusta el programador a lo que imprime PostgreSQL, sin aflojar ninguna regla.** Si una forma legítima sale con un texto que estas expresiones no prevén, la amplía y lo dice en su resumen. Nunca quita una regla ni la condición del control.
  - **Las aserciones del caso,** en la misma transacción revertida:
    - `expect(fallasDelPlan(planDeProduccion), plan).toEqual([])`, con la sentencia que sale del código (`sentenciaParaTomarGrabacionesDeClase(objetivo)`);
    - **el control** (sustituye a la mutación de `adapters/db/grabaciones.ts`, que en 01e2 es de "No se toca"):
      - con la forma anterior de M-03, escrita literal en la prueba (el `OR` de dos `IN`, con el mismo `FOR NO KEY UPDATE OF g`), las fallas contienen «subplan»;
      - con la forma del índice roto, `WHERE g.id::text IN (SELECT gc.grabacion_id::text … UNION SELECT g2.id::text …)`, contienen «conversión».
  - **Por qué no es maquillaje:**
    - la prueba fija la propiedad de la sentencia: es una semiunión, sin `SubPlan`, que lee `g` por su llave y la une por `id` sin conversiones;
    - acepta cualquier plan legítimo, y el control demuestra que sigue distinguiendo las formas malas;
    - `SET LOCAL` muere con la transacción revertida.
  - **Por qué no vuelve a pasar en la suite completa:** ninguna regla depende de las estimaciones, del orden de la unión ni del método de unión o de acceso. **R-41 desaparece.**
- **(c) Cambiar la sentencia de producción** (por ejemplo, leer primero los ids y tomar después con `id = ANY($ids)`). **No la recomiendo:**
  - toca `adapters/db/grabaciones.ts`, de 01e ya cerrada y fuera de 01e2;
  - obliga a repasar el orden de bloqueo de §E-01e.3 y las `*.ataque` de 01e (`borrado-01e-r1/r2`);
  - y no gana nada en producción: el plan sigue dependiendo de las estadísticas, que es lo correcto.
- **No hace falta decisión del humano:** el remedio solo cambia un caso de prueba normal de un encargo anterior, sin código de producción. Lo arbitra el manager (`AGENTS.md`, "Reglas del equipo").

**3 · Los hermanos** (`rg -n "EXPLAIN|Index Cond|Seq Scan|enable_seqscan|enable_\w+join" backend/test backend/src`):

| Prueba | Qué afirma | Mismo riesgo | ¿Aplica el remedio? |
|---|---|---|---|
| `envivo-borrado-de-clase.integracion:760`, VIVO-1E15 (c) | la unión y el `Index Cond` sobre `g` | **sí**: hay una unión | sí: es esta |
| `alumnos.integracion:641`, PR-B05 | que el plan nombre un índice, en una consulta de **una sola tabla** (`pr_b05_usuarios`, creada por la prueba) | no: sin unión, y con estadísticas de una tabla que nadie más llena | no |
| `alumnos-b-r1.ataque:1000` | el índice de trigramas en una tabla propia de una sola tabla (`b_r1_trgm`) | no, por lo mismo | no |
| `migracion-foro-01.integracion:303` | que no haya `Seq Scan` en tres consultas de `participaciones_foro` | no: con `enable_seqscan = off` solo aparece si no hay camino por índice, sea cual sea la estadística | no |
| `usuarios-admin-migracion.integracion:40`, ADM-1E16 | que no haya `Seq Scan on usuarios` | no, por lo mismo | no |

Ninguna otra prueba afirma la forma de un plan. Solo VIVO-1E15 (c) afirma un método de acceso dentro de una unión.

**4 · "Se toca", la lista cerrada y la selección (cambian):**
- **"Se toca": 11 archivos** (antes 10). Se suma el número 11, `backend/test/envivo-borrado-de-clase.integracion.test.ts`, solo por el caso de abajo.
- **Lista cerrada** (antes vacía):
  - **el caso:** `envivo-borrado-de-clase.integracion.test.ts`, «VIVO-1E15 (c): …» (líneas 760-833). El programador puede cambiar solo ese caso:
    - **(corregido por M-01)** el título, que pasa a «VIVO-1E15 (c): con enable_seqscan apagado, la sentencia de tomarGrabacionesDeClase es una semiunión sin SubPlan que lee grabaciones por índice (por grabaciones_pkey donde la une con una condición de índice) y la une por id sin conversión, con cualquier método de unión; la forma con OR y la de id::text no pasan la misma comprobación»;
    - **sin `SET LOCAL` nuevas:** se queda solo la `SET LOCAL enable_seqscan = off` de hoy;
    - el reemplazo del bloque que va de `const texto = JSON.stringify(plan)` hasta el final del caso (hoy, las líneas 787-832): la aserción de `grabaciones_pkey`, el recorrido de los nodos y las dos aserciones. En su lugar va la función local `fallasDelPlan` del punto 2 (b), con la aserción `toEqual([])` sobre el plan de producción;
    - en la misma transacción revertida, los dos `EXPLAIN (FORMAT JSON)` del control, con sus sentencias escritas en el caso y sus aserciones (las fallas contienen «subplan» y «conversión»);
    - el comentario del porqué, que remite a §E-01e2.P.
  - **Lo que no cambia en ese caso:**
    - el escenario: una clase, una sesión, una grabación por referencia y otra por sesión;
    - la sentencia de producción, que se pide con `sentenciaParaTomarGrabacionesDeClase(objetivo)`;
    - la transacción con la marca `REVERTIR`, su `timeout` y su `maxWait`.
  - El resto del archivo no cambia.
- **La selección de cada ronda no cambia:** el archivo ya entra por `test/envivo`.
- **Si una `*.ataque` de 01e afirma lo mismo:** ninguna lo hace (el grep de arriba no da ninguna). No hay C-n.

**5 · Las dos diferencias que declaró el programador en las pruebas nuevas:**
- **La copia vista por el alumno, en la lista «Recursos»** (`GET …/recursos?bloque=aprendizaje&tema=…`): **aceptada.**
  - El detalle (`GET /clases/:claseId/recursos/:recursoId`, `handlers/clases/recursos.ts:77-83`) es solo de maestro y admin; la lista es la vista del alumno.
  - Una precisión para VIVO-1E2-11: el alumno de O fuera de V recibe, en la lista de V, `403 SIN_ACCESO_A_LA_CLASE`. En el detalle recibe `403 ROL_NO_PERMITIDO`, porque la cadena comprueba el rol antes que la pertenencia. El caso afirma los dos así. Para el maestro de V vale lo que dice el plan.
- **El espía de VIVO-1E2-12, `ejecutorQueAnotaLlamadas`** (anota las llamadas de modelo; el SQL etiquetado no se anota, `ayudas-envivo.ts:833`): **aceptado, con una condición.**
  - Cubre lo que puede crecer con las receptoras y los adjuntos: las lecturas de vinculadas, de temas y de archivos, y los `createMany`. La mutación de un `createMany` por receptora en un ciclo lo tumba. El resumen lo muestra.
  - Las sentencias de SQL etiquetado del camino con copias son dos y fijas: `tomarClasesParaCopiar` y el `bloquearTemaParaUsar` del origen.
  - **La condición:** el resumen lo dice, y el manager comprueba en `publicaciones.ts` que ningún SQL etiquetado va dentro de un ciclo.

**Riesgo:** ninguno nuevo. **(M-01) R-41 desaparece:** la comprobación ya acepta las formas legítimas del plan, sea cual sea el orden o el método de la unión. Si PostgreSQL imprime una forma legítima con otro texto, el mensaje de la aserción trae el plan, y el programador amplía la expresión sin aflojar ninguna regla (punto 2 (b)).

**Corrección por M-01 de la verificación de esta subsección (2026-12-01):**
- (b) ya no apaga el `Merge Join` ni el `Hash Join` y ya no exige `Index Cond`.
- Comprueba la propiedad de la sentencia con `fallasDelPlan`, con cinco reglas: sin `SubPlan`, sin lectura secuencial, `g` por `grabaciones_pkey` (`Index Scan` o `Bitmap Heap Scan` sobre su `Bitmap Index Scan`), sin conversión ni función sobre `id` en las condiciones de `g`, y con una comparación de `id` solo, en `Index Cond`, `Recheck Cond`, `Join Filter`, `Merge Cond` o `Hash Cond`.
- El control (la forma con `OR` y la de `id::text`) debe reprobarla.
- Queda solo `SET LOCAL enable_seqscan = off`.
- R-41 sale.
- La lista cerrada sigue con el mismo caso, con lo que el programador puede cambiar escrito arriba.
- "Se toca" (11) y la selección no cambian.

**Corrección por M-02 de la verificación (2026-12-01):**
- La regla 3 exige `grabaciones_pkey`, comparando `id` sola, **solo cuando `g` o su `Bitmap Index Scan` lleva una condición de índice**. Si `g` se recorre entera, basta con cualquier índice: el planificador elige el más barato, y la unión la vigilan las reglas 4 y 5.
- Las demás reglas, el control, la única `SET LOCAL enable_seqscan = off`, la lista cerrada, "Se toca" (11) y la selección no cambian.
- El repaso de las cinco reglas contra cada forma legítima y contra el control queda en la tabla del punto 2 (b).

**Lo que sigue:**
1. El manager revisa esta subsección: es una enmienda; el orquestador ya guardó la copia previa.
2. Después, el programador cambia solo ese caso, prueba el control y reanuda las mutaciones, la corrida del frontend (`src/lib/errores-ch3-r2.ataque.test.ts`) y su resumen.

### §E-01e2.T. Corrección por T-48 del tester (ronda 1 de 01e2): duplicar una vinculada mientras su origen publica
**El hallazgo:** `reporte-tester.md`, «ENVIVO-01e2 · Ronda 1»; prueba `backend/test/recursos-01e2-r1.ataque.test.ts`, ATQ-1E2-01. Verificado contra el código de hoy (`duplicado-de-clase.ts:53-168`, `publicaciones.ts:216-227`, `workers/objetos.ts:52-88` y `copias-de-archivos.ts:16-31`).

**1 · Diagnóstico.**
- **La ventana exacta:** `duplicarEn` hace, en READ COMMITTED y en este orden:
  1. toma la clase original `FOR SHARE` (`:66-68`);
  2. toma los maestros;
  3. comprueba que la clase no tenga archivos en copia (`:75-79`, M-02 de ADMIN-01);
  4. y **después** lee temas, recursos y archivos (`:82-126`), cada lectura en su propia instantánea.
- **Lo que hace 01e2 en medio:** la publicación toma la vinculada también `FOR SHARE` (`tomarClasesParaCopiar`), que es compatible con la de duplicar.
  - Si la publicación confirma entre la comprobación (paso 3) y las lecturas (paso 4), duplicar lee la copia recién confirmada en V1.
  - Esa copia tiene un archivo `confirmado` con `copia_de` apuntando al original del origen, y su objeto todavía no existe en el almacén. El duplicado crea su copia apuntando a ese archivo de V1.
- **Lo que hace después el worker:** si `COPIAR_OBJETOS` del duplicado corre antes que el de V1, `leerCopiasPendientes` trae la clave de V1 (la fila existe), pero `almacen.copiar` no encuentra el objeto.
  - El worker lo trata como «sin origen» y lo descarta (`workers/objetos.ts:73-79`, `descartarCopias`).
  - Ese descarte es una decisión de ADMIN-01 (ESSENTIALS, "Archivos": «si el original ya no existe… la copia pasa a `descartado`»). Era correcta mientras ningún original podía estar en copia: un objeto ausente era definitivo.
- **Por qué no pasaba antes:** antes de 01e2, solo duplicar creaba filas con `copia_de`, y siempre en una clase **nueva**, que nadie más ve hasta que confirma. Comprobar antes de leer bastaba. 01e2 crea archivos en copia **dentro de una clase que ya existe** (la vinculada), y por eso la comprobación de M-02 ya no basta.
- **Mi omisión:** §E-01e2.3 dio por inocuo «P y duplicar: los `FOR SHARE` son compatibles».

**Hermanos** (toda operación con el patrón «comprobar que no hay copias en curso, o leer archivos, y después actuar», y los estados vecinos):

| Operación | ¿Comprueba copias en curso o lee archivos para copiarlos? | ¿01e2 la vuelve insegura? | ¿Aplica el remedio? |
|---|---|---|---|
| Duplicar una vinculada (ADMIN-01) | sí: comprueba y después lee | **sí, es T-48** | sí: la publicación ya no puede confirmar copias en V mientras duplicar tiene V |
| Duplicar el origen | sí | no: los archivos que la publicación confirma en el origen son subidas nuevas, con su objeto ya en el almacén (`archivosParaPublicar` lo comprueba), y nunca están en copia | queda en serie con la publicación igual (la toma alcanza al origen); no le hace falta |
| Borrado definitivo (`CLASE_CON_COPIAS_EN_CURSO`) | sí, `copiaPropia` y `originalDeOtra` | no: toma la clase `FOR UPDATE` antes de comprobar, en serie con la toma de la publicación (VIVO-1E2-09) | no le hace falta |
| Archivar y restaurar | no leen archivos | no | — |
| Vincular (DH-39) | copia referencias de **grabaciones**, no archivos | no | — |
| Borrar una publicación, o quitar un adjunto que todavía se copia (CLASES, ADMIN-01 M-02) | pasa el archivo a `descartado` con `copia_de` nulo; el worker ya no lo ve | no | — |
| Descargar un adjunto en copia (`ARCHIVO_EN_COPIA`) | lee `copia_de` en cada petición | no | — |
| Editar la copia en V1 y sumarle adjuntos | son subidas nuevas, con su objeto | no | — |
| Publicar en cadena (una copia que es origen de otra copia) | — | **no existe:** sin cadenas (DH-12 (a); `decidirVinculo` no deja que una vinculada sea origen), así que una publicación en la vinculada no copia nada. Los archivos de una copia solo salen de originales subidos al origen | — |
| `COPIAR_OBJETOS` de la propia publicación | su origen es el archivo del origen recién confirmado, con su objeto | no | — |

**2 · El remedio.**
- **(a) Recomendada: la toma de la publicación pasa de `FOR SHARE` a `FOR NO KEY UPDATE`.** Es una sola palabra de `tomarClasesParaCopiar`, en `publicaciones.ts` (ya en "Se toca"), con su comentario.
  - **Cierra la ventana de verdad**, sin tocar duplicar ni el worker de ADMIN-01, que siguen en "No se toca": `FOR NO KEY UPDATE` choca con el `FOR SHARE` de duplicar.
    - **Si duplicar llega primero:** la publicación espera la fila de V1 hasta que duplicar confirma. Duplicar leyó V1 sin la copia nueva, y la copia llega a V1 después.
    - **Si la publicación llega primero:** duplicar espera la fila de V1. Al tomarla, su comprobación M-02 corre después (READ COMMITTED) y ve la copia en curso: responde `409 CLASE_CON_COPIAS_EN_CURSO` sin escribir. Es lo mismo que pasa hoy sin carrera (el control ATQ-1E2-02) y tiene su texto y sus caminos ya aprobados (ADM-1C11 y ADM-1C13).
    - No queda ningún orden en que duplicar lea una copia en curso de V1.
  - **Lo que cambia en la tabla de §E-01e2.3** (la fila de la publicación, con el modo nuevo):
    - `FOR NO KEY UPDATE` choca con `FOR SHARE` (el registro y duplicar), con `FOR NO KEY UPDATE` (`bloquearClase`, vincular, quitar, archivar, restaurar y otra publicación) y con `FOR UPDATE` (el borrado definitivo). Es compatible con `FOR KEY SHARE`.
    - **P y otra P en el mismo origen:** ahora van en serie. La segunda espera y después deja su copia.
    - **P y el registro de grabaciones** (que toma sus clases `FOR SHARE`): ahora van en serie sobre las clases que comparten. Su resultado no cambia, porque el registro solo crea grabaciones y referencias.
    - **P y duplicar** (el origen o una vinculada): en serie, como arriba.
    - **Sin ciclos:** todas toman sus clases antes que cualquier otra fila, en orden de `id`. La publicación, el registro, vincular y el borrado, en una sola sentencia ordenada; duplicar, una sola clase.
      - Duplicar toma después los maestros (`bloquearMaestrosActivos`, `FOR SHARE` de `usuarios`). La publicación solo toma `FOR KEY SHARE` del autor por la llave foránea, que es compatible.
      - **Ningún par forma ciclo.**
    - Lo demás de §E-01e2.3 (vincular, quitar, archivar, restaurar y el borrado) ya chocaba con `FOR SHARE` y sigue igual.
  - **Riesgo:** la publicación espera más a menudo: también detrás del registro y de duplicar, que tiene un `timeout` de 30 s. R-33 lo suma: pasados sus 15 s, `503 SERVICIO_OCUPADO` sin escribir. En el piloto, una sola persona publica y duplica.
  - **No hace falta decisión del humano:**
    - no cambia código de ADMIN-01 ni una conducta que la persona no conociera. Que duplicar responda `409` con «Esta clase tiene archivos que todavía se están copiando. Inténtalo en unos minutos.» mientras hay copias en curso ya existe, y desde 01e2 también pasa justo después de publicar en su origen;
    - para que el humano lo sepa: un recurso publicado en el origen deja la vinculada sin poder duplicarse unos segundos o minutos, hasta que se copian sus adjuntos.
- **(b) Duplicar vuelve a comprobar después de leer, dentro de su transacción, y responde `409`.**
  - Cierra la ventana: lo que sus lecturas vieron confirmó antes de la nueva comprobación. Puede dar un `409` de más, si la publicación confirma entre las lecturas y la comprobación.
  - **Toca `duplicado-de-clase.ts`, código cerrado de ADMIN-01 que está en "No se toca":** pide la autorización del humano, y la lista cerrada se ampliaría con las pruebas de duplicar.
  - No la recomiendo, porque (a) cierra lo mismo dentro de 01e2.
- **(c) La copia del duplicado apunta a la raíz** (sigue `copia_de` hasta el archivo que sí tiene objeto). Cierra este caso, pero cambia `core/clases/duplicado.ts` y `duplicado-de-clase.ts` (ADMIN-01, "No se toca") y crea copias de una copia que no se terminó. No la recomiendo.
- **(d) El worker no descarta cuando el origen todavía está en copia** (el archivo de origen con `copia_de` no nulo), y lanza el error para que pg-boss reintente.
  - **Solo estrecha la ventana:** si la copia de V1 tarda más que los tres reintentos, la cola de fallidos la descarta igual.
  - Toca `workers/objetos.ts` y `copias-de-archivos.ts` (ADMIN-01, "No se toca").
  - Hoy el descarte no traga un error: es la regla de ADMIN-01 para un original que ya no existe, con su `warn` (`copias_sin_origen`).
  - Puede quedar como defensa en un encargo propio. No la recomiendo para 01e2.

**3 · "Se toca", la lista cerrada, las pruebas y la selección.**
- **"Se toca": sigue en 11 archivos.** El cambio va en `publicaciones.ts` (número 3) y en la prueba de carreras (número 7), que ya están. Duplicar, el worker y ADMIN-01 siguen en "No se toca".
- **La lista cerrada no cambia:** no cambia ninguna firma ni ninguna prueba normal de otro encargo.
  - Las pruebas y `*.ataque` de duplicar (`duplicado-de-clase.integracion`, `borrado-duplicado-r1/r2`, `gestion-02a-r1` y las de `clases-admin` del frontend) no publican en una clase con vinculadas. No se enteran del modo nuevo.
  - `rg -n "FOR SHARE|NO KEY UPDATE|tomarClasesParaCopiar" backend/test`: las coincidencias son retenciones propias de cada prueba. Ninguna prueba normal fija el modo de la toma; la única que lo da por supuesto es ATQ-1E2-01 (abajo, C-49).
- **Las pruebas normales de 01e2 que cambian** (son de esta subentrega, en "Se toca"):
  - **VIVO-1E2-09, «dos publicaciones a la vez en el origen no se esperan y dejan dos copias en V1»** (`envivo-recursos-compartidos-carreras.integracion.test.ts:434`). Pasa a «**van en serie**: la segunda se forma detrás de la fila de una clase que la primera retiene, y las dos dejan su copia en V1, sin `40P01`».
    - Con el modo nuevo, la forma de hoy (la primera, en pausa, espera a que termine la segunda) se quedaría esperando hasta su `timeout`. Se reescribe con `formadasDetrasDe` sobre esa fila.
  - Las demás de 01e2 no cambian.
- **Pruebas requeridas nuevas:**
  - **VIVO-1E2-13** (en el archivo de carreras), **publicar y duplicar V1 a la vez, en los dos órdenes:**
    - (a) duplicar retiene V1 (en pausa justo después de su comprobación M-02, con `ejecutorConGancho("archivo.findFirst")`, como ATQ-1E2-01) y la publicación se forma detrás de la fila de V1 (`formadasDetrasDe`). El duplicado no tiene la copia nueva, y ninguno de sus archivos tiene `copia_de` hacia un archivo en copia. Al soltar, V1 recibe su copia;
    - (b) la publicación retiene sus clases (en pausa antes de `alGuardar`) y duplicar se forma detrás: `409 CLASE_CON_COPIAS_EN_CURSO`, sin clase nueva ni trabajos;
    - en los dos, sin `40P01`, `23503` ni 500;
    - **mutación:** con `FOR SHARE` (el modo anterior), (a) no se forma (la publicación termina sin esperar) y el duplicado copia desde un archivo en copia: el caso falla.
  - **VIVO-1E2-14** (ídem), **publicar y el registro de grabaciones a la vez, en los dos órdenes:** van en serie sobre el origen; los dos terminan. La publicación deja sus copias y el registro sus referencias, sin `40P01`.
  - **ATQ-1E2-01 del tester necesita un C-n (C-49), y no un cambio del programador.**
    - Su gancho (`recursos-01e2-r1.ataque.test.ts:135-137`) **espera** a que la publicación termine dentro de la transacción de duplicar.
    - Con el remedio, la publicación espera la fila de V1, que duplicar retiene: el gancho se quedaría esperando hasta el `timeout` de duplicar. Lo que el caso afirma sigue valiendo; lo que ya no sirve es su forma de lanzar la carrera.
- **La selección de cada ronda no cambia:**
  - el camino que cambia es el de `crearPublicacion`, ya en el grep de las publicadoras;
  - las de duplicar ya entran por `test/duplicado-de-clase.integracion.test.ts` y `test/borrado` (`borrado-duplicado-r1/r2`);
  - las del registro, por `test/envivo`;
  - la del tester, por `test/recursos`.
- **C-49, ronda 0 de la corrección** (lo aplica el tester; lo arbitra el manager): en `backend/test/recursos-01e2-r1.ataque.test.ts`, caso ATQ-1E2-01.
  - **El ancla** es la línea `      titulo = (await publicarDirecto(r.origen, [archivoParaPublicarDePrueba(adjunto)])).titulo` (la 136; aparece una vez).
  - **El gancho cambia así:**
    - lanza la publicación **sin esperarla** y guarda su promesa;
    - espera, con `formadasDetrasDe` sobre el `pid` de la transacción de duplicar (o con el aviso de que la publicación terminó, lo que pase primero), a que la publicación se forme detrás de la fila de V1;
    - y vuelve.
  - **Después de `resultadoDe(…)`,** el caso espera esa promesa y toma `titulo` de ella, antes de la precondición `copiaEnV1`.
  - **No cambian:** las aserciones de las líneas 159-190 ni el control ATQ-1E2-02. Los comentarios de las líneas 40 y 121-125 («dos `FOR SHARE` compatibles», «no se esperan») pasan a describir la toma `FOR NO KEY UPDATE`, con la nota «C-49 (§E-01e2.T)».
  - **Con el remedio,** el caso da «ok», con un duplicado sin la copia nueva, `fuentesEnCopia: []` y `descartadasPorElWorker: 0`.
  - **Con el modo anterior,** la publicación termina sin formarse y el caso vuelve a fallar como hoy: sigue vigilando T-48.
  - **Si el ancla no aparece exactamente una vez, PARADA del tester.**

**4 · Para el humano:** ninguna decisión. No hay migración, no se toca código cerrado y el `409` de duplicar ya existía con su texto. Solo para que lo sepa: después de publicar un recurso con adjuntos en una clase de origen, duplicar su vinculada puede responder «Esta clase tiene archivos que todavía se están copiando. Inténtalo en unos minutos.» hasta que terminan las copias.

**Lo que sigue:**
1. El manager revisa esta subsección (copia previa guardada por el orquestador).
2. El tester aplica C-49 (ronda 0 de la corrección).
3. Después, el programador:
   - cambia el modo de la toma en `publicaciones.ts` y su comentario;
   - reescribe VIVO-1E2-09 («dos publicaciones») como arriba;
   - agrega VIVO-1E2-13 y VIVO-1E2-14, con la mutación;
   - corre la selección de §E-01e2.8, en la que ya entra ATQ-1E2-01.
4. El tester vuelve a atacar (ronda 2).

## §E-01e. Enmienda de arranque de 01e (2026-12-01): clases vinculadas y el borrado definitivo con grabaciones
Rama `feat/envivo-02-grabaciones-y-recurrentes`. Base de "No se toca": **`e615c70`** (01g2). Fuentes:
- en el plan: §D-3 (rutas 19 a 21 y los códigos), §D-4 («Vincular», «Borrado definitivo», «Copias de recursos»), DH-10 (a) y DH-12 (a), aprobadas el 2026-11-17, §E1.5 (la lápida), §E2.3, §E4.7 (la lectura de lo que recibe una clase al vincularse), la subentrega «ENVIVO-01e», §E-01d (.1, el orden de bloqueo y la relectura; .3, la lápida y DH-28; .8, las notas para 01e) y §E-01g2 (el bloque lista las referencias de la clase, vengan de donde vengan);
- en `docs/ESTADO.md` §3: las filas «pregunta del humano del 2026-11-18 sobre los niveles de `clases_vinculadas`», «ENVIVO-01d (para la enmienda de 01e)», «ENVIVO-01c (T-10)» y la de DH-22 (b);
- en `revision.md`: "Revisión final — ENVIVO-01d" (lo que vive entre 01d y 01e);
- el código de `e615c70`: `adapters/db/grabaciones.ts`, `borrado-de-clase.ts` y `bloqueo-clase.ts`; `core/envivo/grabaciones.ts`; `handlers/envivo/grabaciones.ts` y `handlers/clases/gestion.ts`; `schema.prisma` y la migración de 01b (solo lectura); y `shared/src/envivo.ts` y `clases.ts`.

**§E-01e manda sobre lo anterior en lo que toca a 01e:** §D-3 (rutas 19 a 21), §D-4 («Vincular» y «Borrado definitivo»), la subentrega «ENVIVO-01e», sus "Pruebas requeridas" y la nota de §E-01d.8 sobre la carrera. No escribe la de 01i, la de 01e2 ni la Enmienda 10. Búsquedas con la exclusión de §E1.4.

**Sin PARADA y sin migración.** Las tablas existen desde la migración de 01b y sus índices alcanzan todas las consultas nuevas (§E-01e.7, inventario de acceso):
- `clases_vinculadas`: llave primaria `clase_id`, índice `origen_id`, el `CHECK` de clases distintas y las dos llaves foráneas en cascada;
- `grabaciones_de_clase`: llave primaria `(clase_id, grabacion_id)`, índice `grabacion_id` y el de la lista;
- `grabaciones`: índice `sesion_id`, con `ON DELETE SET NULL`;
- `sesiones_en_vivo`: índices por `clase_id`.

**El corte (decisión de partición, por conteo; `AGENTS.md`, "Tamaño de subentregas"):** 01e son **30 archivos** sin los recursos compartidos (§E-01e.6). Los recursos compartidos (PB-2 a, aprobada) suman unos 8 más (`core/envivo/recursos-compartidos.ts` y su prueba, `adapters/db/publicaciones.ts`, `handlers/clases/muro.ts`, su prueba de integración, las ayudas y los C-n de las pruebas del muro y de Recursos que fijan las colas de avisos). Con ellos serían unos 38, más de 30. Por eso van a **01e2**, con su enmienda de arranque corta, justo después de 01e (DH-40). 01e2 depende de los vínculos de 01e; 01e no depende de 01e2.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Las rutas 19 a 21, sus reglas (DH-12) y la clase archivada | §E-01e.1 |
| 2 | Qué copia `copiarReferenciasDeOrigen` (DH-39), quitar el vínculo y lo que el origen grabe después | §E-01e.2 |
| 3 | Un solo orden de bloqueo, la carrera de §E-01d.8 y la sesión que desaparece | §E-01e.3 |
| 4 | El borrado definitivo de una clase con grabaciones (DH-10) y su conteo | §E-01e.4 |
| 5 | Qué ve la persona al cerrar 01e y la comprobación humana | §E-01e.5 |
| 6 | "Se toca" (30), "No se toca", listas cerradas, C-42 a C-48 y vigiladas | §E-01e.6 |
| 7 | Los inventarios (1) a (7) y el acceso a datos | §E-01e.7 |
| 8 | Autorización, pruebas `VIVO-1E01` a `VIVO-1E15`, textos, ataques, riesgos y pasos (con la selección de cada ronda, M-02) | §E-01e.8 |
| R | Corrección de la revisión del manager (2026-12-01): M-01 (el borrado toma las grabaciones de la clase en orden de `id`; la ruta 17 y las escrituras de una sola clase en la tabla de bloqueos; VIVO-1E15), M-02 (la selección del backend suma las pruebas que leen el código) y N-01 a N-04 | §E-01e.3, §E-01e.4, §E-01e.8 y §E-01e.9 |
| T | Corrección por T-47 del tester (ronda 1 de 01e): la sesión que desaparece decide solo con la relectura y nace lápida; los hermanos del mismo hueco; DH-42 | §E-01e.3, §E-01e.4, §E-01e.8 y §E-01e.9 |
| 9 | Para el humano: DH-39 a DH-42, y las filas de `ESTADO.md` | §E-01e.9 |

**Lo que el humano aprueba, en llano:** el administrador podrá vincular una clase (la que recibe) a su clase de origen y quitar ese vínculo. Por ahora lo hace la API; la pantalla llega con 01i. Al vincular, la clase recibe las grabaciones que el origen ya muestra; después, cada grabación nueva del origen le llega sola. Quitar el vínculo conserva lo recibido. Borrar definitivamente una clase quita de la plataforma las grabaciones que solo ella muestra y conserva las que otra clase también muestra. Nada se borra del proveedor. El aviso de borrar dirá las dos cifras desde 01i. Decides tres cosas:
- qué recibe exactamente una clase al vincularse (DH-39);
- cuándo van los recursos compartidos (DH-40), que ahora son una subentrega aparte, 01e2, y **cambian tu orden**;
- si la selección de pruebas de cada ronda del backend suma siempre las que leen el código (DH-41);
- **(corrección por T-47)** qué pasa con la última grabación de una clase de origen que se borra antes de que la plataforma la registre (DH-42). Con la recomendada, queda borrada de la plataforma y no llega a la vinculada; sigue en el proveedor.

Apruebas dos textos de error (VC-01 y VC-02).

### §E-01e.1. Las rutas de vínculos y sus reglas
- **Quién:** solo el administrador (DH-12 (a), aprobada el 2026-11-17; RF-76 no da el vínculo al maestro). Las tres rutas, con la cadena de siempre (`protegido()`):

| # | Método y ruta | Cadena | Clase archivada (la de `:claseId`) | Respuesta |
|---|---|---|---|---|
| 19 | `GET /api/admin/vinculos?cursor=&limite=` | `protegido({ roles: ["admin"] })` | — | `200 { vinculos, siguienteCursor }` |
| 20 | `PUT /api/admin/clases/:claseId/vinculo` (`{ origenId }`) | `protegido({ roles: ["admin"], pertenencia: "propiedad" })` | cerrada: `409 CLASE_ARCHIVADA` | `200 { vinculo }` |
| 21 | `DELETE /api/admin/clases/:claseId/vinculo` | `protegido({ roles: ["admin"], pertenencia: "propiedad", enClaseArchivada: "gestion" })` | abierta (`gestion`): quitar no escribe contenido en la clase, y el admin debe poder hacerlo antes de borrarla | `204` |

- **`shared/src/envivo.ts`:**
  - `vinculoCuerpoSchema = z.object({ origenId: z.uuid({ error: MENSAJE_NO_VALIDO }).transform(minúsculas) })`. Sin prefijo literal en el mensaje: `validarCuerpo` arma «origenId: no es válido», así que no toca el inventario de `lib/errores-ch3-r2.ataque`.
  - `listaDeVinculosConsultaSchema = z.object({ cursor: <el cursor uuid de las listas, sin prefijo>, limite: listaDeSesionesConsultaSchema.shape.limite })`.
  - `claseDelVinculoSchema = z.strictObject({ id: z.uuid(), nombre: z.string(), archivada: z.boolean() })`.
  - `vinculoSchema = z.strictObject({ clase: claseDelVinculoSchema, origen: claseDelVinculoSchema, creadoEn: z.iso.datetime() })`.
  - `vinculoRespuestaSchema = z.strictObject({ vinculo: vinculoSchema })`.
  - `listaDeVinculosRespuestaSchema = z.strictObject({ vinculos: z.array(vinculoSchema), siguienteCursor: z.uuid().nullable() })`.
  - `CODIGOS_ENVIVO` suma `VINCULO_A_SI_MISMA`, `VINCULO_EN_CADENA`, `VINCULO_NO_ENCONTRADO`, `CLASE_DE_ORIGEN_NO_ENCONTRADA` y `CLASE_DE_ORIGEN_ARCHIVADA`, con sus tipos, exportados por nombre en `shared/src/index.ts`.
  - Ninguna respuesta lleva `estadoPago`, `accesoRestringido`, correos ni datos de las grabaciones.
- **Ruta 20 (vincular o cambiar de origen),** en `adapters/db/vinculos.ts`, `vincularClase({ claseId, origenId })`, en una transacción:
  1. Si `claseId === origenId`: `409 VINCULO_A_SI_MISMA` (VC-01), sin tomar nada. El `CHECK` de la tabla queda de respaldo.
  2. Toma las dos clases con `bloquearClase` en orden de `id` (§E-01e.3). Si la del origen ya no existe, su `403 SIN_ACCESO_A_LA_CLASE` se traduce aquí, y solo aquí, a `404 CLASE_DE_ORIGEN_NO_ENCONTRADA`. Si la que recibe ya no existe, `403 SIN_ACCESO_A_LA_CLASE`, como toda ruta con `:claseId`.
  3. Con las dos tomadas, lee: si la que recibe está archivada (`409 CLASE_ARCHIVADA`; el sexto paso ya lo filtró, esto cubre que se archive en medio), si el origen está archivado, si el origen recibe de otra clase (`claseVinculada` por llave primaria) y si la que recibe es origen de alguna (`claseVinculada.findFirst` por `origen_id`).
  4. `core/envivo/vinculos.ts` decide (`decidirVinculo`, abajo).
  5. `upsert` del vínculo: una clase tiene un solo origen; un `PUT` con otro origen lo cambia y renueva `creado_en`. Un `PUT` con el mismo origen es idempotente.
  6. `copiarReferenciasDeOrigen` (§E-01e.2), en la misma transacción.
  7. Responde el vínculo con los nombres.
  - Las reglas de cadena se leen con las dos clases tomadas, y nadie puede cambiarlas en medio: todo escritor de un vínculo toma la clase que recibe.
- **`core/envivo/vinculos.ts`:** `decidirVinculo({ claseId, origenId, origen: { archivada: boolean } | null, origenRecibeDeOtra: boolean, claseEsOrigen: boolean }): AppError | null`, en este orden:
  1. la misma clase: `VINCULO_A_SI_MISMA`;
  2. origen inexistente: `404 CLASE_DE_ORIGEN_NO_ENCONTRADA`;
  3. origen archivado: `409 CLASE_DE_ORIGEN_ARCHIVADA` (DH-12: las dos activas);
  4. el origen recibe de otra: `409 VINCULO_EN_CADENA` «Esa clase ya recibe de otra clase: no puede ser clase de origen.»;
  5. la que recibe es origen de otra: `409 VINCULO_EN_CADENA` «Esta clase ya es clase de origen de otra: no puede recibir.».
  - Más `decidirQuitarVinculo(existia: boolean)`: `404 VINCULO_NO_ENCONTRADO` (VC-02). Los textos de §D-3 ya están aprobados; VC-01 y VC-02 son nuevos (§E-01e.8).
- **Ruta 21 (quitar):** `quitarVinculo(claseId)` en una transacción: `bloquearClase(claseId)` y `claseVinculada.deleteMany({ where: { claseId } })`. Con `count === 0`, `404 VINCULO_NO_ENCONTRADO`. No toma el origen (§E-01e.3). **Conserva lo recibido** (DH-12 (a)): no borra ninguna referencia.
- **Ruta 19 (listar):** `listarVinculos({ cursor, limite })` en la instantánea única (`instantaneaUnica: true`, una lectura más para `lecturas-fx-r1`, C-43):
  - de 1 a 100 (20 por omisión), en orden de `clase_id` (la llave primaria), y la página siguiente con `clase_id > cursor`;
  - como la llave no cambia ni se repite, no hace falta posición y un cursor de un vínculo ya quitado no da error;
  - los nombres y `archivada` de las dos clases, en la misma lectura (por relación, sin consulta por fila).
  - **Para la enmienda de 01i:** el orden por id no es alfabético. Con pocos vínculos, la tabla de 01i puede pedir `limite=100`; si el uso lo pide, un orden por nombre con su índice sería una migración, con PARADA.
- **La clase archivada:**
  - la que recibe, archivada: `PUT` cerrado (`409 CLASE_ARCHIVADA`) y `DELETE` abierto;
  - el origen, archivado: no se vincula (`CLASE_DE_ORIGEN_ARCHIVADA`);
  - archivar cualquiera de las dos después **no** quita el vínculo ni lo recibido (DH-07 (a)). Un origen archivado no abre aulas, así que no graba nada nuevo.
  - Restaurarlo no cambia nada.

### §E-01e.2. Qué copia `copiarReferenciasDeOrigen`, quitar el vínculo y lo que el origen grabe después
- **`copiarReferenciasDeOrigen(tx, { claseId, origenId }): Promise<number>`** en `adapters/db/grabaciones.ts` (ya en E6 de `bloqueo-usuario`, por su SQL etiquetado). Con DH-39 (a), **un** `INSERT … SELECT`:
  ```sql
  INSERT INTO grabaciones_de_clase (clase_id, grabacion_id, grabada_en)
  SELECT $claseId::uuid, gc.grabacion_id, gc.grabada_en
  FROM grabaciones_de_clase gc
  JOIN grabaciones g ON g.id = gc.grabacion_id
  WHERE gc.clase_id = $origenId::uuid AND g.estado <> 'borrada'
  ON CONFLICT DO NOTHING
  ```
  - Copia toda grabación que el origen muestra en ese momento que no sea lápida: `pendiente` (la provisional), `lista` y `fallida`. Corrige a §E2.3, que decía «solo `lista`»: desde §E6.8 (c) y §E-01d, la provisional se muestra.
  - Devuelve cuántas creó (no sale en la respuesta).
  - Con DH-39 (b), la condición suma `JOIN sesiones_en_vivo s ON s.id = g.sesion_id AND s.clase_id = $origenId::uuid`.
- **DH-39 (la confirmación pendiente desde el 2026-11-18; §E4.7 y la fila de `ESTADO.md` §3).** Ejemplo en llano: «Historia A» recibió grabaciones de «Historia B» mientras estuvo vinculada a ella; después se quitó ese vínculo. Hoy vinculas «Historia C» a «Historia A».
  - Con (a), C recibe todo lo que A muestra hoy: lo grabado en A y lo que A recibió de B. Lo que B grabe después ya no llega a nadie por ese camino.
  - Con (b), C recibe solo lo grabado en las clases en vivo de A.
  - En los dos casos, lo que A grabe después de vincular le llega a C por el registro de 01d.
- **Quitar el vínculo:** DH-12 (a) ya lo fija, y no es decisión nueva: la vinculada **conserva** todo lo recibido. Lo que el origen grabe después ya no le llega: el registro reparte por los vínculos que existen al registrar.
- **Lo que el origen grabe después de vincular:** ya lo reparte el registro de 01d. `registrarGrabaciones` crea las referencias de la clase de la sesión y de todas sus vinculadas, activas y archivadas. 01e solo le suma el reintento de §E-01e.3.
- **Lo que ve la vinculada** (y lo que ve la de origen) sale de sus referencias en la ruta 13, sin mirar de dónde vinieron. El bloque «Grabaciones» de 01g2 las muestra **sin cambiar el frontend**.

### §E-01e.3. Un solo orden de bloqueo, la carrera anotada por el manager y la sesión que desaparece
**El principio (T-10 de 01c; §E4.7):** toda transacción que escribe algo que cuelga de una clase toma **primero las filas de las clases**, en orden de `id` y antes de tocar nada más. **(Corregido por M-01 de la revisión de esta enmienda)** Después, si va a cambiar grabaciones que ya existen, toma **las filas de esas grabaciones**, también en orden de `id` y en una sola sentencia. Solo al final toca lo que cuelga de ellas: vínculos y referencias. Quién toma qué:

| Operación | 1.º: filas de clase, en orden de `id` | 2.º: filas de grabaciones, en orden de `id` | Después |
|---|---|---|---|
| Vincular (ruta 20) | la que recibe y el origen, con `bloquearClase` (`FOR NO KEY UPDATE`) | ninguna: no cambia grabaciones; la copia solo toma `FOR KEY SHARE` por sus llaves foráneas | `upsert` del vínculo y `copiarReferenciasDeOrigen` |
| Quitar (ruta 21) | la que recibe, con `bloquearClase` | ninguna | `deleteMany` del vínculo |
| Registrar (sondeo, §E-01d.1) | las de las sesiones del grupo y sus vinculadas, `FOR SHARE` (`tomarClasesParaRegistrar`, una sentencia) | ninguna (abajo) | relectura, grabaciones nuevas y sus referencias |
| Borrado definitivo | la clase, `FOR UPDATE` (`bloquearClaseParaBorrar`) | **las de la clase, `FOR NO KEY UPDATE`** (`tomarGrabacionesDeClase`, nueva; §E-01e.4) | clasificar, lápidas, trabajos y la cascada |
| Borrar una grabación (ruta 17, de 01d; no cambia) | ninguna | esa grabación, con el `updateMany` de la lápida (`FOR NO KEY UPDATE` implícito) | `deleteMany` de sus referencias |
| Archivar y restaurar, duplicar, unirse con código y toda escritura de contenido (de ADMIN-01 y CLASES; no cambian) | una sola clase: archivar y restaurar, un `UPDATE` de su fila; duplicar y unirse, `FOR SHARE` de la original; el contenido, `bloquearClase` | ninguna | lo suyo; ninguna toma una segunda clase, un vínculo ni una grabación |

- Los modos de clase chocan entre sí sobre la misma fila, así que dos operaciones sobre la misma clase se ponen en serie. Como cada una toma sus clases en orden de `id`, no hay ciclo entre clases.
- **Nadie toma una clase después de una grabación,** y quien toma varias grabaciones las toma en orden de `id`. Así no hay ciclo entre clases y grabaciones. La ruta 17 no toma clases: es la única que empieza por una grabación, y no pide nada más que sus referencias.
- **Por qué el registro no toma grabaciones:** solo crea grabaciones nuevas, sus filas, que nadie más ve hasta que confirma, y las referencias de esas mismas. Una grabación ya registrada se salta (`skipDuplicates`: `ON CONFLICT DO NOTHING` no toma la fila existente) y nunca la cambia. Lo mismo pasa con la copia del vínculo: solo inserta referencias, y su `FOR KEY SHARE` sobre las grabaciones no choca con el `FOR NO KEY UPDATE` del borrado ni con el de la ruta 17.
- Quitar no toma el origen: el vínculo de una clase solo lo escriben quienes tienen tomada esa clase, y el registro que reparte desde el origen ya tiene tomada a la vinculada que conocía.
- **Vincular no toma el origen anterior** al cambiar de origen, por la misma razón: el registro que reparte desde el origen anterior tiene tomada a la vinculada, y quien cambia el vínculo la espera.

**La carrera de §E-01d.8 (la fila de `ESTADO.md` §3, «para la enmienda de 01e"):** el registro lee las vinculadas del origen O **antes** de tomar sus clases. Si un vínculo nuevo V→O se confirma entre esa primera lectura y el `FOR SHARE`, la segunda lectura ve a V, pero V no está tomada y hoy queda fuera. Tampoco la cubre la copia del vínculo: la grabación todavía no estaba confirmada cuando se copió. **Remedio: el registro reintenta.**
- Después de `tomarClasesParaRegistrar`, si la segunda lectura trae una vinculada que **no** está entre las tomadas, revierte la transacción (nada escrito) y vuelve a empezar. En el intento nuevo, la primera lectura ya ve el vínculo confirmado y toma a V con las demás, en orden de `id`.
- A lo más **3 intentos** (`INTENTOS_DEL_REGISTRO = 3`). Si el tercero todavía encuentra una vinculada nueva, lanza **un `AppError`** (`CLAUDE.md`: `adapters/` lanza errores tipados) **(N-02 de la revisión)**:
  - código `REGISTRO_SIN_CONVERGER`, estado 500, mensaje interno «El registro de grabaciones no pudo tomar sus clases en tres intentos.», sin ids ni datos de la cuenta;
  - el estado HTTP no aplica: el registro corre en el worker y nunca se responde por la API. Solo queda en el log del worker y en el reintento;
  - `workers/envivo.ts` solo atrapa `ENVIVO_NO_DISPONIBLE`, así que este error se propaga y pg-boss reintenta el sondeo (no es una falla del proveedor; nada se traga);
  - la marca del reintento se lanza antes de escribir, y la transacción se revierte. El texto no es de interfaz: no se aprueba.
- El reintento se hace con una marca privada dentro de `registrarGrabaciones`, que el ciclo atrapa; ningún otro error se atrapa.
- La decisión es pura, en `core/envivo/grabaciones.ts`: `vinculadasSinTomar(vinculadas, tomadas): string[]`.
- **Por qué reintentar y no tomar a V después:** con O ya tomada, pedir V rompe el orden de `id`. Un `PUT` del mismo vínculo que tenga a V y espere a O formaría un ciclo (`40P01`). Revertir y volver a empezar no forma ninguno.
- **Los dos órdenes de llegada, con un solo resultado** (la grabación G de una sesión de O; un `PUT` V→O a la vez):
  - (a) el registro toma O primero: el `PUT` espera a O; al soltarla, la copia del vínculo ya ve a G confirmada y V la recibe.
  - (b) el `PUT` toma O primero: el registro espera a O; al soltarla, su segunda lectura ve a V sin tomar, reintenta y V recibe a G.
  - En los dos, V muestra a G una vez (`ON CONFLICT DO NOTHING`), sin `40P01`, `23503` ni 500. Lo fija VIVO-1E07.

**La sesión que desaparece (el borrado definitivo de su clase llegó primero; M-04 de 01d, rehecho para que no queden grabaciones «sin sesión» de más):** hoy el registro deja esa grabación `pendiente`, sin sesión ni referencias, visible solo para el administrador con `origen: "sin-sesion"`. Con DH-10 eso ya no es un solo resultado: si el registro llega primero, el borrado la vuelve lápida. **Regla (corregida por T-47 de la ronda 1 de 01e), en `core/envivo/grabaciones.ts`:** con las clases tomadas, **la relectura es la verdad**. A quién va una grabación lo decide solo la relectura: su sesión, la clase de esa sesión y los vínculos que existen en ese momento. Nunca la primera lectura.
- **Si su sesión ya no está en la relectura**, la grabación **nace como lápida**: `borrada`, sin sesión y sin referencias, aunque la primera lectura le diera una clase con vinculadas. Lo decide `destinoDeUnaSesionPerdida`, que ya no recibe datos de la primera lectura y siempre da la lápida (o se quita, y la regla queda en el reparto; lo elige el programador).
- **Por qué no se reparte por la primera lectura:** borrado el origen, sus vínculos también desaparecieron en cascada. Así, ya no se distingue «el vínculo se quitó (o cambió de origen) antes del borrado» de «el vínculo cayó con el origen». Que la vinculada siga tomada no quiere decir que siga vinculada.
  - Repartir por la primera lectura le daba la grabación a una clase que ya no estaba vinculada (T-47: ATQ-1E-20 con el vínculo quitado y ATQ-1E-22 con el cambio a otro origen, los dos con el borrado del origen en medio).
  - Eso contradice DH-12 (a): «quitar el vínculo conserva lo recibido; lo nuevo ya no le llega».
  - Guardar el vínculo vigente al borrar pediría una migración (una tabla de vínculos borrados, o cambiar la cascada). No se propone: el caso es raro (abajo).
- **Los tres órdenes de llegada**, con una grabación G de una sesión del origen O y una vinculada V:
  1. **El registro primero** (toma O antes que el borrado): G recibe referencias en O y en V, según la relectura. Después el borrado de O la **conserva**, porque V la muestra: V se queda con G, sin sesión. Si en vez del borrado llega un `DELETE` del vínculo, V también la conserva (lo recibido se queda).
  2. **El borrado de O primero** (confirma antes de que el registro tome las clases): en la relectura la sesión ya no existe, y G nace como lápida. **V no la recibe.**
  3. **Quitar o cambiar el vínculo, y el borrado de O, en medio** (T-47): igual que 2, G es lápida y V no la recibe. Es lo que piden ATQ-1E-20 y ATQ-1E-22, tal como están escritas. Sin el borrado (el control ATQ-1E-21), la relectura ya no ve el vínculo y G queda solo en O.
- **Lo que cambia frente a la regla anterior:** en el orden 2, una vinculada que estaba vinculada hasta el final ya no recibe la última grabación de su origen. Pasa si el origen se borra definitivamente en el rato entre que termina su última clase en vivo y el registro de esa grabación (unos 15 minutos: unos 4 del proveedor y hasta 10 del sondeo).
  - Ya no hay «un solo resultado en los dos órdenes» con vinculadas: con el registro primero, V la conserva, y con el borrado primero, no.
  - Es raro: un origen se archiva antes de borrarse (`decidirBorrado`), una archivada no abre aulas, y el borrado es la última acción de su ciclo.
  - La grabación no se pierde: sigue en el proveedor (DH-28 (a)).
  - **Es un cambio de conducta: lo decides tú, DH-42** (§E-01e.9). El plan está escrito con la recomendada (a).
- Sin vinculadas no cambia nada: en los dos órdenes queda una lápida (VIVO-1D09, lista cerrada, número 20).
- **Ninguna grabación queda sin sesión ni clase:** la que llega sin sesión nace lápida, y la que conserva el borrado la muestra otra clase.
- Lo fijan VIVO-1E08 (rehecho, §E-01e.8), VIVO-1D09 y las `*.ataque` ATQ-1E-20 a 22 del tester. Las tres pasan con la regla tal como están escritas: no hace falta un C-n.
- Las «sin sesión» que dejó el tramo entre 01d y 01e (solo en `campus_dev`) siguen ahí. El administrador las borra con la ruta 17, desde la pantalla de 01i.
- **Los hermanos del mismo hueco** (toda regla de §E-01e que decide después de tomar los bloqueos), uno por uno:
  - **El reparto del registro normal:** usa la relectura. Lee de nuevo las sesiones y las vinculadas de las clases tomadas. Sin el problema.
  - **El reintento por un vínculo nuevo:** compara las vinculadas de la relectura con las tomadas. Sin el problema.
  - **Qué grabaciones se registran** (`grabacionesParaRegistrar`, «la reunión es nuestra»): usa la primera lectura, y está bien. Solo decide que la reunión fue nuestra, que no cambia. A quién va la decide la relectura, y si la sesión desapareció, nace lápida.
  - **El conjunto que toma `tomarClasesParaRegistrar`:** sale de la primera lectura por necesidad (hay que saber qué tomar). Si crece, el reintento lo corrige. Nunca decide un destino.
  - **La copia al vincular** (`copiarReferenciasDeOrigen`) y **las reglas de cadena:** se leen después de tomar las dos clases (`bloquearClase`), en sentencias posteriores. No hay primera lectura. Sin el problema.
  - **Quitar:** borra después de tomar la clase. Sin el problema.
  - **La clasificación del borrado** (`clasificarGrabacionesDeClase`): corre después de tomar la clase y sus grabaciones, en sentencias posteriores. Las referencias de la clase no cambian mientras está tomada. Las «compartidas» se leen frescas. Sin el problema.
  - **El conteo:** es una lectura sin bloqueos en la instantánea única, solo para el aviso (§E-01e.4). No decide nada del borrado.
  - **Ninguna otra regla usa la primera lectura después de los bloqueos.**

**Lo demás que pasa por las mismas filas:**
- **Vincular contra el borrado definitivo** del origen o de la que recibe: el que llega segundo espera la clase.
  - Si el borrado llega primero, el `PUT` responde `404 CLASE_DE_ORIGEN_NO_ENCONTRADA` (si se borró el origen) o `403 SIN_ACCESO_A_LA_CLASE` (si se borró la que recibe).
  - Si el `PUT` llega primero, el borrado encuentra lo copiado y conserva lo que la otra clase muestra.
  - La cascada del borrado que quita el vínculo espera la fila del vínculo que un `PUT` cambia. Al soltarla, la cascada vuelve a evaluar esa fila y no borra un vínculo que ya apunta a otro origen.
- **La lápida de la ruta 17 contra una copia del vínculo a la vez:** puede quedar una referencia nueva que apunta a la lápida.
  - Pasa porque la copia leyó la grabación antes de que la lápida confirmara, y la ruta 17 no ve esa referencia, que todavía no estaba confirmada.
  - No se ve en ninguna lista (todas excluyen `borrada`; VIVO-1D15 de 01d) ni se cuenta. Riesgo aceptado R-29, sin bloqueo nuevo.
- **(M-01) Dos borrados definitivos a la vez, de X y de Y, que muestran la misma grabación G:** cada uno toma su clase y después las grabaciones de su clase, en orden de `id`. El que llega segundo espera la fila de G y no clasifica nada todavía.
  - El primero clasifica G con la referencia de la otra clase todavía puesta: «se conserva». Su cascada quita su referencia y confirma.
  - El segundo recibe G; si ya era lápida, la sentencia la vuelve a evaluar y la deja fuera. Clasifica con una sentencia posterior, así que ya no ve la referencia del primero: G no la muestra nadie más, y queda como lápida. Si era `lista`, su clave va a `BORRAR_OBJETOS`.
  - **Un solo resultado en los dos órdenes:** G lápida, sin referencias, sin `40P01`. Con varias grabaciones compartidas, las dos sentencias las toman en el mismo orden: no hay ciclo. Lo fija VIVO-1E15 (a).
- **(M-01) La ruta 17 contra el borrado definitivo de la clase de la sesión de G**, con G compartida con una vinculada:
  - si la ruta 17 llega primero, el borrado espera la fila de G antes de clasificar y de su cascada. Al recibirla, G ya es lápida, sin referencias: la deja fuera y borra lo demás;
  - si el borrado llega primero, la ruta 17 espera la fila de G. Al recibirla, G sigue (la vinculada la muestra, sin sesión), y la ruta 17 la vuelve lápida y quita la referencia de la vinculada.
  - Si el borrado la hubiera vuelto lápida, la ruta 17 responde `404 GRABACION_NO_ENCONTRADA`.
  - En los dos órdenes queda una sola lápida, sin `40P01` ni 500: con la grabación tomada antes que las referencias, la ruta 17 y la cascada ya no se cruzan. Lo fija VIVO-1E15 (b).
- **Par por par, con el bloqueo nuevo:**
  - registro y borrado: la clase, en serie;
  - registro y ruta 17: la ruta 17 no toca grabaciones sin confirmar, y el registro no cambia ninguna existente;
  - vincular y borrado: la clase, en serie (arriba);
  - vincular y ruta 17: R-29;
  - quitar y borrado: la clase que recibe, en serie;
  - quitar y ruta 17: no comparten filas;
  - borrado y borrado: si comparten una clase, la clase, en serie; si no, las grabaciones, en orden de `id`;
  - borrado y ruta 17: la grabación (arriba);
  - con archivar, restaurar, duplicar, unirse y el contenido: una sola clase cada uno, en serie con quien tome esa clase; ninguno toma una grabación.

  **Ningún par forma ciclo.**

### §E-01e.4. El borrado definitivo de una clase con grabaciones (DH-10 (a), aprobada; DH-28 (a), aprobada)
**Qué es «una grabación de la clase» C:** las que C muestra (sus referencias) **y** las de las sesiones de C (también una sin referencia). En las dos, sin contar lápidas. **Se conserva** la que otra clase también muestra; **se borra** (lápida) la que ninguna otra clase muestra.
- **Se calcula igual en el conteo y en el borrado**, con `clasificarGrabacionesDeClase(tx, claseId)` en `adapters/db/grabaciones.ts`. Hace cuatro lecturas por índice, sin consulta por fila:
  1. los `grabacion_id` de las referencias de C (llave primaria de `grabaciones_de_clase`);
  2. los `id` de las grabaciones de las sesiones de C (`sesiones_en_vivo` por `clase_id` y `grabaciones` por `sesion_id`);
  3. de la unión, las que tienen alguna referencia de **otra** clase (índice `grabacion_id`, `distinct`);
  4. de las que no, su `estado` y su `clave_objeto` (llave primaria), sin las lápidas.
  - La clasificación es pura: `grabacionesDelBorrado({ deLaClase, compartidas, estados })`, en `core/envivo/grabaciones.ts`, con su prueba.
  - Las listas no se paginan: son las grabaciones de una sola clase (unos cientos en un ciclo), como las claves de archivos que el borrado ya lee completas (R-12 de ADMIN-01).
- **Conteo (`contarParaBorrar`):** suma `grabacionesQueSeBorran` y `grabacionesQueSeConservan`, en la misma instantánea única (sigue siendo **una** lectura con la opción en `borrado-de-clase.ts`). `shared/src/clases.ts`: `conteoDeBorradoRespuestaSchema` gana los dos enteros ≥ 0. La frase del aviso no cambia hasta 01i.
- **Borrado (`borrarClaseDefinitivamente`),** después de `decidirBorrado` y de leer las claves de los archivos:
  0. **(M-01) Toma las grabaciones de la clase** antes de clasificar y antes de la cascada, con `tomarGrabacionesDeClase(tx, claseId)`, nueva en `adapters/db/grabaciones.ts`, que ya está en E6. Es **una** sentencia que llega a `grabaciones` por su llave primaria **(corregida por M-03 de la verificación: el `OR` de dos `IN (subconsulta)` de la versión anterior no se vuelve semiunión y recorría toda `grabaciones`)**:
     ```sql
     SELECT g.id::text AS id
     FROM grabaciones g
     WHERE g.id IN (
             SELECT gc.grabacion_id
             FROM grabaciones_de_clase gc
             WHERE gc.clase_id = $claseId::uuid
             UNION
             SELECT g2.id
             FROM sesiones_en_vivo s
             JOIN grabaciones g2 ON g2.sesion_id = s.id
             WHERE s.clase_id = $claseId::uuid
           )
       AND g.estado <> 'borrada'
     ORDER BY g.id
     FOR NO KEY UPDATE OF g
     ```
     - **Un solo `IN`** con la unión de los ids, en el nivel superior del `WHERE`: PostgreSQL lo vuelve semiunión y llega a cada fila de `g` por `grabaciones_pkey`.
     - **`OF g`** deja escrito que solo se toman las filas de `g`, no las de `g2`, `gc` ni `s`.
     - El conjunto, el orden (`ORDER BY g.id`) y el modo son los de antes.
     - **Índices de cada rama**, todos de la migración de 01b (sin índice nuevo, sin PARADA):
       - la primera, `grabaciones_de_clase_pkey` (`clase_id`, `grabacion_id`), por su prefijo `clase_id`; también sirve `grabaciones_de_clase_clase_id_grabada_en_idx`;
       - la segunda, `sesiones_en_vivo_clase_id_inicio_id_idx` (o `…_clase_id_termina_en_idx`) para las sesiones de la clase, y `grabaciones_sesion_id_idx` para sus grabaciones;
       - la de afuera, `grabaciones_pkey`.
     - **La prueba del índice** va en VIVO-1E15 (c), con la forma de PR-B05 (`alumnos.integracion.test.ts:641`). Ver §E-01e.8.
     - No es un `updateMany`, porque ese no fija el orden de las filas.
     - `FOR NO KEY UPDATE` no choca con los `FOR KEY SHARE` de las llaves foráneas de la copia del vínculo ni del registro.
     - La clasificación (`clasificarGrabacionesDeClase`, abajo) corre **después**, en sentencias aparte: en `READ COMMITTED` ve lo que confirmó un borrado que llegó antes.
     - El conteo no la toma: es una lectura en la instantánea única, sin bloqueos, y puede variar si otro borrado corre a la vez. El borrado decide con lo que tomó.
  1. **Lápida** de las que se borran: `grabacion.updateMany({ where: { id: { in }, estado: { not: "borrada" } }, data: { estado: "borrada", tamano: null } })`.
     - Conserva `record_id`, `titulo` y `grabada_en` (§E1.5).
     - Sus referencias, que solo son de C, caen con la cascada de la clase; no hay un `deleteMany` nuevo.
     - **Las que se conservan** pierden la referencia de C y su `sesion_id` (pasa a nulo con la cascada). Siguen en las clases que las muestran.
  2. **Nada se borra del proveedor** (DH-28 (a) y la decisión del 2026-11-30): el puerto no tiene un borrado y no se llama.
     - De las lápidas que estaban `lista` (con copia nuestra; ninguna hasta el adaptador del MP4), su `clave_objeto` se suma a las claves que ya van a `BORRAR_OBJETOS`, con el mismo callback y el mismo retraso.
     - Una `pendiente` o `fallida` no tiene objeto nuestro.
  3. **Las clases en vivo de C:** los `trabajo_id` de sus sesiones se cancelan con un callback nuevo, `cancelarClasesEnVivo(sql, trabajoIds)`. `handlers/clases/gestion.ts` lo arma con `cancelarVarios(COLA_CLASE_POR_COMENZAR, trabajoIds, { sql })`: la cola llega como parámetro, y `adapters/db` no importa la cola. Hoy esos trabajos quedan vivos con su sesión borrada (su consumidor llega con NOTIFICACIONES).
  4. La cascada de la clase, como hoy.
  - Todo en la transacción de siempre (`FOR UPDATE` de la clase primero, después las grabaciones; §E-01e.3), con su `timeout` de 30 s.
- **Las vinculadas que la muestran:**
  - si C es origen, sus vinculadas conservan todo lo que recibieron. Su vínculo con C cae en cascada, y lo que C habría grabado ya no existe. **(T-47, DH-42 (a))** Una grabación de C que el registro todavía no había repartido al borrarla ya no les llega: nace como lápida (§E-01e.3);
  - si C es una vinculada, el origen no pierde nada (VIVO-1E10).
- **Ninguna «sin sesión» huérfana de más:** después del borrado, toda grabación de C es lápida o la muestra otra clase. Con la regla de §E-01e.3, lo mismo vale si el registro llega después, y con el paso 0, si otro borrado corre a la vez (M-01).
- **`lecturas-fx-r2`:** el borrado no suma un `delete` nuevo (la lápida es un `updateMany`). Quitar un vínculo sí suma `claseVinculada` (C-44).

### §E-01e.5. Qué ve la persona al cerrar 01e y la comprobación humana
- **Sin pantalla nueva:** 01e es servidor y `shared/`. Ningún archivo de producción del frontend cambia (solo los dobles del conteo en sus pruebas).
- **Lo que cambia para la persona:**
  - si existe un vínculo (hecho por la API), «Grabaciones» en Recursos de la clase que recibe muestra las grabaciones del origen, **sin tocar el frontend**, porque el bloque de 01g2 lista las referencias de la clase;
  - borrar definitivamente una clase ya trata sus grabaciones según DH-10; el aviso sigue con sus cinco cifras hasta 01i.
- **Comprobación humana: ninguna en 01e.** Vincular sin pantalla exigiría llamar a la API a mano con un token de administrador, y eso no se le pide al humano. La primera es la de 01i: vincular desde «En vivo» › «Clases vinculadas», ver las grabaciones del origen en la vinculada, quitar el vínculo y ver que se conservan, y el aviso de borrar con las dos cifras.
- La comprobación humana pendiente de 01g2 no depende de 01e. Si encuentra un problema del `iframe` (fila de `ESTADO.md` §3, N-01 de 01g2), su ajuste va aparte y no entra en 01e.

### §E-01e.6. "Se toca", "No se toca", listas cerradas, C-n y vigiladas
**"Se toca": 30 archivos. No se parte** (con los recursos compartidos serían unos 38: van a 01e2, §E-01e). Salen de estas búsquedas:
- `rg -n "borrarClaseDefinitivamente|contarParaBorrar|conteoDeBorradoRespuestaSchema|sinCola|cancelarRecordatorios|archivos: \d|claseVinculada|clasesVinculadas|sin-sesion|POLITICAS|instantaneaUnica: true|\.deleteMany\(" backend/src backend/test frontend/src shared/src --glob '!**/.env' --glob '!**/.env.*'`;
- el árbol de rutas de `sesiones-y-cadena.ataque`;
- la lectura del código de §E-01e (las fuentes).

Son 14 en `shared/src` y `backend/src` (3 y 11; dos de ellos son las pruebas de `core/`), 4 pruebas y ayudas en `backend/test`, 5 listas cerradas y 7 C-n del tester.
1. `shared/src/envivo.ts` (los esquemas y los códigos de §E-01e.1)
2. `shared/src/clases.ts` (`conteoDeBorradoRespuestaSchema` gana `grabacionesQueSeBorran` y `grabacionesQueSeConservan`)
3. `shared/src/index.ts` (exporta por nombre lo nuevo)
4. `backend/src/core/envivo/vinculos.ts` (nuevo: `decidirVinculo` y `decidirQuitarVinculo`)
5. `backend/src/core/envivo/vinculos.test.ts` (nuevo)
6. `backend/src/core/envivo/grabaciones.ts` (`grabacionesDelBorrado`, `destinoDeUnaSesionPerdida`, `vinculadasSinTomar`)
7. `backend/src/core/envivo/grabaciones.test.ts`
8. `backend/src/adapters/db/vinculos.ts` (nuevo: `vincularClase`, `quitarVinculo` y `listarVinculos`; sin SQL etiquetado, regla de E6: solo Prisma y `bloquearClase`)
9. `backend/src/adapters/db/grabaciones.ts` (`copiarReferenciasDeOrigen`, `tomarGrabacionesDeClase` (M-01), `clasificarGrabacionesDeClase`, el reintento con su `AppError` (N-02) y la sesión que desaparece en `registrarGrabaciones`)
10. `backend/src/adapters/db/borrado-de-clase.ts` (el conteo y el borrado de §E-01e.4; `BorradoDeClase` gana `cancelarClasesEnVivo`)
11. `backend/src/adapters/db/index.ts`
12. `backend/src/handlers/envivo/vinculos.ts` (nuevo: rutas 19 a 21; ningún `encolar`)
13. `backend/src/handlers/clases/gestion.ts` (pasa `cancelarClasesEnVivo` con `COLA_CLASE_POR_COMENZAR`)
14. `backend/src/app.ts` (registra el plugin; no cambia el orden de `forosHandler` tras `calificacionesHandler`, FORO-1A51)
15. `backend/test/ayudas-envivo.ts` (`crearVinculoDePrueba`; el `sinCola` del borrado con `cancelarClasesEnVivo`, si se comparte)
16. `backend/test/envivo-vinculos.integracion.test.ts` (nuevo)
17. `backend/test/envivo-vinculos-autorizacion.integracion.test.ts` (nuevo)
18. `backend/test/envivo-borrado-de-clase.integracion.test.ts` (nuevo; incluye las carreras de VIVO-1E07, 1E08, 1E11, 1E12 y 1E15)
19. `backend/test/borrado-de-clase.integracion.test.ts` (**lista cerrada**: el `toEqual` del conteo, líneas 213-219. Debajo de `      archivos: 1,` (una vez en el archivo) se agregan `      grabacionesQueSeBorran: 0,` y `      grabacionesQueSeConservan: 0,`. Ninguna otra aserción cambia)
20. `backend/test/envivo-grabaciones.integracion.test.ts` (**lista cerrada**, VIVO-1D09; M-04 de 01d rehecho en §E-01e.3):
    - (i) `sinCola` (líneas 698-701) suma `cancelarClasesEnVivo: () => Promise.resolve(),`.
    - (ii) `comprobarSinSesion` (líneas 728-736) pasa a `comprobarLapida`: la grabación con `estado: "borrada"`, `sesionId: null` y `clases: []`, sin referencias, y **ausente** de la lista del administrador. Sus dos llamadas (líneas 759 y 803) la usan.
    - (iii) Los títulos de (a) y (b) cambian «la grabación queda sin sesión ni referencias» por «la grabación nace como lápida, sin sesión ni referencias (ENVIVO-01e, DH-10)», y «la grabación queda con sesion_id nulo» por «la grabación queda como lápida con sesion_id nulo (ENVIVO-01e, DH-10)».
    - Lo demás de los dos casos (los órdenes, `registradas: 1`, el sondeo siguiente que no la duplica ni pregunta por su reunión, ninguna llamada al proveedor) **no cambia**.
21. `backend/test/clases-archivadas-matriz.integracion.test.ts` (**lista cerrada**, `POLITICAS`): debajo de `  "POST /api/admin/clases/:claseId/duplicar": "gestion",` (línea 65, una vez) se agregan:
    - el comentario «  // ENVIVO-01e (§E-01e.1; lista cerrada): vincular cierra en una archivada; quitar el vínculo queda abierto al admin.»;
    - `  "PUT /api/admin/clases/:claseId/vinculo": "cerrada",`;
    - `  "DELETE /api/admin/clases/:claseId/vinculo": "gestion",`.
    - Los `HEAD` no aplican (no son `GET`). La ruta 19 no lleva `:claseId`.
22. `frontend/src/features/clases/clases-admin-01c.test.tsx` (**lista cerrada**, N-12 de la Enmienda 1: los dobles del conteo, que el frontend valida con el esquema). En la línea 82, en la asignación de las líneas 212-217, en los dos objetos de `it.each` de las líneas 504 y 508, y en la respuesta de las líneas 1403-1408, cada objeto suma `grabacionesQueSeBorran: 0, grabacionesQueSeConservan: 0` después de `archivos`. **Ninguna frase esperada cambia:** la del aviso no nombra las grabaciones hasta 01i.
23. `frontend/src/features/clases/clases-admin-01c-rutas.test.tsx` (**lista cerrada**): la respuesta de las líneas 113-118 suma los mismos dos campos después de `archivos: 2,`.
24. `backend/test/sesiones-y-cadena.ataque.test.ts` (**C-42**)
25. `backend/test/lecturas-fx-r1.ataque.test.ts` (**C-43**)
26. `backend/test/lecturas-fx-r2.ataque.test.ts` (**C-44**)
27. `backend/test/borrado-duplicado-r1.ataque.test.ts` (**C-45**)
28. `frontend/src/features/clases/clases-admin-01c-r1.ataque.test.tsx` (**C-46**)
29. `frontend/src/features/clases/clases-admin-01c-r2.ataque.test.tsx` (**C-47**)
30. `frontend/src/features/clases/clases-admin-01c-r3.ataque.test.tsx` (**C-48**)

**"No se toca"** (base `e615c70`):
- `backend/prisma/` (sin migración), `middleware/`, `config/`, `infra/`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md` y los documentos de `docs/` fuera de la carpeta del encargo;
- `adapters/db/bloqueo-clase.ts`, `sesiones-en-vivo.ts`, `salas.ts`, `proximas.ts` y `publicaciones.ts` (este, con 01e2);
- `handlers/envivo/grabaciones.ts`, `sesiones.ts` y `salas.ts`; `handlers/clases/muro.ts`; `workers/` (el sondeo llama a `registrarGrabaciones` sin cambiar su firma);
- todo `frontend/src` salvo los cinco archivos de prueba de arriba (ningún archivo de producción del frontend);
- toda otra prueba normal y toda otra `*.ataque`.

**Una prueba normal no inventariada que quede en rojo después de implementar: PARADA** del programador, con el archivo, el caso y por qué falla.

**C-n (los aplica el tester; anclas literales que aparecen una sola vez):**
- **C-42, ronda 0** (texto fijo): `sesiones-y-cadena.ataque.test.ts`.
  - El título del caso de la línea 611 cambia «…, ENVIVO-01b, ENVIVO-01c y ENVIVO-01d: ninguna crea admins…» por «…, ENVIVO-01b, ENVIVO-01c, ENVIVO-01d y ENVIVO-01e: ninguna crea admins…».
  - La lista ordenada suma exactamente cuatro entradas, en su lugar alfabético:
    - `"DELETE /api/admin/clases/:claseId/vinculo",` después de `"DELETE /api/admin/clases/:claseId/maestros/:maestroId",`;
    - `"GET /api/admin/vinculos",` después de `"GET /api/admin/usuarios/:id",`;
    - `"HEAD /api/admin/vinculos",` después de `"HEAD /api/admin/usuarios/:id",`;
    - `"PUT /api/admin/clases/:claseId/vinculo",` después de `"PUT /api/admin/clases/:claseId",`.
  - Al comentario de C-33 (líneas 606-610) le sigue: «  // ENVIVO-01e, C-42 (§E-01e.1, rutas 19 a 21): se agregan exactamente las 4 entradas de los vínculos: GET y HEAD de /api/admin/vinculos; PUT y DELETE de /api/admin/clases/:claseId/vinculo. Ninguna crea cuentas ni cambia roles y ninguna es pública.», partido en líneas de hasta 100 caracteres.
- **C-43, ronda 0 bis** (la cifra la da el código): `lecturas-fx-r1.ataque.test.ts`.
  - La lista ordenada (líneas 805-853) suma, después de `"adapters/db/tareas.ts:2",`, `"adapters/db/vinculos.ts:<n>",` con el comentario «// ENVIVO-01e, C-43 (§E-01e.1): listarVinculos (GET /admin/vinculos) corre en la instantánea única. El conteo es del texto del archivo; el número lo declara el programador.».
  - `"adapters/db/borrado-de-clase.ts:1"` y `"adapters/db/grabaciones.ts:3"` **no cambian**: el conteo nuevo corre dentro de `contarParaBorrar`, y la clasificación recibe la transacción.
  - Con `<n>` = 1, el título de la línea 758 cambia «la opción solo se pide en las treinta y cinco lecturas (…, una de sesiones en vivo, dos de salas y tres de grabaciones)» por «la opción solo se pide en las treinta y seis lecturas (…, una de sesiones en vivo, dos de salas, tres de grabaciones y una de vínculos)». El resto del título queda igual.
  - Si `<n>` no es 1, o cambia otra cifra de la lista, PARADA del tester.
- **C-44, ronda 0** (texto fijo): `lecturas-fx-r2.ataque.test.ts`.
  - El título de la línea 976 cambia «…, sesiones en vivo, invitaciones de sala y referencias de grabaciones; nada borra enlaces_registro ni usuarios» por «…, sesiones en vivo, invitaciones de sala, referencias de grabaciones y vínculos entre clases; nada borra enlaces_registro ni usuarios».
  - La lista suma `"claseVinculada",` después de `"clase",`, con el comentario «      // ENVIVO-01e, C-44 (§E-01e.1): quitar un vínculo borra su fila con claseVinculada.deleteMany; lo recibido se conserva.».
- **C-45, ronda 0** (texto fijo): `borrado-duplicado-r1.ataque.test.ts`. Debajo de `      archivos: 1,` (línea 256, una vez) se agregan, literal:
  ```
        // ENVIVO-01e, C-45 (DH-10): el conteo distingue las grabaciones que se borran de las que se
        // conservan; esta clase no tiene ninguna. Sigue protegiendo lo mismo.
        grabacionesQueSeBorran: 0,
        grabacionesQueSeConservan: 0,
  ```
- **C-46, C-47 y C-48, ronda 0** (texto fijo): los dobles del conteo de `clases-admin-01c-r1.ataque.test.tsx` (líneas 145-150), `-r2` (líneas 141-146) y `-r3` (líneas 136-141 y 459-465).
  - Debajo de cada `archivos: 5,` se agregan las mismas cuatro líneas que en C-45, con la sangría de su objeto y con «C-46», «C-47» o «C-48» en lugar de «C-45», y el texto «el conteo trae las dos cifras de grabaciones; esta clase no tiene ninguna».
  - En `-r3` hay dos anclas:
    - la de las líneas 140-141 es de dos líneas, `      calificaciones: 4,` y `      archivos: 5,`, con seis espacios;
    - la de la línea 465 es `          archivos: 5,`, con diez espacios.
    - Las dos aparecen una vez.
  - La frase del aviso que estas pruebas afirman no cambia hasta 01i.

**Vigiladas que aplican a lo nuevo** (no cambian):
- `bloqueo-usuario.integracion.test.ts` E6: `vinculos.ts` sin `$queryRaw` ni `$executeRaw`; el SQL nuevo vive en `grabaciones.ts`, que ya está en la lista.
- `temas-01a-r1.ataque.test.ts:985`: ningún `FOR KEY SHARE` nuevo, y `bloquearClase` se define solo en `bloqueo-clase.ts` (vínculos lo importa, no lo copia). También `hilo-01c-r1.ataque.test.ts:718`.
- `calificaciones-estatico` CAL-1A18 y `foros-estatico` FORO-1A51/53: comentarios de `app.ts`, `adapters/db/index.ts` y `adapters/queue/colas.ts`, y el orden de `forosHandler`.
- `envivo-01a-r1.ataque` ATQ-VIVO-30: `core/envivo/vinculos.ts` solo importa de `core/` y de `@campus/shared`.
- `higiene-de-pruebas.integracion.test.ts`: ningún `.addHook(`, y todo bloqueo de tabla en una prueba con `NOWAIT`.
- `muro-c-r1.ataque.test.ts:633`: `CLASE_POR_COMENZAR` no es una cola de avisos del muro.
- `arquitectura-cuentas-r1.ataque` y `lecturas-fx-r2` (ningún `DELETE FROM` ni `TRUNCATE`).
- VIVO-1D10, VIVO-1B06 y VIVO-1C34 (leen `handlers/envivo/grabaciones.ts`, `sesiones.ts` y `salas.ts`, que no cambian). `handlers/envivo/vinculos.ts` no encola.
- Las pruebas de borrado y duplicado de ADMIN-01 y FORO-01 que usan `toMatchObject` del conteo (`foros-admin-01`, `foros-01a-r1-tipo-y-validacion`, `foros-01b-r1-borrado-carreras`): no les afecta.
- `duplicado-de-clase.integracion.test.ts:234-240` es otro objeto (lo que copia un duplicado), no el conteo.

### §E-01e.7. Los inventarios (1) a (7) y el acceso a datos (contra `e615c70`)
1. **Pruebas que leen el código:**
   - **Cambian:** `sesiones-y-cadena` (C-42), `lecturas-fx-r1` (C-43) y `lecturas-fx-r2` (C-44), las tres con `readdirSync` o el árbol de rutas, y `clases-archivadas-matriz` (lista cerrada).
   - **No cambian:** las de "Vigiladas" (E6, `temas-01a-r1:985`, `hilo-01c-r1:718`, CAL-1A18, FORO-1A51/53, ATQ-VIVO-30, `higiene-de-pruebas`, `muro-c-r1:633`, VIVO-1D10, VIVO-1B06 y VIVO-1C34).
   - **La sentencia nueva de M-01** (`tomarGrabacionesDeClase`, SQL etiquetado):
     - vive en `adapters/db/grabaciones.ts`, que ya está en la lista de E6 de `bloqueo-usuario`, así que E6 no cambia;
     - es `FOR NO KEY UPDATE`, no `FOR KEY SHARE`, así que `temas-01a-r1:985` y `hilo-01c-r1:718` no cambian;
     - no es una lectura con la instantánea única, así que C-43 no cambia.
   - **La selección de cada ronda corre todas estas** (M-02; §E-01e.8, pasos).
   - **Del frontend:** ningún archivo de producción cambia, así que las 36 que leen todo `src/` no ven nada nuevo. Por la regla nueva de "Suites por ronda" y porque 01e toca `shared/`, igual se corren en cada ronda (§E-01e.8, pasos).
   - **Consultas de `alert`:** no aplica (sin interfaz).
2. **Conducta por conteo o sin observador:**
   - Las pruebas que cuentan trabajos del borrado (`borrado-duplicado-r1:258-261`, `trabajosDeBorradoCon`) usan clases sin grabaciones `lista`: las claves no cambian.
   - Los `CLASE_POR_COMENZAR` cancelados solo existen en clases con sesiones programadas. Ninguna prueba de ADMIN-01 cuenta los trabajos de esa cola.
   - Las llamadas directas a `borrarClaseDefinitivamente` son las de VIVO-1D09 (lista cerrada, número 20).
   - El sondeo (VIVO-1D07) no cambia: el reintento no se dispara sin vínculos nuevos.
3. **Mutaciones que cambian lo que muestra una vista:** vincular y quitar cambian la ruta 13 de la que recibe (`claveGrabacionesDeClase(vinculada)`), y el borrado definitivo, la ruta 15 (las lápidas salen). En el frontend de 01e no hay quién lo invalide: el navegador del administrador renueva por `staleTime`. La invalidación al vincular, quitar y borrar es de 01i (§D-5 e inventario (3) de 01f a 01i).
4. **Claves de caché nuevas:** ninguna en 01e. Las de vínculos (`["envivo", "vinculos"]`) son de 01i.
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna. `PUT` responde el vínculo, pero no escribe en la lista; la lista 19 pagina por llave y no repite filas.
6. **El foco:** sin interfaz en 01e.
7. **Pruebas que fijan un conjunto exacto** de claves, códigos, textos, campos o exportaciones de lo que 01e cambia. Búsquedas:
   - `rg -n "conteoDeBorradoRespuestaSchema|archivos: \d|CODIGOS_ENVIVO|POLITICAS|toEqual\(\[" backend/test frontend/src shared/src`;
   - `rg -n "Object\.keys\(" -g "*.test.ts*" backend frontend/src`.

   Una por una:
   - **El conteo** (`toEqual` con sus cinco campos): `borrado-de-clase.integracion.test.ts:213` (lista cerrada) y `borrado-duplicado-r1.ataque.test.ts:251` (C-45). Las de foros usan `toMatchObject` y no cambian.
   - **Los dobles del conteo en el frontend:** cinco archivos (números 22, 23 y C-46 a C-48).
   - **`POLITICAS` exacta** de `clases-archivadas-matriz` (ADM-1A09 (a)): lista cerrada.
   - **La superficie de rutas** (`sesiones-y-cadena`): C-42.
   - **Las listas exactas de `lecturas-fx-r1` y `-r2`:** C-43 y C-44.
   - **`CODIGOS_ENVIVO`:** ninguna prueba fija sus claves (`rg` sin coincidencias en `backend/test`, `backend/src/**/*.test.ts` y `frontend/src`). Las traducciones del frontend nombran códigos sueltos.
   - **`shared/src/index.ts`:** ninguna prueba fija sus exportaciones.
   - **El inventario de prefijos de `lib/errores-ch3-r2.ataque` (líneas 231-269):** ningún mensaje nuevo de `shared/` lleva prefijo literal, así que no cambia.
   - **`CODIGOS_CON_MENSAJE_DEL_SERVIDOR`** de cada módulo del frontend (`toHaveLength`): 01e no los toca.
   - **Ninguna otra entra.**

**Acceso a datos** (regla 4; cada consulta por índice, ninguna en un ciclo):

| Consulta | Tablas | Índice | Paginación | Transacción |
|---|---|---|---|---|
| Vincular: el vínculo del origen y el de la que recibe | `clases_vinculadas` | llave primaria `clase_id` | — | la del `PUT` |
| Vincular: ¿la que recibe es origen? | `clases_vinculadas` | `origen_id` | `findFirst` | ídem |
| `copiarReferenciasDeOrigen` | `grabaciones_de_clase`, `grabaciones` | llave primaria `(clase_id, …)`; llave primaria de `grabaciones` | un `INSERT … SELECT` | ídem |
| Quitar | `clases_vinculadas` | llave primaria | — | la del `DELETE` |
| Lista 19 | `clases_vinculadas`, `clases` | llave primaria, `clase_id > cursor` | 1 a 100 | instantánea única |
| `clasificarGrabacionesDeClase` | `grabaciones_de_clase`, `sesiones_en_vivo`, `grabaciones` | llave primaria; `clase_id` de sesiones; `sesion_id` y `grabacion_id` | sin paginar: una clase (R-12 de ADMIN-01) | la del conteo o la del borrado |
| `tomarGrabacionesDeClase` (M-01; forma de M-03) | `grabaciones`, `grabaciones_de_clase`, `sesiones_en_vivo` | `grabaciones` (la de afuera), por `grabaciones_pkey`, con la semiunión de un solo `IN`; la rama de referencias, por `grabaciones_de_clase_pkey` (prefijo `clase_id`); la rama de sesiones, por `sesiones_en_vivo_clase_id_inicio_id_idx` y, para sus grabaciones, `grabaciones_sesion_id_idx`. Lo fija VIVO-1E15 (c) | sin paginar: una clase (R-12) | la del borrado, antes de clasificar |
| Lápidas | `grabaciones` | llave primaria (`id in`) | un `updateMany` | la del borrado |
| Sesiones con trabajo | `sesiones_en_vivo` | `clase_id` | sin paginar: una clase | ídem |
| Registro: vinculadas de las clases | `clases_vinculadas` | `origen_id` | — | la del registro (cada intento) |

### §E-01e.8. Autorización, pruebas, textos, ataques, riesgos y pasos
**Autorización (plantilla de "Pruebas requeridas", un caso por ruta y actor):**
- Rutas 19, 20 y 21:
  - sin token: `401`;
  - maestro con cambio de contraseña pendiente: `403 CAMBIO_DE_CONTRASENA_REQUERIDO`;
  - alumno restringido: `403 ACCESO_RESTRINGIDO`;
  - estudiante y maestro (también el maestro de la clase): `403 ROL_NO_PERMITIDO`.
- Rutas 20 y 21:
  - clase inexistente: `403 SIN_ACCESO_A_LA_CLASE`, con el mismo cuerpo que una ajena; un `:claseId` mal formado, `400`;
  - la que recibe archivada: `PUT` `409 CLASE_ARCHIVADA` sin escribir; `DELETE` pasa.
- El conteo (`GET /admin/clases/:claseId/conteo-de-borrado`) con los dos campos nuevos, solo para el administrador.
- **Ningún cuerpo** lleva `estadoPago`, `accesoRestringido`, correos, `recordId`, `meetingId`, `clave_objeto` ni `BBB_SECRET`.

**Pruebas requeridas** (`VIVO-1E01` a `VIVO-1E15`; reemplazan la lista de "Pruebas requeridas" › 01e. Las de recursos compartidos, la `VIVO-1E06` de antes, pasan a 01e2. Ninguna llama al proveedor: el doble registra que no hubo llamadas. Las carreras siguen "Bloqueos en las pruebas": `formadasDetrasDe` sobre **esa** fila, `ejecutorConPausa`, `timeout` explícito mayor que la espera, `NOWAIT` en todo bloqueo de tabla, y comprobar que no hubo `40P01`, `23503` ni 500):
- **VIVO-1E01** (`core/envivo/vinculos.test.ts`): `decidirVinculo`, cada caso y su orden de precedencia (la misma clase antes que el origen inexistente, y así); `decidirQuitarVinculo`.
- **VIVO-1E02** (`core/envivo/grabaciones.test.ts`):
  - `grabacionesDelBorrado`: propia, compartida, de una sesión de la clase sin referencia, recibida de otra clase que aún la muestra o que ya no, lápida ignorada, y una `lista` que da su clave;
  - `destinoDeUnaSesionPerdida` **(corregido por T-47)**: sin sesión en la relectura, lápida, tenga o no vinculadas en la primera lectura y estén o no tomadas. Con DH-42 (b), `pendiente` sin referencias;
  - `vinculadasSinTomar`.
- **VIVO-1E03** (`envivo-vinculos.integracion.test.ts`), vincular:
  - la que recibe obtiene las referencias del origen (`pendiente`, `lista` y `fallida`; nunca una lápida), con su `grabada_en`;
  - un `PUT` repetido no duplica nada;
  - cambiar de origen conserva lo de antes y suma lo del nuevo;
  - la respuesta, con nombres y `archivada`;
  - los cinco errores de `decidirVinculo`, con su código y su texto, sin escribir;
  - la que recibe archivada en medio (archivada entre el sexto paso y la transacción, con la pausa): `409 CLASE_ARCHIVADA`.
- **VIVO-1E04** (ídem), quitar:
  - `204`; lo recibido se conserva;
  - una grabación nueva del origen, registrada después, ya no llega;
  - sin vínculo: `404 VINCULO_NO_ENCONTRADO` (VC-02);
  - con la que recibe archivada: `204`.
- **VIVO-1E05** (ídem), la lista 19:
  - páginas de 1, 20 y 100;
  - `limite` 0 y 101 dan `400`;
  - un cursor de un vínculo ya quitado sigue sin error;
  - los nombres y `archivada` de las dos clases;
  - sin repetidos ni saltos con 45 vínculos.
- **VIVO-1E06** (ídem), el registro después de vincular: una grabación nueva de una sesión del origen llega a sus vinculadas activas y archivadas; una de una sesión de la vinculada no llega al origen.
- **VIVO-1E07** (`envivo-borrado-de-clase.integracion.test.ts`), **la carrera de §E-01d.8**, el registro de una grabación de O y un `PUT` V→O a la vez, en los dos órdenes:
  - (a) el registro retiene su `FOR SHARE` de O y el `PUT` se forma detrás de esa fila;
  - (b) el `PUT` retiene O y el registro se forma detrás. Aquí se cuenta que hubo **un** reintento (un espía del ejecutor) y que la vinculada sí quedó tomada en el segundo intento;
  - en los dos, V muestra la grabación una vez.
  - Además: tres vínculos nuevos seguidos en los tres intentos agotan el reintento. El registro lanza `AppError` `REGISTRO_SIN_CONVERGER` (N-02), sin escribir nada, y el sondeo lo propaga.
- **VIVO-1E08** (ídem), **la sesión que desaparece**, el registro y el borrado definitivo de O a la vez, en los dos órdenes:
  - **(corregido por T-47; con DH-42 (a))** con una vinculada V:
    - si el registro llega primero, la grabación queda `pendiente`, sin sesión, con referencia solo en V, y la ruta 15 la muestra con `clases: [V]`;
    - si el borrado llega primero, nace como lápida, sin referencias: V no la recibe, y no sale en la ruta 15;
    - el caso fija los dos resultados, cada uno con su orden;
  - sin vinculada: lápida en los dos órdenes (con VIVO-1D09 de 01d, lista cerrada).
  - Con DH-42 (b), en el segundo orden: la grabación queda `pendiente`, sin sesión ni referencias, y la ruta 15 la muestra con `origen: "sin-sesion"` y `clases: []`.
- **VIVO-1E09** (ídem), **el borrado con grabaciones**. Una clase de origen con:
  - una grabación propia;
  - una compartida con su vinculada;
  - una de su sesión sin referencia;
  - una `lista` armada en la prueba;
  - una recibida de otra clase que todavía la muestra.

  Lo que se comprueba:
  - el conteo dice «se borran 3» (la propia, la de la sesión sin referencia y la `lista`) y «se conservan 2» (la compartida y la recibida), antes de borrar;
  - después del borrado: las tres son lápidas y salen de la ruta 15; las dos conservadas siguen en sus clases, con `sesion_id` nulo la que era de una sesión de la clase;
  - la clave de la `lista` está en `BORRAR_OBJETOS`, y ninguna otra;
  - los `CLASE_POR_COMENZAR` de sus sesiones programadas quedan cancelados;
  - el doble del proveedor no recibió ninguna llamada;
  - en la ruta 15 no queda ninguna grabación de esa clase con `clases: []` que no sea lápida.
- **VIVO-1E10** (ídem): borrar definitivamente la vinculada no toca el origen (sus grabaciones, sus referencias y su conteo siguen).
- **VIVO-1E11** (ídem), vincular y el borrado definitivo a la vez, en los dos órdenes y para las dos clases:
  - si el borrado llega primero, `404 CLASE_DE_ORIGEN_NO_ENCONTRADA` o `403 SIN_ACCESO_A_LA_CLASE`;
  - si el `PUT` llega primero, el borrado conserva lo copiado;
  - un cambio de origen mientras la cascada borra el vínculo viejo no pierde el nuevo.
- **VIVO-1E12** (ídem), quitar y el registro a la vez, en los dos órdenes: ninguno falla. La vinculada recibe la grabación si el registro llega primero y no la recibe si el `DELETE` llega primero; el caso fija los dos resultados. **(T-47)** Con el `DELETE` del vínculo, o un `PUT` a otro origen, y el borrado del origen, los dos en medio, la vinculada tampoco la recibe: queda lápida. Lo fijan ATQ-1E-20 y ATQ-1E-22 del tester, tal como están.
- **VIVO-1E13** (`envivo-vinculos-autorizacion.integracion.test.ts`): la autorización de arriba, ruta por ruta y actor por actor, con los cuerpos revisados.
- **VIVO-1E14** (`envivo-vinculos.integracion.test.ts`), `VALIDACION`: `origenId` mal formado (`400` «origenId: no es válido»), un cuerpo que no es objeto (`400` «cuerpo: …»), `cursor` mal formado y `limite` fuera de rango. Ninguno escribe.
- **VIVO-1E15** (`envivo-borrado-de-clase.integracion.test.ts`; M-01). Con `formadasDetrasDe` sobre la fila de G, `ejecutorConPausa` y `timeout` explícito:
  - **(a) dos borrados definitivos de X y de Y** (archivadas) que muestran la misma grabación G, en los dos órdenes de llegada. El segundo se forma detrás de la fila de G. G queda como lápida, sin referencias. Si era `lista`, su clave está en `BORRAR_OBJETOS` una vez. Las dos clases quedan borradas, sin `40P01`, `23503` ni 500. Con dos grabaciones compartidas, tampoco hay ciclo;
  - **(b) la ruta 17 y el borrado definitivo de la clase de la sesión de G**, con G compartida con una vinculada, en los dos órdenes. Si la ruta 17 llega primero: `204` y el borrado termina. Si llega primero el borrado: la ruta 17 da `204` y deja la lápida. En los dos, una sola lápida, sin referencias, sin `40P01` ni 500;
  - **la guarda se comprueba quitándola** (mutación real, restaurada): sin `tomarGrabacionesDeClase`, (a) deja G `pendiente` sin referencias.
  - **(c) el índice de la sentencia (M-03),** con la forma de PR-B05 (`alumnos.integracion.test.ts:641`):
    - dentro de una transacción de la prueba que se revierte al final (lanzando una marca propia, como PR-B05, con `timeout` explícito), se ejecuta `SET LOCAL enable_seqscan = off`;
    - después, `EXPLAIN (FORMAT JSON)` de la misma sentencia de `tomarGrabacionesDeClase`, con el `claseId` de una clase de la prueba que tiene una grabación por referencia y otra por sesión. `EXPLAIN` sin `ANALYZE` no ejecuta: no toma filas;
    - afirma que el plan nombra `grabaciones_pkey` y que no tiene ningún nodo `Seq Scan` con `"Relation Name": "grabaciones"`;
    - la sentencia sale del código, no de una copia: el adaptador exporta su texto o el caso la pide a una función de prueba del adaptador. El programador elige la forma y la dice en su resumen;
    - **se comprueba con la forma anterior** (mutación real, restaurada): con el `OR` de dos `IN`, el caso falla aunque `enable_seqscan` esté apagado, porque `= ANY(SubPlan)` no usa índice.

**Textos nuevos del servidor, para aprobar** (`core/envivo/vinculos.ts`):

| Id | Código | Texto |
|---|---|---|
| VC-01 | `VINCULO_A_SI_MISMA` 409 | Una clase no puede recibir de sí misma. Elige otra clase de origen. **(N-04 de la revisión: el texto recomendado dice también qué hacer, DESIGN.md §9; la primera oración sola era la versión anterior)** |
| VC-02 | `VINCULO_NO_ENCONTRADO` 404 | Esta clase no recibe de ninguna clase de origen. |

Ya aprobados (§D-3): `VINCULO_EN_CADENA` (los dos textos), `CLASE_DE_ORIGEN_NO_ENCONTRADA` y `CLASE_DE_ORIGEN_ARCHIVADA`. Sin textos de interfaz (la pantalla es de 01i). **`docs/DESIGN.md`:** nada en 01e.

**Puntos de ataque para el tester (01e):**
- cadenas por los dos lados a la vez: A→B y B→C, o A→B y C→A, con los `PUT` simultáneos (el orden de `id` y la relectura con las clases tomadas);
- el mismo `PUT` dos veces a la vez;
- cambiar de origen mientras el registro reparte desde el origen viejo;
- `origenId` igual a `:claseId` con distinta capitalización;
- `origenId` de una clase archivada, de una inexistente o de una sala (una sala no es clase: `404`);
- quitar dos veces a la vez;
- la lápida de la ruta 17 en medio de una copia (R-29);
- el borrado de un origen con una grabación que en ese momento se registra para su vinculada;
- **(M-01)** dos borrados definitivos a la vez que comparten una o varias grabaciones, en los dos órdenes y con una `lista`; la ruta 17 contra el borrado, con la grabación compartida o no; un borrado que encuentra una grabación que otra transacción vuelve lápida mientras la espera;
- el conteo y el borrado con los datos cambiando entre los dos;
- el reintento del registro con vínculos que aparecen y desaparecen;
- ningún 500, `40P01` ni `23503` en el log (PA-07);
- ninguna respuesta con datos de pago.

**Riesgos que se suman:**
- **R-29. Una referencia a una lápida** por la carrera entre la copia de un vínculo y la ruta 17: no se ve ni se cuenta; queda en la tabla. Aceptado; si un día se quiere limpiar, una tarea de mantenimiento.
- **R-30. El reintento del registro se agota** si tres vínculos nuevos del mismo origen llegan justo entre lecturas, en tres intentos seguidos. pg-boss reintenta el sondeo; en el piloto, los vínculos los hace una sola persona.
- **R-31. Lo que se borra de la plataforma sigue en el proveedor:** las lápidas de grabaciones provisionales (sin copia) nunca se borran del proveedor (DH-28 (a)), y su espacio cuenta en el plan del proveedor. Si hace falta liberarlo, se borran en su panel. Fila para DEPLOY y para el adaptador del MP4.

**Pasos de 01e:**
1. El orquestador lleva al humano DH-39, DH-40, DH-41, VC-01 y VC-02 (y DH-42, de la corrección por T-47, antes de la corrección del programador), y la pregunta de Docker y red de cada día (PA-3) y la de "Trabajo en paralelo".
2. Tester, ronda 0: C-42, C-44, C-45, C-46, C-47 y C-48. Si un ancla no aparece exactamente una vez, PARADA.
3. Programador, en el orden de `CLAUDE.md`:
   - `shared/` y `npm run build` de `shared/`;
   - `core/envivo/vinculos.ts` y `grabaciones.ts`, con sus pruebas en rojo primero;
   - `adapters/db/grabaciones.ts`, `vinculos.ts`, `borrado-de-clase.ts` e `index.ts`;
   - `handlers/envivo/vinculos.ts`, `handlers/clases/gestion.ts` y `app.ts`;
   - las ayudas y las pruebas de integración;
   - las cinco listas cerradas.
   - Cada guarda y cada orden de bloqueo declarados se comprueban quitándolos (mutación real, restaurada).
4. **Suites por ronda** (01e toca `shared/`, así que se verifican los dos paquetes, una suite después de otra):
   - **El criterio (corregido por M-02 de la revisión):** la selección de cada ronda, la del programador y la del tester, se forma con tres partes:
     1. la suite de los módulos tocados;
     2. las pruebas que esta enmienda nombra, como listas cerradas, C-n o vigiladas;
     3. **todas las pruebas que leen el código**, buscadas por grep en cada corrida, no copiadas a mano:
        - en el backend: las que usan `readFileSync`, `readdirSync`, `readdir(`, `readFile(`, `import.meta.glob` o `printRoutes`. Hoy son **48** (las 45 del manager, más `bloqueo-usuario`, que usa `readdir(` y `readFile(` asíncronos, `notifier-registro` y `worker-03c-r1`);
        - en el frontend: las que usan `import.meta.glob("/src/**`. Hoy son 36.
     - Extender al backend la regla de `AGENTS.md` (hoy solo del frontend) lo decides tú (DH-41). En 01e se aplica en cualquier caso, porque esta enmienda lo pide.
   - **Dónde se corren (corregido por M-04 de la verificación):** los dos comandos son para **Git Bash, la herramienta Bash de los agentes**, donde `rg` existe (es una función que da la herramienta). **No se corren en PowerShell:** en PowerShell 5.1 `rg` no existe, y `$(rg …)` escribe el error pero el comando sigue con código 0, sin las pruebas que leen el código. Además, PowerShell 5.1 quita las comillas internas del patrón del frontend.
   - **La guarda:** cada comando guarda primero la lista del grep en `lectores` y se detiene si el grep falla o no da archivos (`&& [ -n "$lectores" ]`). Escribe la cifra antes de correr. **El resumen de cada ronda trae esa cifra** (hoy 48 en el backend y 36 en el frontend); si cambia, dice por qué (un archivo nuevo que lee el código, o uno que dejó de hacerlo).
   - **En `backend/`** (Git Bash), `npm run lint`, `npm run build` y:
     ```bash
     lectores=$(rg -l -g '*.test.ts' --glob '!**/.env' --glob '!**/.env.*' 'readFileSync|readdirSync|readdir\(|readFile\(|import\.meta\.glob|printRoutes' src test) && [ -n "$lectores" ] && echo "pruebas que leen el código: $(printf '%s\n' "$lectores" | wc -l)" && npx vitest run test/envivo test/borrado test/clases-archivadas-matriz.integracion.test.ts test/duplicado-de-clase.integracion.test.ts test/foros-admin-01.integracion.test.ts test/foros-01a-r1-tipo-y-validacion.ataque.test.ts test/foros-01b-r1-borrado-carreras.ataque.test.ts src/core/envivo $lectores
     ```
     - Las vigiladas de §E-01e.6 que leen el código entran por el grep: `calificaciones-estatico`, `foros-estatico`, `muro-c-r1.ataque`, `arquitectura-cuentas-r1.ataque`, `bloqueo-usuario`, `temas-01a-r1`, `hilo-01c-r1`, `higiene-de-pruebas`, `sesiones-y-cadena`, `lecturas-fx-r1` y `-r2`, `envivo-01a-r1`, `envivo-sesiones` y `envivo-salas`.
     - `rg` escribe las rutas con `\` en Windows, y Vitest las acepta como filtro (comprobado por el manager).
   - **En `frontend/`** (Git Bash), `npm run lint`, `npm run build` y:
     ```bash
     lectores=$(rg -l -g '*.test.{ts,tsx}' --glob '!**/.env' --glob '!**/.env.*' 'import\.meta\.glob[^"]*"/src/\*\*' src) && [ -n "$lectores" ] && echo "pruebas que leen todo src/: $(printf '%s\n' "$lectores" | wc -l)" && npx vitest run src/features/clases $lectores
     ```
     - Ningún archivo de producción del frontend cambia, pero `shared/` sí.
   - **Sin `rg`** (para quien no lo tenga): la lista se arma con la herramienta de búsqueda del agente (Grep) y se pega en el comando.
     - Se busca en modo de archivos, con el mismo patrón.
     - La ruta es `backend/src` y `backend/test`, con `glob` `*.test.ts`, o `frontend/src` con `glob` `*.test.{ts,tsx}`. Ese `glob` deja fuera todo `.env` y ninguna búsqueda usa `--hidden` ni `--no-ignore` (§E1.4).
     - La cifra va al resumen igual. Si la lista sale vacía, es PARADA, no se corre sin ella.
   - El resumen verificable trae la tabla de "Pruebas requeridas" con el archivo y el título de cada caso, y los conteos de las corridas.
5. Tester, ronda 0 bis: C-43 con la cifra del código. Después, los ataques.
6. Manager: `build` de `shared/`, y las dos suites completas, la del backend y después la del frontend. Revisa el log (PA-07). Después, el commit de 01e. Sin comprobación humana (§E-01e.5).

### §E-01e.9. Para el humano: decisiones y lo que va a `ESTADO.md`
- **DH-39 · Qué recibe una clase al vincularse** (la confirmación pendiente desde el 2026-11-18). El ejemplo de §E-01e.2: «Historia A» recibió de «Historia B» por un vínculo que ya se quitó; hoy vinculas «Historia C» a A.
  - **(a) Recomendada: todo lo que el origen muestra en ese momento** (lo grabado en A y lo que A recibió de B), como ya dice el plan (§D-4 y DH-12 (a), «recibe lo ya grabado»). Una sola consulta. La vinculada ve lo mismo que veía el grupo en vivo al vincularla. Lo que B grabe después ya no llega a nadie por ese camino.
  - (b) Solo lo grabado en las clases en vivo del propio origen (A). C no recibe lo que A recibió de B.
- **DH-40 · Cuándo van los recursos compartidos (PB-2 (a), aprobada; 01e2).**
  - **Esto cambia el orden que fijaste** (01d → 01g2 → 01e → 01i → 01d2 → Enmienda 10): el corte por conteo agrega una subentrega, 01e2 **(N-03 de la revisión)**.
  - **(a) Recomendada: 01e → 01e2 → 01i → 01d2,** con la enmienda de arranque corta de 01e2. Así, cuando llegue la pantalla de vínculos (01i), los vínculos ya reparten grabaciones y recursos.
  - (b) 01e → 01i → 01e2 → 01d2. 01i no depende de los recursos compartidos; la pantalla de vínculos se ve antes y los recursos compartidos llegan después.
  - (c) Fuera de ENVIVO (la PB-2 (d) de entonces): el administrador publica el recurso en las dos clases. Cambia una decisión aprobada; solo si lo prefieres.
- **DH-42 · La última grabación de una clase de origen que se borra antes de que la plataforma la registre (T-47 del tester, ronda 1 de 01e).** El caso: termina la última clase en vivo de «Historia A», que tiene una vinculada, «Historia A asíncrona». En los minutos siguientes, antes de que la plataforma registre esa grabación (unos 15 minutos), «Historia A» se archiva y se borra definitivamente. En la práctica es raro: una clase se archiva antes de borrarse, y el borrado es lo último de su ciclo. El problema de fondo: al borrar el origen se borran también sus vínculos, y la plataforma ya no puede saber si la asíncrona seguía vinculada o se había desvinculado justo antes. Si se la diera, podría dársela a una clase que ya no está vinculada (el hallazgo del tester).
  - **(a) Recomendada: esa grabación queda borrada de la plataforma** (lápida) y **no llega a la vinculada**. Sigue en el proveedor; nada se borra de ahí. Si el registro llega antes que el borrado, la vinculada sí se la queda. Es lo que el plan ya hace con lo que solo muestra la clase que se borra.
  - (b) La grabación queda visible solo para el administrador, en «Grabaciones» de 01i, como «sin clase», sin llegar a la vinculada. El administrador decide si la borra. Deja una grabación que nadie más ve (lo que esta enmienda quería evitar) y no la lleva a la vinculada, porque no hay pantalla para asignarla.
  - No se propone que siga llegando a la vinculada: exigiría guardar los vínculos de una clase borrada (una migración), por un caso raro.
- **DH-41 · Extender al backend la regla de "Suites por ronda" de 01g2 (M-02 de la revisión).** Hoy `AGENTS.md` pide sumar a la selección de cada ronda las pruebas que leen todo `src/` solo en el frontend. En 01e esta enmienda ya lo hace también en el backend (§E-01e.8, pasos).
  - **(a) Recomendada: sí, para todo encargo:** la selección del backend suma las pruebas que leen el código, por el grep de §E-01e.8 (hoy 48). El orquestador agrega una oración a la viñeta de `AGENTS.md`, con tu autorización.
  - (b) Solo en 01e, como pide esta enmienda; la regla general queda como está.
- **No hay más decisiones:** quién vincula (solo el admin), que quitar conserva lo recibido, las cadenas y las clases archivadas ya los fijó DH-12 (a). La lápida al borrar ya la fijaron §E1.5 y DH-10 (a), y que nada se borre del proveedor, DH-28 (a). DH-22 (b) sigue sin destino mientras no lo pidas.
- **Sin PARADA y sin migración** (§E-01e, al inicio).
- **Filas de `docs/ESTADO.md` §3 que deja esta enmienda** (las escribe el orquestador):
  - «pregunta del humano del 2026-11-18 sobre los niveles de `clases_vinculadas`»: **decidida en la enmienda de arranque de 01e (DH-39)**.
  - «ENVIVO-01d (para la enmienda de 01e)», la carrera: **resuelta en §E-01e.3** (el registro reintenta; VIVO-1E07).
  - «ENVIVO-01c (T-10)», el orden de bloqueo: **resuelta en §E-01e.3** (la tabla de quién toma qué) para vincular, quitar y el borrado. Las copias de recursos van con 01e2.
  - Nueva: «ENVIVO-01e2: los recursos de aprendizaje compartidos con las vinculadas (PB-2 (a)), separados de 01e por conteo (unos 38 archivos juntos). Su enmienda de arranque repasa el orden de bloqueo de §E-01e.3, las colas de avisos (`muro-c-r1:633`) y las pruebas del muro y de Recursos | Según DH-40 | `plan.md`, §E-01e».
  - Nueva: «ENVIVO-01e (R-31): las lápidas de grabaciones provisionales (sin copia) siguen en el proveedor (DH-28 (a)) y ocupan su espacio. Si hace falta, se borran en su panel; con el adaptador del MP4, decidir si una lápida sin copia se borra también del proveedor | DEPLOY y la subentrega del adaptador del MP4 | `plan.md`, §E-01e.8».
  - Nueva: «ENVIVO-01e (para la enmienda de 01i): la lista de vínculos (ruta 19) va en orden de `clase_id`, no alfabético; con pocos vínculos, la tabla pide `limite=100`. Un orden por nombre pediría un índice (migración con PARADA). Las grabaciones «sin sesión» que dejó el tramo entre 01d y 01e en `campus_dev` se borran desde la pantalla de 01i | La enmienda de arranque de 01i | `plan.md`, §E-01e.1 y §E-01e.3».

## §E-01g2. Enmienda de arranque de 01g2 (2026-11-30): «Grabaciones» en Recursos, con el reproductor del proveedor
Rama `feat/envivo-02-grabaciones-y-recurrentes`. Base de "No se toca": **`2d0cb34`** (01d). Fuentes: §E-01d (en especial .2, el contrato de la ruta 14; .4, el `iframe`; .8, la nota de la duración nula), §D-5 (el bloque de grabaciones), §E6.B.11 (lo que 01f dejó para 01g2), `aprobacion.md` ("Decisiones del humano del 2026-11-30", punto 1, con sus tres advertencias, y "Aprobación de la enmienda de arranque de 01d por el humano"), `revision.md` ("Revisión final — ENVIVO-01d": la conducta real del proveedor queda para la comprobación humana de 01g2), las filas de `docs/ESTADO.md` §3 con destino 01g2 y el código de `2d0cb34` (`shared/src/envivo.ts`, `backend/src/handlers/envivo/grabaciones.ts`, `backend/src/core/envivo/grabaciones.ts`, `features/clases`, `features/envivo`, `components/en-vivo`, `services/envivoService.ts`) y `docs/DESIGN.md` (§7.30 y §7.35). **§E-01g2 manda sobre lo anterior en lo que toca a 01g2** (§D-5 «Bloque "Grabaciones" de Recursos», la fila «Bloque Grabaciones (01g)» de la "Matriz", "Pruebas requeridas" 01f a 01i, punto «El reproductor (01g, DH-09 a)», y la frase 4 de las frases de recuperación). La de 01e y la Enmienda 10 no se escriben aquí. Búsquedas con la exclusión de §E1.4. Ningún dato ni dominio del proveedor: «el reproductor del proveedor».

**01g2 es solo del frontend. Sin PARADA.** Verificado contra `2d0cb34`:
- La ruta 13 (`GET /api/clases/:claseId/grabaciones`, `listaDeGrabacionesDeClaseRespuestaSchema`: `id`, `titulo`, `grabadaEn`, `duracionSegundos` (puede ser `null`), `provisional`, `descargable`, y `siguienteCursor` con `siguienteCursorGrabadaEn`) y la ruta 14 (`POST …/grabaciones/:grabacionId/reproduccion`, sin cuerpo, `reproduccionDeGrabacionRespuestaSchema`: `{ tipo: "reproductor", url }` o `{ tipo: "video", url, expiraEn }`, siempre con `Cache-Control: no-store`) traen todo lo que el bloque pinta. Nada falta en el contrato.
- Los dos admiten las tres perspectivas con `enClaseArchivada: "lectura"`: en una clase archivada, el maestro y el administrador leen y reproducen; el alumno recibe `409 CLASE_ARCHIVADA` (y no llega a Recursos de una archivada: su lugar es "Clases anteriores", §7.32).
- Los errores de la ruta 14, con su código y texto del servidor (`core/envivo/grabaciones.ts`, `core/archivos/politica.ts`): `404 GRABACION_NO_ENCONTRADA` «Esa grabación ya no existe.» (otra clase, una sala, una lápida o un id que no está), `409 GRABACION_NO_DISPONIBLE` (D-01) «No pudimos abrir esta grabación: el proveedor ya no la tiene.» (el proveedor no la lista, o su URL no se admite), `503 ENVIVO_NO_DISPONIBLE` (el proveedor falló), `503 ALMACEN_NO_CONFIGURADO` (rama `video` sin almacén), `400 VALIDACION` «grabacionId: debe ser un identificador válido», y los de la cadena (`401`, `403 CAMBIO_DE_CONTRASENA_REQUERIDO`, `403 ACCESO_RESTRINGIDO`, `403 SIN_ACCESO_A_LA_CLASE`, `409 CLASE_ARCHIVADA`). La ruta 13 da además `400 VALIDACION` «cursor: no es válido» o «cursorGrabadaEn: no es válido» cuando la fila del cursor ya no está (una lápida) o su `grabadaEn` no coincide (`comprobarPosicionDeGrabacion`).
- **`proximaClaseEnVivoSchema` como unión por `tipo` no entra en 01g2 (DH-37 a):** tocaría `shared/`, el handler de la ruta 12 y `features/clases`, y obligaría a correr las dos suites; 01g2 queda en un solo paquete.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Diseño: dónde vive el bloque, la lista paginada, el reproductor por `tipo`, la URL que no se guarda y la nota de «Clases en vivo» | §E-01g2.1 |
| 2 | Errores, matriz, foco y frases de recuperación | §E-01g2.2 |
| 3 | "Se toca" (25: `errores-ch3.test.ts` por la PARADA del programador; `src/test/textos-sueltos-en-jsx.ts` y C-41 por T-46 y M-01), "No se toca", lista cerrada, C-37 a C-41 y vigiladas | §E-01g2.3 |
| 4 | Los seis inventarios contra `2d0cb34` | §E-01g2.4 |
| 5 | Textos GR-01 a GR-18 y `docs/DESIGN.md`, literal | §E-01g2.5 |
| 6 | Pruebas `VIVO-1G2-01` a `VIVO-1G2-19` | §E-01g2.6 |
| 7 | Comprobación humana (la primera grabación real del proveedor) y pasos | §E-01g2.7 |
| 8 | Para el humano: DH-33 a DH-38 y lo que va a `ESTADO.md` | §E-01g2.8 |

**Lo que el humano aprueba, en llano:** en Recursos de cada clase aparece, al final, «Grabaciones»: las clases en vivo grabadas, de la más reciente a la más antigua, con su fecha y su duración. «Ver grabación» abre el reproductor del proveedor dentro de la página y, siempre debajo, «Si el reproductor no carga, ábrelo en otra pestaña.» con el enlace «Abrir en otra pestaña» (no se puede saber si el recuadro cargó; puede verse en blanco). El enlace no lleva firma y se puede compartir (R-25, ya aceptado). Nada se borra. Cuando llegue el MP4, la misma fila mostrará nuestro video sin cambiar la pantalla. La página «Clases en vivo» dice dónde están las grabaciones. Apruebas los textos en bloque (§E-01g2.5) y seis decisiones (§E-01g2.8). La comprobación en tu navegador es la primera vez que ves una grabación real del proveedor dentro de la plataforma (§E-01g2.7).

### §E-01g2.1. Diseño
**(Enmienda de arranque de 01g2b, 2026-12-01: en el reproductor, el orden de la nota y del enlace, el alto en pantallas angostas, «Ver en pantalla completa» y a dónde lleva «Ir a Recursos» los fija §E-01g2b.)**
- **Dónde vive (regla 9).** El bloque es de `features/clases` (Recursos es suyo), como fijó §D-5. **Nada sube a compartido en 01g2:** solo `features/clases` pinta grabaciones (01i, el administrador, las lista y las borra, pero no las reproduce: la ruta 14 cuelga de una clase). Lo que ya es compartido se reutiliza sin moverlo: `textoDeFechaDeLaSesion` de `components/en-vivo/lib.ts` (la fecha larga con año y la hora en 24 h), `unirPaginasSinRepetidas` (`lib/unir-paginas.ts`), `useFocoAlCargarMas` y `focoPerdido` (`components/foco/`), `useRecargarAlPulsarLaSeccion` y `useMarcarViejaSiQuedoEnError` (`components/seccion/hooks.ts`), `useMontado` (`components/clase/hooks.ts`), `mensajeDeErrorDeApi`, `mensajeDeErrorDeConsulta` y `esErrorDeCursor` (`lib/errores-de-api.ts`). Las claves van a `services/envivoService.ts` (compartido), porque 01i (`features/envivo`) marcará viejas estas listas al borrar una grabación y al vincular clases. `features/clases` no importa de `@/features/envivo`, y el reproductor no va a `components/en-vivo/`: allí VIVO-1F27 (e) prohíbe pintar una `.url` en el DOM (`/\{[^}]*\.url\s*\}/`), regla pensada para el enlace firmado de la entrada (R-05), que sí debe seguir vigilada; la URL del reproductor, en cambio, tiene que estar en el DOM (`src` y `href`) por diseño (R-25).
- **`services/envivoService.ts`** (solo claves, como hoy): `CLAVE_PREFIJO_DE_GRABACIONES = [...CLAVE_PREFIJO_EN_VIVO, "grabaciones"]`; `claveGrabacionesDeClase(claseId) = [...CLAVE_PREFIJO_DE_GRABACIONES, "clase", claseId]` (el segmento fijo `"clase"` antes del id; 01i usará `[..., "admin", antiguedad]`); y `CLAVE_REPRODUCCION_DE_GRABACION = [...CLAVE_PREFIJO_EN_VIVO, "reproduccion"]` (clave de la mutación; la ruta viaja como variable, como `CLAVE_ENTRADA_AL_AULA`).
- **`features/clases/types.ts`:** reexporta `GrabacionDeClase`, `ListaDeGrabacionesDeClaseRespuesta` y `ReproduccionDeGrabacion` de `@campus/shared`, y declara `CursorDeGrabaciones` (`{ cursor: string; cursorGrabadaEn: string }`), `PaginaDeGrabaciones` (`{ pageParam: CursorDeGrabaciones | undefined; signal: AbortSignal }`), `EstadoDeLasGrabaciones` (`"cargando" | "error" | "vacio" | "datos"`) y `ReproduccionAbierta` (`ReproduccionDeGrabacion & { inicioEn: number; seguir: boolean; renovada: boolean }`: el segundo donde retomar, si seguía reproduciéndose y si viene de una renovación).
- **`features/clases/data.ts`:** `LIMITE_GRABACIONES = 20`; `CAMPOS_DE_CURSOR_DE_GRABACIONES = ["cursor", "cursorGrabadaEn"]`; `TEXTOS_GRABACIONES` (GR-01 a GR-16, §E-01g2.5; GR-17 y GR-18 van en `features/envivo/data.ts`); `ATRIBUTOS_DEL_REPRODUCTOR` (`sandbox: "allow-scripts allow-same-origin"`, `allow: "fullscreen"`, `referrerPolicy: "no-referrer"`, `loading: "lazy"`, los de §E-01d.4, con un comentario que dice qué rompe cada uno); `CODIGOS_QUE_RENUEVAN_LAS_GRABACIONES = ["GRABACION_NO_ENCONTRADA"]`; y `TRADUCCION_DE_LA_REPRODUCCION` (`satisfies TraduccionDeErrores`): `generico` GR-14; `mensajesPorCodigo` `GRABACION_NO_ENCONTRADA` → «Esa grabación ya no existe.» (`MENSAJES_ERROR_CLASES_GENERALES.grabacionNoEncontrada`, nuevo), `GRABACION_NO_DISPONIBLE` → D-01, `ENVIVO_NO_DISPONIBLE` → GR-15, `CLASE_ARCHIVADA` → `TEXTOS_DE_LA_CLASE.archivada`, `SIN_ACCESO_A_LA_CLASE` → `TEXTOS_DE_LA_CLASE.sinAcceso`, y `...MENSAJES_POR_CODIGO_DE_ARCHIVO` (`ALMACEN_NO_CONFIGURADO` y `ALMACEN_NO_DISPONIBLE`, ya aprobados); `codigosConMensajeDelServidor: []` (ningún texto del servidor llega a la persona); `textosPorCampo` `claseId` → `sinAcceso`, `grabacionId` → «Esa grabación ya no existe.». La traducción general del módulo (`TRADUCCION_DE_ERRORES_CLASES`) suma `GRABACION_NO_ENCONTRADA` a `MENSAJES_POR_CODIGO_DE_CLASES` y `grabacionId` a `textosPorCampo`, con el mismo texto.
- **`features/clases/lib.ts`:** `rutaDeLasGrabaciones(claseId, pagina: CursorDeGrabaciones | undefined)` (`/api/clases/{claseId}/grabaciones?limite=20` y, con página, `cursor` y `cursorGrabadaEn`); `paginaSiguienteDeGrabaciones(respuesta)` (los dos cursores o `undefined`; si llega uno solo, `undefined`); `rutaDeReproduccion(claseId, grabacionId)`; `textoDeDuracionDeGrabacion(segundos)` (GR-08); `detalleDeLaGrabacion(grabacion)` (GR-07, con la duración solo si no es `null`, DH-36 a); `mensajeDeConsultaDeGrabaciones(error)` (GR-05 si `esErrorDeCursor(error, CAMPOS_DE_CURSOR_DE_GRABACIONES)`; si no, `mensajeDeErrorDeConsulta(error, TRADUCCION_DE_ERRORES_CLASES, TEXTOS_GRABACIONES.cargaFallida)`); `mensajeDeReproduccion(error): string | null` (`null` ante `errorQueRedirigeElCliente`; si no, `mensajeDeErrorDeApi(error, TRADUCCION_DE_LA_REPRODUCCION)`); `renuevaLasGrabaciones(error)` (`GRABACION_NO_ENCONTRADA` o un `VALIDACION` de `grabacionId`); y `estadoDeLasGrabaciones({ data, isError, error })`, leída solo de la consulta (lección K-01 y T-40): sin datos, `"error"` si hay error y no es de los que redirigen, si no `"cargando"`; con datos y error, `"error"` si el cursor venció o si `errorQuitaLaVista` o si no es un fallo de la red o del servidor, salvo los que redirigen, que dejan `"datos"`; sin error, `"vacio"` o `"datos"`. El predicado privado `esFalloDeRedOServidorDeProximas` se renombra `esFalloDeRedOServidor` (privado; lo usan `estadoDeProximas` y la función nueva; ninguna prueba lo nombra: `rg -l esFalloDeRedOServidorDeProximas frontend/src` da solo `lib.ts`).
- **`features/clases/hooks.ts`:**
  - `useGrabacionesDeLaClase(claseId)`: `useInfiniteQuery` con `claveGrabacionesDeClase(claseId)`, `queryFn: ({ pageParam, signal }: PaginaDeGrabaciones) => api(rutaDeLasGrabaciones(claseId, pageParam), { schema: listaDeGrabacionesDeClaseRespuestaSchema, signal })`, `initialPageParam: undefined as CursorDeGrabaciones | undefined`, `getNextPageParam: paginaSiguienteDeGrabaciones`. Sin el limitador de Recursos (es una sola lectura). Con el `staleTime` y el `retry` de `app/providers.tsx`.
  - `useReproducirGrabacion()`: `useMutation({ mutationKey: CLAVE_REPRODUCCION_DE_GRABACION, mutationFn: (ruta: string) => api(ruta, { method: "POST", schema: reproduccionDeGrabacionRespuestaSchema }), gcTime: 0 })`, sin `onError` ni avisos (los da la fila), como `useEntrarAlAula`.
  - `useReproduccionEnVuelo(ruta)`: `{ enVuelo, sigueEnVuelo }` sobre la caché de mutaciones filtrada por la clave y la ruta (la forma de `useEntradaEnVuelo`).
  - `renovarGrabacionesTrasLaReproduccion(queryClient, claseId, error)` (función, como `renovarProximasTrasLaEntrada`): si `renuevaLasGrabaciones(error)`, `invalidateQueries({ queryKey: claveGrabacionesDeClase(claseId) }, { cancelRefetch: false })`.
- **`components/bloque-de-grabaciones.tsx` (`BloqueDeGrabaciones`, nuevo), con la forma de `BloqueDeRecursos`:** una `section` (`aria-labelledby` de su `h2`) con el `h2` «Grabaciones» (GR-01, `tabIndex={-1}`, `text-h2`) fuera de tarjeta, como los dos bloques de Recursos, y debajo, según `estadoDeLasGrabaciones`: `"cargando"`, `<Cargando texto={GR-03} />`; `"error"`, una `Card` con la nota en línea (`<p>` en `--text-small` y `--muted-foreground`, **sin `role="alert"` ni aviso**, como G-03 de 01g1; texto `mensajeDeConsultaDeGrabaciones(error)`); `"vacio"`, `<Card><EstadoVacio titulo={GR-02} /></Card>`; `"datos"`, una `Card` con la `ul` (divisores de 1 px en `--border`, §7.25) de `FilaDeGrabacion` con `key={`${claseId}:${grabacion.id}`}` (la misma grabación está en dos clases con 01e; CLAUDE.md › Componentes) y, si `hasNextPage`, «Ver más grabaciones» (GR-06, `outline`, `enEspera={grabaciones.isFetching}`, `fetchNextPage({ cancelRefetch: false })`, `ref` de `useFocoAlCargarMas`). Las filas salen de `unirPaginasSinRepetidas(data.pages.map((pagina) => pagina.grabaciones))` (se queda la primera aparición de cada `id`). Llama a `useRecargarAlPulsarLaSeccion(grabaciones)`, `useMarcarViejaSiQuedoEnError(claveGrabacionesDeClase(claseId))` y `useAvisoDeRecargaFallida(errorUpdateCount, estado === "datos" && !errorQueRedirigeElCliente(error), TEXTOS_RECURSOS.recargaFallida, claseId, ID_DEL_AVISO_DE_RECARGA_DE_RECURSOS)`, con `estado = estadoDeLasGrabaciones(...)` **(corregido tras la observación (ii) del programador: el aviso sale solo si las filas siguen a la vista, de la misma función que decide la nota; así nunca salen la nota y el aviso a la vez, también ante un `VALIDACION` fuera de contrato como `limite`)**: **el mismo aviso y el mismo id que los bloques de Recursos** (§7.30: se ve uno a la vez). El foco, en §E-01g2.2.
- **`components/fila-de-grabacion.tsx` (`FilaDeGrabacion`, nuevo):** `<li data-grabacion-id={id} tabIndex={-1}>` con, arriba, el título en `h3` (`text-body font-bold wrap-anywhere`; no `text-h3`: la fila es densa como §7.35) y debajo GR-07 (`text-small text-muted-foreground`); a la derecha (debajo a 360 px) un solo botón `outline`, `size="sm"`, que dice «Ver grabación» (GR-09) o, abierto, «Ocultar grabación» (GR-10), con el título oculto (`<span className="sr-only">`), `aria-expanded` y `aria-controls` del reproductor cuando existe, y `enEspera={reproduccionEnVuelo.enVuelo}` (`const reproduccionEnVuelo = useReproduccionEnVuelo(ruta)`, con `ruta = rutaDeReproduccion(claseId, grabacion.id)`; `const reproducir = useReproducirGrabacion()`; `const montado = useMontado()`). Estado local: `abierta: ReproduccionAbierta | null`. **«Ver grabación» (`handleVer`, manejador con nombre):** `if (pidiendoRef.current || reproduccionEnVuelo.sigueEnVuelo()) return`; toma la ref; `try { const { reproduccion } = await reproducir.mutateAsync(ruta); if (!montado.current) return; setAbierta({ ...reproduccion, inicioEn: 0, seguir: false, renovada: false }) } catch (error) { renovarGrabacionesTrasLaReproduccion(queryClient, claseId, error); if (!montado.current) return; const mensaje = mensajeDeReproduccion(error); if (mensaje !== null) toast.error(mensaje) } finally { pidiendoRef.current = false; reproducir.reset() }`. **«Ocultar grabación»:** `setAbierta(null)` (no pide nada; el foco se queda en el botón). **La renovación del video (`handleRenovar(segundo, seguia)`, DH-09 a, solo `tipo: "video"`):** si `abierta.renovada` y el video no llegó a reproducirse desde esa renovación, es el segundo fallo seguido: `setAbierta(null)`, un aviso GR-14 y, si el foco se perdió, al botón; si no, la misma guarda y otra `mutateAsync(ruta)` y `setAbierta({ ...nueva, inicioEn: segundo, seguir: seguia, renovada: true })`; si la respuesta es `tipo: "reproductor"`, se pinta el `iframe` sin retomar el segundo; si falla, el mismo `catch` que «Ver grabación» y `setAbierta(null)`.
- **`components/reproductor-de-grabacion.tsx` (`ReproductorDeGrabacion`, nuevo; Props `{ id, titulo, reproduccion: ReproduccionAbierta, alFallarElVideo, alReproducir }`):** con `tipo: "reproductor"`, un contenedor `aspect-video w-full overflow-hidden rounded-row border border-border` con el `<iframe src={reproduccion.url} title={GR-11(titulo)} sandbox allow allowFullScreen referrerPolicy loading className="size-full" />` (los atributos de `ATRIBUTOS_DEL_REPRODUCTOR`, sin `allow-popups` ni `allow-downloads`), y **siempre debajo, sin condición**, GR-12 (`text-small text-muted-foreground`) y `<a href={reproduccion.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "link", size: "enlace" })}>` con GR-13, el icono `ExternalLink` (`aria-hidden`) y el título oculto. **Es el único `_blank` nuevo** (C-39). Con `tipo: "video"` (DH-33 a), `<video src={reproduccion.url} controls preload="metadata" aria-label={GR-16(titulo)} className="aspect-video w-full rounded-row border border-border">`, sin aviso ni enlace (la URL prefirmada vence en 5 minutos); `onLoadedMetadata` lleva `currentTime` a `inicioEn` y, si `seguir`, llama a `play()` (si el navegador la rechaza, queda en pausa en ese segundo, sin aviso); `onPlaying` llama a `alReproducir` (la fila marca que la renovación ya sirvió); `onError` llama a `alFallarElVideo(elemento.currentTime, !elemento.paused)`. Sin `<track>`: las grabaciones no traen subtítulos (riesgo R-27).
- **`recursos-view.tsx`:** `RecursosDeLaClase` pinta `<BloqueDeGrabaciones claseId={claseId} />` después de los dos `BloqueDeRecursos`, sin `key` (la vista se conserva al cambiar de clase, Forma B de CH6-A30; lo abierto vive en las filas, que sí llevan la clase en su `key`). Nada más cambia en la vista; `<FormularioRecurso key={claseId}` y la `key` de las secciones siguen literales (CH6-A30 (b)).
- **La URL no se guarda (decisión del humano, 2026-11-30; R-25):** la ruta 14 es una **mutación** (`POST`), no una consulta: ninguna URL entra a la caché de consultas. La mutación lleva `gcTime: 0` y la fila la reinicia en su `finally` (`reproducir.reset()`), así sale de la caché de mutaciones en cuanto la fila guardó la respuesta en su estado. **No se usa `sacarDeLaCacheAlAsentar`:** quita todas las mutaciones de la clave, también la de otra fila que sigue en vuelo, y esa fila perdería la guarda de `useReproduccionEnVuelo`. La URL vive solo en el estado de la fila mientras el reproductor está abierto: «Ocultar grabación», desmontar la fila (otra sección, otra clase, la fila que sale) o cerrar la pestaña la descartan; volver a abrir pide otra con un `POST` nuevo. Nunca en `localStorage` ni `sessionStorage`, nunca en un aviso, un `title` ni un `aria-*` (VIVO-1F27 (e) lo vigila en todo `src/`), nunca en un log. **Dos grabaciones abiertas (DH-38 a):** cada fila tiene su estado, su `POST` y su guarda por ruta; abrir una no cierra la otra. **`expiraEn` con el reproductor abierto (rama `video`):** no se mira el reloj: cuando la URL vence, la siguiente petición de rango del navegador falla, el `<video>` dispara `error` y la fila renueva (arriba). Con el `iframe` no hay vencimiento.
- **«Clases en vivo» (`features/envivo/en-vivo-view.tsx` y `data.ts`; §E6.B.11):** en la `Card` de arriba, después de la nota del aula, para las tres perspectivas y también en una clase archivada, un `<p className="text-small text-muted-foreground">` con GR-17 «Las grabaciones de esta clase están en Recursos.» y, debajo, un `Link` (`buttonVariants({ variant: "link", size: "enlace" })`) GR-18 «Ir a Recursos» a `${baseDeClase(perspectivaDeRuta(pathname), claseId)}/recursos`. Sin `target` ni `rel` (VIVO-1F27 (c)). Los dos textos en `TEXTOS_EN_VIVO` (`notaDeGrabaciones`, `irARecursos`). De paso (fila de `ESTADO.md` §3): en `features/envivo/data.ts`, el comentario «Los campos que pinta el formulario de una sala.» pasa de encima de `ORDEN_DE_LOS_CAMPOS_DE_LA_SALA` a encima de `CAMPOS_PINTADOS_DE_LA_SALA`, sin cambiar ningún valor.
- **`descargable` y `provisional` no se pintan en 01g2:** «Descargar» llega con la subentrega del adaptador del MP4 (DH-34 a: la ruta de descarga todavía no existe) y la marca «Provisional» no se muestra (DH-35 a).

### §E-01g2.2. Errores, matriz, foco y frases de recuperación
**Un solo aviso por fallo; nada del servidor llega en crudo.** La lista usa `mensajeDeConsultaDeGrabaciones` y la reproducción `mensajeDeReproduccion` (envoltorios de `lib/errores-de-api.ts`; los dos recorren `ENTRADAS_FUERA_DE_CONTRATO` en VIVO-1G2-16). Los códigos de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` nunca avisan ni pintan texto propio: `apiClient` ya saca a la persona (lo que ve es esa pantalla). Un `409 CLASE_ARCHIVADA` de la lista o de la reproducción también marca viejo el detalle de la clase por `useDetalleViejoAnteClaseArchivada` (ya escucha las dos cachés): no se agrega nada.

**Matriz de 01g2** (el primer resumen del programador la trae completa, con el archivo y el título del caso de cada celda, y el manager la contrasta; "D" = un código que redirige):

| Disparador | Reemplaza (nota en el bloque, sin aviso) | D | 404 / 409 / 403 / 400 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| Lista, primera carga | GR-04 (5xx, red, un `VALIDACION` que no es de un cursor ni de `claseId`); `sinAcceso` (`403 SIN_ACCESO_A_LA_CLASE` o `VALIDACION` de `claseId`); el texto de la clase archivada (`409 CLASE_ARCHIVADA`, alumno) | sin nota ni aviso (`"cargando"`) | ídem | GR-04 | una petición; con los bloques de Recursos, cada uno la suya | — ; al salir en error, la consulta queda vieja |
| Lista, recarga con filas (`staleTime`, pulsar «Recursos», la invalidación por un `404`) | `SIN_ACCESO`, `VALIDACION` de `claseId` o `CLASE_ARCHIVADA`: la nota en lugar de las filas, sin aviso; otro error que no es de la red ni del servidor (un `VALIDACION` fuera de contrato): GR-04, sin aviso | las filas siguen, sin aviso (T-40 de 01g1) | ídem | las filas siguen y **un** aviso «No pudimos actualizar Recursos. Mostramos la última versión que tenemos.» con `ID_DEL_AVISO_DE_RECARGA_DE_RECURSOS` (uno a la vista aunque fallen también los bloques de recursos) | `cancelRefetch: false`: no se duplica ni se cancela | sin aviso |
| «Ver más grabaciones» | `400` del cursor (`cursor` o `cursorGrabadaEn`): GR-05 en lugar de la lista, sin «Ver más» | sin aviso; las filas siguen | — | las filas siguen, el mismo aviso y «Ver más» a la vista para repetir | `enEspera={isFetching}` y `cancelRefetch: false`: una petición | — |
| «Ver grabación» (`POST` de la ruta 14) | — | sin aviso; el botón sale de la espera | `404 GRABACION_NO_ENCONTRADA` o `VALIDACION` de `grabacionId`: aviso «Esa grabación ya no existe.», la lista se pide otra vez (una vez) y la fila sale; `409 GRABACION_NO_DISPONIBLE`: aviso D-01 y la fila se queda; `409 CLASE_ARCHIVADA`: aviso con el texto de la clase archivada; `403 SIN_ACCESO_A_LA_CLASE`: aviso `sinAcceso` (sin recargar: la siguiente lectura de la clase lo decide) | `503 ENVIVO_NO_DISPONIBLE`: GR-15; `503 ALMACEN_*`: el texto de archivos ya aprobado; otro 5xx o red: GR-14 | la guarda con ref y la caché de mutaciones por ruta: una petición por fila, también con la fila montada de nuevo; dos filas, dos peticiones independientes | sin aviso ni reproductor; un `404` igual marca vieja la lista (al volver se pide) |
| Renovación del video (rama `video`, DH-09 a) | — | sin aviso; el reproductor se cierra | los mismos avisos que «Ver grabación», y el reproductor se cierra; con `404`, además la fila sale | el mismo aviso, y el reproductor se cierra | una renovación a la vez (la misma guarda) | no pide nada (el `<video>` ya no existe) |
| El `<video>` falla dos veces seguidas sin llegar a reproducirse | — | — | — | aviso GR-14; el reproductor se cierra; «Ver grabación» vuelve | — | — |
| «Abrir en otra pestaña» | sin petición: el navegador abre la URL del reproductor | — | — | — | — | — |

**Las cuatro combinaciones de fallo de una recarga de Recursos** (la vista recarga a la vez las listas de temas de los dos bloques, sus secciones y las grabaciones): falla solo una lectura de recursos, solo las grabaciones, las dos, o ninguna. Con filas a la vista en las dos, se ve **un** aviso en las tres primeras (el id compartido) y ninguno en la cuarta (VIVO-1G2-13).

**El foco cuando un control desaparece (nunca a `<body>`):**
- **Una fila sale** (la invalidación tras un `404`, o una recarga que ya no la trae porque el administrador la borró): si el foco estaba en la fila (su botón, el `iframe`, el enlace, el `<video>`), va al «Ver grabación» de la fila vecina (la siguiente o, si era la última, la anterior) y, sin vecinas, al `h2` «Grabaciones». `BloqueDeGrabaciones` recuerda la fila con `useFilaEnFoco("data-grabacion-id")` y resuelve con `vecinaDeFila` y `focoPerdido`, como `SeccionDeRecursos`. **El `iframe`:** el foco dentro de un `iframe` de otro origen puede no disparar `focusin` en la página; por eso el bloque registra además, en un efecto, `blur` de `window`: si `document.activeElement` es un `iframe` dentro de `[data-grabacion-id]`, anota esa fila. Al volver el foco a la página, `focusin` sobrescribe la marca como siempre.
- **El bloque se reemplaza por la nota** (`SIN_ACCESO`, el cursor vencido) con el foco dentro: al `h2`.
- **El reproductor se cierra** («Ocultar grabación»: el foco se queda en el botón; el doble fallo del video o una renovación fallida con el foco dentro del `<video>`): al botón de su fila.
- **Cambio de clase** (la vista de Recursos se conserva; las filas, con la clase en su `key`, se montan de nuevo) con el foco dentro del bloque: al `h2`, como `BloqueDeRecursos`.
- **«Ver más grabaciones»:** `useFocoAlCargarMas` lleva el foco a la primera fila nueva (`[data-grabacion-id]`, `tabIndex={-1}`) o, sin filas nuevas, al `h2`.
- **La clase pasa a solo lectura:** el bloque no tiene controles de escritura; para el maestro y el administrador nada desaparece. El alumno recibe `CLASE_ARCHIVADA` y `ClaseLayout` decide (§7.32).
- **Avisos excluidos** (los que redirigen): la persona ve la pantalla a la que la llevó `apiClient`.

**Frases de recuperación**, un caso por camino con `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx` (`caminos-01g2.test.tsx`, VIVO-1G2-14); en cada uno, la acción vuelve a pedir lo prometido, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece:
1. **GR-04** («No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo.») y la nota `sinAcceso` del bloque: (a) pulsar «Recursos» estando en ella (otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a «Avisos» y regresar antes de 30 s (`useMarcarViejaSiQuedoEnError`); (c) saltar a «Recursos» de otra clase y volver (la consulta de la primera clase quedó vieja al salir); (d) atrás y adelante del historial.
2. **GR-05** («Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.»): los mismos cuatro caminos; la lista vuelve desde la primera página (la recarga de una consulta infinita recalcula cada página con `getNextPageParam`, así que el cursor viejo no se repite) y «Ver más» reaparece si hay más.
3. **GR-14 y GR-15** («… Inténtalo de nuevo.», «… Inténtalo de nuevo en unos minutos.») y el texto de archivos («… Inténtalo más tarde.»): (a) repetir «Ver grabación» en la misma fila: otro `POST`, nunca una URL guardada; (b) ir a otra sección, volver y pulsar «Ver grabación»; (c) en la rama `video`, tras el cierre por el doble fallo, «Ver grabación» otra vez.
4. **GR-12** («Si el reproductor no carga, ábrelo en otra pestaña.»): su único camino es «Abrir en otra pestaña»; el caso afirma que el enlace está a la vista con el reproductor, que su `href` es la URL que dio la ruta 14 y que lleva `target="_blank"` y `rel="noopener noreferrer"`. Que el reproductor cargue en la otra pestaña no lo puede ver una prueba: es el punto 3 de la comprobación humana.
5. **D-01** («No pudimos abrir esta grabación: el proveedor ya no la tiene.») y «Esa grabación ya no existe.»: no piden una acción; el caso afirma el texto.
- **`VALIDACION` fuera de contrato:** no hay formulario nuevo (la ruta 14 no lleva cuerpo). Las dos funciones de traducción recorren `ENTRADAS_FUERA_DE_CONTRATO` (un texto legible, nunca vacío; `null` solo ante los tres que redirigen), con los `VALIDACION` de los ids y de los cursores (VIVO-1G2-16).

### §E-01g2.3. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**"Se toca": 25 archivos (22 en la enmienda; el 23, `errores-ch3.test.ts`, por la PARADA del programador del 2026-11-30; el 24, `src/test/textos-sueltos-en-jsx.ts`, y el 25, C-41, por T-46 de la ronda 1 y M-01 del manager; el `lib/cuerpos-de-tipos-de-prueba.ts` de la primera corrección sale). No se parte.** Por `rg -n "recursos|RecursosView|inesperadas|_blank|enEspera=|ESPERADOS|grabaci" frontend/src --glob '!**/.env' --glob '!**/.env.*'`, cruzado con las pruebas que montan Recursos (`rg -l -g "*.test.{ts,tsx}" "RecursosView|/recursos[\"\`']|recursos\`|recursos\"\)" frontend/src`: 34 archivos de prueba) y con las que afirman `inesperadas` vacío (`rg -n "expect\((estado\.)?inesperadas" frontend/src`). **(PARADA del programador)** Ese grep no buscaba las pruebas que fijan el conjunto exacto de claves de un objeto que 01g2 cambia; el repaso de §E-01g2.4 (1) las busca. 11 de producción, 4 pruebas nuevas, 3 de la lista cerrada, 5 C-n del tester (C-37 a C-41), `docs/DESIGN.md` y el archivo de `src/test/` que solo importan pruebas (24).
1. `frontend/src/services/envivoService.ts` (las tres claves)
2. `frontend/src/features/clases/types.ts`
3. `frontend/src/features/clases/data.ts`
4. `frontend/src/features/clases/lib.ts`
5. `frontend/src/features/clases/hooks.ts`
6. `frontend/src/features/clases/components/bloque-de-grabaciones.tsx` (nuevo)
7. `frontend/src/features/clases/components/fila-de-grabacion.tsx` (nuevo)
8. `frontend/src/features/clases/components/reproductor-de-grabacion.tsx` (nuevo)
9. `frontend/src/features/clases/recursos-view.tsx`
10. `frontend/src/features/envivo/en-vivo-view.tsx` (la nota y el enlace)
11. `frontend/src/features/envivo/data.ts` (GR-17, GR-18 y el comentario movido)
12. `frontend/src/features/clases/grabaciones-01g2.test.tsx` (nuevo)
13. `frontend/src/features/clases/reproductor-01g2.test.tsx` (nuevo)
14. `frontend/src/features/clases/caminos-01g2.test.tsx` (nuevo)
15. `frontend/src/features/clases/traduccion-01g2.test.ts` (nuevo)
16. `frontend/src/features/clases/recursos-03d.test.tsx` (**lista cerrada**: su servidor doble anota en `estado.inesperadas` toda ruta sin respuesta y CL3-D01 lo afirma vacío en la línea 494; el `GET …/grabaciones` nuevo caería ahí. **El cambio exacto:** en `crearServidor`, después de la rama de `${API}/recursos` (líneas 251-264), la rama `if (url.pathname === `${API}/grabaciones` && metodo === "GET") { return respuestaJson(200, { grabaciones: [], siguienteCursor: null, siguienteCursorGrabadaEn: null }) }`, formateada por Prettier, con el comentario «// ENVIVO-01g2 (§E-01g2.3): «Recursos» pide además las grabaciones de la clase (ruta 13); el doble responde la lista vacía.». **No se toca** ninguna aserción)
17. `frontend/src/features/envivo/estatico-01f.test.ts` (**lista cerrada**, la fila de `ESTADO.md` §3 de 01h2: VIVO-1F27 (b) leía como texto de JSX lo que queda entre el `>` de `=> void` y el `<` de `RefObject<…>` dentro de una interfaz de Props). **(Corregido por T-46, ronda 1 de 01g2.)** La primera versión, una expresión regular (`^(?:export\s+)?interface\s+\w+[^{\n]*\{[\s\S]*?^\}`), vaciaba desde `interface X {` hasta la primera línea que empieza con `}`: con una interfaz de una sola línea o con la llave de cierre sangrada, esa `}` era la del componente siguiente y su JSX dejaba de revisarse. **(Segunda corrección, por M-01 del manager, `revision.md`, "Verificación de la corrección por T-46 y arbitraje de C-41": remedio (a).)** La función de llaves de la primera corrección también tomaba por declaración el `type` de `import { …, type FormEvent } from "react"`, que existe hoy en seis de los archivos revisados, y no era proporcionada. **La regla deja de vaciar nada: lee los textos del JSX con el analizador de TypeScript**, como `features/clases/estatico-r1.ataque.test.ts` (`typescript` ya es dependencia de desarrollo; ninguna dependencia nueva). Las interfaces, los `type`, los imports, las cadenas y los genéricos nunca son nodos `JsxText`. Sale el módulo `lib/cuerpos-de-tipos-de-prueba.ts`. La función vive en `frontend/src/test/textos-sueltos-en-jsx.ts` (número 24), porque la usan esta prueba y el ataque del tester (C-41). **El cambio exacto en este archivo:**
    - (i) Salen `sinInterfaces` y `textosSueltosEnJsx` (sus definiciones locales y sus comentarios). `sinComentarios` se queda: la usan las otras reglas.
    - (ii) Entra `import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"`, en su grupo de imports, con el comentario «// ENVIVO-01g2 (§E-01g2.3, T-46 y M-01): los textos sueltos del JSX los da el analizador de TypeScript (los nodos JsxText con alguna letra); una interfaz, un type o un import nunca lo son.».
    - (iii) En (b), `enJsx` pasa a ser `DE_01F.filter(([ruta]) => ruta.endsWith(".tsx")).flatMap(([ruta, texto]) => textosSueltosEnJsx(ruta, texto).map((textoSuelto) => `${ruta}: ${textoSuelto}`))`. La llamada `textosSueltosEnJsx(ruta, texto)` se escribe así, en una sola pieza (C-41 la busca). La regla de los atributos de (b) y su `sinComentarios` no cambian. El título de (b) no cambia.
    - (iv) El caso «VIVO-1F27 (b, control)» pasa a un `it.each` con los casos de abajo, cada uno con `textosSueltosEnJsx("ejemplo.tsx", ejemplo)`.
    - `ESPERADOS`, la precondición y las demás aserciones **no cambian**: el archivo nuevo vive en `src/test/`, fuera de `DE_01F`.

    **Qué cuenta como texto suelto, y qué cambia frente a la expresión de hoy:**
    - Cuenta un nodo `JsxText` cuyo texto tiene al menos una letra (`/\p{L}/u`, el mismo criterio de letra de hoy), con sus blancos de los extremos quitados.
    - **Deja de ver** solo lo que no era texto de JSX: lo que la expresión tomaba entre un `>` y un `<` del código, como la flecha y un genérico en una interfaz (los falsos positivos de 01h y 01h2), una comparación (`a > b && c < d`) o un tipo genérico. Ningún texto real del JSX deja de verse: todo texto entre dos etiquetas es un `JsxText`.
    - **Ve además** dos formas de texto real que la expresión no veía, porque cortaba en `{`, `}`, `(`, `)`, `=` y `;`: el texto junto a una expresión (`<p>Hola {nombre}</p>` da «Hola») y el texto con paréntesis o signos (`<p>Ver (2)</p>`). Ve también una línea que empieza con `//` dentro de un elemento, que en JSX se pinta tal cual (antes la borraba `sinComentarios`).
    - **No ve, igual que hoy:** una cadena dentro de una expresión (`{"texto"}`) y los comentarios `{/* … */}`; los textos de los atributos los sigue viendo la otra regla de (b).
    - **En los archivos reales:** la expresión de hoy no encuentra nada en los 20 de `DE_01F`, y se espera lo mismo de la regla nueva: los textos de `features/envivo` y `components/en-vivo` salen de `data.ts`, y lo único escrito suelto que encontré es `{" "}` (sin letras). No lo pude correr. **Si la regla nueva encuentra algún texto en un archivo real, es un texto suelto que la expresión no veía: PARADA del programador**, con la lista, antes de cambiar código de producción o la prueba.

    **Casos de control.** Del 1 al 6, cada ejemplo termina con un componente que devuelve, en varias líneas, `<div>` / `  <p>Texto suelto</p>` / `</div>`: así hay nodos `JsxText` de solo blancos entre las etiquetas, y la mutación del filtro de letras se nota. Esperan `["Texto suelto"]` salvo donde se indica:
    1. La forma del proyecto: una interfaz de varias líneas con `alCambiar: (valor: string) => void` y `tituloRef: RefObject<HTMLHeadingElement | null>` (el de hoy).
    2. Una interfaz en una sola línea: `interface EjemploProps { titulo: string }` (T-46, del tester).
    3. La llave de cierre sangrada: `interface EjemploProps {` / `  titulo: string` / `  }` (T-46, del tester).
    4. Los imports y exports de solo tipo (M-01): `import { useState, type ReactNode } from "react"`, `import type { RefObject } from "react"` y `export { type EjemploProps }`.
    5. Un `type … = {…}` (la observación del tester): `type EjemploProps = { alCambiar: (valor: string) => void; ref: RefObject<HTMLElement | null> }`.
    6. Un genérico con `=> void` y una comparación en el código: `function Ejemplo<T>({ elegir }: { elegir: (valor: T) => void }) {` / `  const mayor = 2 > 1 && 1 < 2` / `  return <p>Texto suelto</p>` / `}`.
    7. Lo que la regla nueva ve de más: `<p>Hola {nombre}</p>` da `["Hola"]`.
    8. Lo que no ve, igual que hoy: `<p>{"Texto"}</p>` da `[]`.

    **Comprobación por mutación** (real y restaurada; la función vive en "Se toca", número 24):
    - Quitar el filtro de letras hace fallar los casos 1 a 6, por los `JsxText` de solo blancos.
    - Cambiar `ts.ScriptKind.TSX` por `ts.ScriptKind.TS` los hace fallar: sin JSX, no hay `JsxText`.)
18. `frontend/src/features/clases/formularios-ch3-r1.ataque.test.tsx` (**C-37**)
19. `frontend/src/features/clases/formularios-ch3-r2.ataque.test.tsx` (**C-38**)
20. `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx` (**C-39**)
21. `frontend/src/styles/clases-r1.ataque.test.ts` (**C-40**)
22. `docs/DESIGN.md` (§E-01g2.5; lo transcribe el orquestador con la autorización del humano)
23. `frontend/src/features/clases/errores-ch3.test.ts` (**lista cerrada, PARADA del programador del 2026-11-30**: CH3-B01, en la línea 97, afirma que las claves de `MENSAJES_POR_CODIGO_DE_CLASES` son exactamente las de `TEXTOS_FIJOS_DE_SIEMPRE` (líneas 45-62, 13 entradas), y §E-01g2.1 le suma `GRABACION_NO_ENCONTRADA`. **El cambio exacto:** en `TEXTOS_FIJOS_DE_SIEMPRE`, después de la línea (aparece una sola vez en el archivo)
    ```
      RESPUESTA_NO_ENCONTRADA: "Esa respuesta ya no existe.",
    ```
    se agregan, literal:
    ```
      // ENVIVO-01g2 (§E-01g2.3, lista cerrada por la PARADA del programador): la grabación que
      // se abre y ya no existe (404 GRABACION_NO_ENCONTRADA de la ruta 14; texto de §D-3).
      GRABACION_NO_ENCONTRADA: "Esa grabación ya no existe.",
    ```
    El texto ya está aprobado: es el del servidor de `GRABACION_NO_ENCONTRADA` (§D-3, «Ya aprobado» en §E-01d.7), copiado como fijo. **Ninguna aserción cambia**: la de la línea 97 compara las dos listas, y el ciclo de la línea 100 comprueba también que `mensajeDeErrorClases` da ese texto para el código. Si el ancla no aparece exactamente una vez, PARADA)
24. `frontend/src/test/textos-sueltos-en-jsx.ts` (**nuevo, por T-46 y M-01; solo lo importan pruebas**). Reemplaza a `lib/cuerpos-de-tipos-de-prueba.ts`, que sale de "Se toca".
    - **Por qué hace falta un archivo compartido:** dos pruebas corren la misma regla, `estatico-01f.test.ts` (número 17) y el ataque del tester (C-41, número 25).
      - Una prueba no puede importar de otro archivo de prueba sin registrar también sus casos.
      - Copiar la regla en el ataque es lo que el ataque debe evitar.
      - Comprobarla solo «por su efecto» no alcanza: la regla se aplica a los archivos reales de `DE_01F`, y el ataque no puede poner ahí sus ejemplos sin crear archivos de producción.
    - **Por qué en `src/test/`:** ahí vive `src/test/setup.ts`, el apoyo de las pruebas. No es código de la aplicación (`lib/`) y queda fuera de `DE_01F`. Ninguna prueba enumera esa carpeta (`rg "/src/test/|test/setup" frontend/src` no da nada).
    - **El archivo, literal:**
      ```
      import ts from "typescript"

      // ENVIVO-01g2 (§E-01g2.3, T-46 y M-01): solo lo importan pruebas (VIVO-1F27 (b) de
      // estatico-01f.test.ts y su ataque). Los textos sueltos de un archivo .tsx: los nodos JsxText
      // con alguna letra, sin los blancos de los extremos. Una interfaz, un type, un import, una cadena
      // o un genérico nunca son JsxText.
      export const textosSueltosEnJsx = (ruta: string, texto: string): string[] => {
        const archivo = ts.createSourceFile(ruta, texto, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
        const textos: string[] = []
        const visitar = (nodo: ts.Node): void => {
          if (ts.isJsxText(nodo) && /\p{L}/u.test(nodo.text)) textos.push(nodo.text.trim())
          ts.forEachChild(nodo, visitar)
        }
        visitar(archivo)
        return textos
      }
      ```
      Prettier puede partir la línea de `createSourceFile`, como en `estatico-r1.ataque.test.ts`; se acepta su forma.
    - **Frente a las pruebas que leen todo `src/` como producción** (las 34 con `import.meta.glob("/src/**/*.{ts,tsx}")`, que el manager ya contrastó), el archivo no nombra:
      - ni `fetch(` ni `_blank`, tampoco en comentarios (`entregas-01d-r1`);
      - ningún `-[` (`components/layout/estatico-r1`);
      - ni `url`, `window.open(`, mutaciones, `.message` ni la expresión de ruta.
      - No importa de `features/`.
    - Otro caso nuevo en `estatico-01f.test.ts`, «VIVO-1F27 (b, control): src/test/textos-sueltos-en-jsx.ts solo lo importan pruebas»: ningún archivo de producción de `src/` salvo él mismo nombra `textos-sueltos-en-jsx` (como CAL2-B15 con el lector de xlsx).
25. `frontend/src/features/envivo/estatico-01g2-r1.ataque.test.ts` (**C-41**)

**"No se toca"** (base `2d0cb34`): todo `backend/`, `shared/`, `infra/`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE-ESSENTIALS.md`, `docs/ARCHITECTURE.md` y `docs/PRD.md`; en `frontend/src`, todo lo que no está arriba, en particular `components/en-vivo/` (los cuatro archivos), `components/foco/`, `components/seccion/`, `components/clase/`, `components/ui/`, `lib/` (también `lib/errores-de-api.ts`, `lib/unir-paginas.ts` y `lib/cache-de-mutaciones.ts`), `src/test/` salvo el archivo nuevo número 24, `services/apiClient.ts`, `app/` (`router.tsx` y `providers.tsx`), `features/clases/components/seccion-de-recursos.tsx` y `elemento-de-recurso.tsx`, los componentes y las demás vistas de `features/envivo`, y toda prueba existente salvo las ocho de arriba (tres de la lista cerrada y los cinco C-n). **Una prueba normal no inventariada que quede en rojo después de implementar: PARADA** del programador, con el archivo, el caso y por qué falla.

**C-n (los aplica el tester):**
- **C-37, ronda 0** (texto fijo): `features/clases/formularios-ch3-r1.ataque.test.tsx`, en `respuestaNormal`. Ancla (aparece una vez):
  ```
    if (pathname === `${RUTA_CLASE}/recursos`) {
      return respuestaJson(200, { recursos: [], siguienteCursor: null })
    }
  ```
  Debajo de esas tres líneas se agregan, literal:
  ```
    // ENVIVO-01g2 ronda 0 (C-37, §E-01g2.3): «Recursos» pide además las grabaciones de la clase
    // (ruta 13); el doble responde la lista vacía. Ninguna aserción cambia. Sigue protegiendo lo mismo:
    // un solo mensaje legible en los formularios, sin peticiones que el doble no conozca.
    if (pathname === `${RUTA_CLASE}/grabaciones`) {
      return respuestaJson(200, {
        grabaciones: [],
        siguienteCursor: null,
        siguienteCursorGrabadaEn: null,
      })
    }
  ```
  Motivo: el caso de `…/recursos` del `it.each` de la línea 454 afirma `inesperadas` vacío (línea 489).
- **C-38, ronda 0** (texto fijo): `features/clases/formularios-ch3-r2.ataque.test.tsx`, en `respuestaNormal`, debajo del mismo ancla de tres líneas (líneas 118-120, una vez en el archivo), las mismas diez líneas con «C-38» en lugar de «C-37». Motivo: el caso de `…/recursos` (línea 310) pasa por los `it.each` que afirman `inesperadas` vacío (líneas 656, 740 y 928).
- **C-39, ronda 0** (texto fijo): `features/tareas/entregas-01d-r1.ataque.test.tsx:896-921`.
  - El título del caso cambia de «fetch( solo en services/apiClient.ts y services/almacenService.ts; _blank solo en lista-de-enlaces.tsx y en components/en-vivo/lib.ts, que anula opener, en todo src/» a «fetch( solo en services/apiClient.ts y services/almacenService.ts; _blank solo en lista-de-enlaces.tsx, en reproductor-de-grabacion.tsx (con rel noopener noreferrer) y en components/en-vivo/lib.ts, que anula opener, en todo src/» (el título actual aparece una vez).
  - La lista ordenada de la línea 915 suma `"/src/features/clases/components/reproductor-de-grabacion.tsx",` entre `"/src/components/en-vivo/lib.ts",` y `"/src/features/tareas/components/lista-de-enlaces.tsx",`.
  - Después de la última aserción (`expect(pestanaDelAula).toMatch(/\.opener = null/)`), se agregan: `const reproductor = fuentes["/src/features/clases/components/reproductor-de-grabacion.tsx"] ?? ""`, `expect(reproductor.match(/_blank/g), "un solo _blank en el reproductor").toHaveLength(1)` y `expect(reproductor).toMatch(/target="_blank"\s+rel="noopener noreferrer"/)`.
  - Al comentario de C-26 (líneas 905-909) se le suma: «ENVIVO-01g2 ronda 0 (C-39, §E-01g2.1): el enlace «Abrir en otra pestaña» del reproductor de una grabación abre la URL del reproductor del proveedor con target="_blank" y rel="noopener noreferrer" en el mismo elemento (el aviso de §E-01d.4). Sigue protegiendo lo mismo: cada apertura de una ventana nueva está en esta lista revisada, con el opener cortado.».
  - Ninguna otra aserción cambia. Con el ancla de `target` antes de `rel`, el programador escribe los atributos en ese orden: `href`, `target`, `rel`, `className`.
- **C-40, ronda 0 bis** (la cifra la da el código): `styles/clases-r1.ataque.test.ts`, V-06 (líneas 238-467).
  - El título pasa de «… 110 enEspera» a «… 112 enEspera», y `expect(usos).toHaveLength(110)` a `toHaveLength(112)`.
  - En `fijos`, después de las entradas de ENVIVO-01h (línea 438), se agregan `"/src/features/clases/components/bloque-de-grabaciones.tsx": 1,` («Ver más grabaciones»), `"/src/features/clases/components/fila-de-grabacion.tsx": 1,` («Ver grabación», un solo botón con «Ocultar grabación») y `"/src/features/clases/components/reproductor-de-grabacion.tsx": 0,`, con el comentario «// ENVIVO-01g2 ronda 0 bis (C-40, §E-01g2.3): «Grabaciones» de Recursos.».
  - Al comentario largo de arriba (línea 237) se le suma: «ENVIVO-01g2 ronda 0 bis (C-40, §E-01g2.3): de 110 a 112 enEspera=. Entran features/clases/components/bloque-de-grabaciones.tsx (1: «Ver más grabaciones») y fila-de-grabacion.tsx (1: «Ver grabación» u «Ocultar grabación», un solo botón), y reproductor-de-grabacion.tsx (0). Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con espera cambien solo con el plan.».
  - Si el código no da 112 con ese reparto, PARADA del tester: no se ajusta la cifra.
- **C-41 (por T-46; texto fijo; lo aplica el tester antes de la corrección del programador, con el arbitraje del manager):** `features/envivo/estatico-01g2-r1.ataque.test.ts`, el archivo del tester de la ronda 1. **(Reescrito por M-01 del manager: remedio (a); contra el archivo actual, SHA-256 `64c5b9fe…5324`.)** Su caso ATQ-1G2-04 saca la expresión de la fuente de `estatico-01f.test.ts` (busca la línea con `texto.replace(/^(?:export` y su literal `/…/flags`). Con la regla corregida esa línea deja de existir y la precondición lanzaría «Precondición: la expresión de sinInterfaces». **El caso ya no puede leer la regla de la fuente**: ahora es una función que recorre nodos, y no se reconstruye desde su texto. Por eso pasa a correr la misma función de la regla, importada de `src/test/textos-sueltos-en-jsx.ts` (número 24), sin copiarla. Una precondición comprueba que `estatico-01f.test.ts` la usa.
  - Los tres casos (sus títulos, ejemplos y aserciones) **no cambian**.
  - Hasta que exista el archivo de `src/test/`, el ataque falla al importar (esperado).
  - Con la corrección pasan los tres: la interfaz de una línea, la de llave sangrada y la del control no son `JsxText`, y «Texto suelto» sí lo es.

  Los cambios:
  - Encima de `import estatico01f from "./estatico-01f.test.ts?raw"` (una vez en el archivo, línea 6) se agrega `import { textosSueltosEnJsx } from "@/test/textos-sueltos-en-jsx"`, seguido de una línea en blanco.
  - La línea 3 del comentario de cabecera, «// la sigue. La expresión se lee de la fuente de la prueba, no se copia.», pasa a «// la sigue. Desde C-41, los casos corren la función real de la regla, importada de src/test/.».
  - Se reemplaza un solo bloque, de la línea 9 a la 25. Empieza en «  // La expresión de sinInterfaces de features/envivo/estatico-01f.test.ts, leída de su fuente: vacía» y termina en el cierre de `textosSueltos` (líneas 22-25, «  const textosSueltos = (texto: string) =>» … «    )»); en medio quedan `extraer` y `sinInterfaces`. El reemplazo, literal:
    ```
      // ENVIVO-01g2, C-41 (§E-01g2.3, T-46 y M-01): la regla de VIVO-1F27 (b) ya no vacía nada ni
      // es una expresión que se pueda leer de la fuente: lee los nodos JsxText con el analizador de
      // TypeScript (textosSueltosEnJsx, de src/test/textos-sueltos-en-jsx.ts). Estos casos corren esa
      // misma función, y la precondición comprueba que estatico-01f.test.ts la usa. Sigue protegiendo
      // lo mismo: una interfaz no esconde un texto suelto real del JSX que la sigue.
      const textosSueltos = (texto: string) => {
        if (!estatico01f.includes("textosSueltosEnJsx(ruta, texto)")) {
          throw new Error("Precondición: VIVO-1F27 (b) usa textosSueltosEnJsx")
        }
        return textosSueltosEnJsx("ejemplo.tsx", texto)
      }
    ```
  - Los tres `it` quedan igual: siguen llamando a `textosSueltos(…)`.
  - Si un ancla no aparece exactamente una vez, PARADA del tester.
  - El programador escribe en `estatico-01f.test.ts` la llamada `textosSueltosEnJsx(ruta, texto)` en una sola pieza (número 17 (iii)); es una cadena corta y Prettier no la parte.
- **No cambian:** C-22 a C-26 de 01f y C-27 y C-28 de 01g1 (los inicios no montan el bloque); `estado-por-id-estatico-ch6.test.ts` (CH6-A30: `recursos-view.tsx` conserva `<FormularioRecurso key={claseId}` y la `key` de las secciones; el bloque nuevo no es un render prop).

**Vigiladas que aplican a lo nuevo** (además de §D-R0): `features/clases/estatico-r1.ataque` (ningún `?? []` ni ternario anidado en JSX); `features/clases/errores-ch3-r1.ataque:418-468` (ninguna copia de la expresión de ruta ni `.split(":")`; el mensaje del servidor solo se lee en `lib/errores-de-api.ts`); `estatico-ch3-r1:96` (`features/clases/lib.ts` es el único lector de `.message` aprobado del módulo: el bloque, la fila y el reproductor no leen `.message`); `estatico-02c-r1:106` (la perspectiva solo sale de `perspectivaDeRuta`; el bloque no la necesita); `estatico-03c1-r1:78` (`hooks.ts` no declara tipos); `features/tareas/entregas-01d-r1:866` y `ver-mas-01e-r3:296-337` (leen `features/clases/lib.ts` y `hooks.ts`: sin `?? []`, `disabled`, `console.` ni imports de otro módulo de `features`); `refactor-01c-r1:419` (`services/` no importa de `features/`); `traduccion-01g1.test.ts` VIVO-1G15 (`features/clases` no importa de `@/features/envivo`; `textoDeFechaDeLaSesion` sigue definida una sola vez, en `components/en-vivo/lib.ts`); `estatico-01f.test.ts` VIVO-1F27 (a) a (g) sobre `en-vivo-view.tsx` y `data.ts` (textos solo en `data.ts`, sin `target=` ni `rel=`, sin `.url` en el DOM) y (e) en todo `src/` (ninguna `url` en un aviso, un `title` ni un `aria-*`: el `title` del `iframe` es `TEXTOS_GRABACIONES.reproductorDe(titulo)`); (f) (`window.open(` solo en `components/en-vivo/lib.ts`); `lib/guardas-de-doble-clic-estatico.test.ts` CH4-01 a CH4-04 (la guarda con ref en `handleVer` y `handleRenovar`, ningún `mutate` en una flecha en línea, «Ver más» con `cancelRefetch: false`, sin `isFetchingNextPage`); `styles/clases-r1.ataque` V-02 a V-05, V-07 y V-13 (ningún color suelto ni valor arbitrario, ni `rounded-lg`, ni `ring-`, ni vidrio fuera de `Card`, ni texto rojo); `calificaciones/estatico-01d` y `estatico-02b`, y `tareas/tareas-01d-r1:504` (su `_blank` es de sus archivos; el nuevo vive en `features/clases`).

### §E-01g2.4. Los seis inventarios (contra `2d0cb34`)
1. **(PARADA del programador, 2026-11-30) Pruebas que fijan el conjunto exacto de claves, códigos, textos, rutas, campos o exportaciones de un archivo que 01g2 cambia** (`features/clases/{data,lib,types,hooks}.ts`, `features/envivo/data.ts`, `services/envivoService.ts`). Repaso con `rg -n "textosPorCampo|TRADUCCION_DE_ERRORES_CLASES|MENSAJES_POR_CODIGO_DE_CLASES|MENSAJES_ERROR_CLASES_GENERALES|Object\.keys\(" -g "*.test.{ts,tsx}" frontend/src`, `rg -n "(TEXTOS_|TRADUCCION_|MENSAJES_|CODIGOS_|CAMPOS_)\w*\)\.(toEqual|toStrictEqual)\(" -g "*.test.{ts,tsx}" frontend/src`, `rg -n "import \* as" -g "*.test.{ts,tsx}" frontend/src` y `rg -n "ID_INVALIDO|for \(const campo of" frontend/src/features/clases`, uno por uno:
   - `features/clases/errores-ch3.test.ts:97` (CH3-B01, las claves de `MENSAJES_POR_CODIGO_DE_CLASES` iguales a `TEXTOS_FIJOS_DE_SIEMPRE`): **entra** (número 23 de "Se toca").
   - Del mismo archivo **no cambian**: la línea 86 (`CODIGOS_CON_MENSAJE_DEL_SERVIDOR` en 20: 01g2 no suma códigos con mensaje del servidor); las líneas 93-95, 112 y 124-125 (`claseId` → `sinAcceso`; `RUTAS_DOBLES_DE_CLASES`, líneas 66-76, no tiene `grabacionId`); las líneas 260-269 (`CAMPOS_PINTADOS_*`, sin cambio); y CH3-B15 (4), líneas 272-289 (`erroresDeFormularioClases(` una vez en `hooks.ts` y siete en `lib.ts`, y las listas literales de campos solo en `data.ts`; 01g2 no llama a esa función ni escribe esas listas).
   - `features/clases/errores-ch3-r1.ataque.test.ts:26-175` (prefijos de ids, ninguno es `grabacionId`) y `:399-402` (exportaciones de `lib/errores-de-api.ts`, que no se toca): no cambian.
   - `features/clases/dudas-lib-03e.test.ts:91-92` (dos entradas puntuales del mapa): no cambia.
   - `features/clases/reexportaciones-01c.test.ts:130-139` (`MENSAJES_ERROR_CLASES_GENERALES`, tres entradas puntuales; las claves exactas de `MENSAJES_POR_CODIGO_DE_ARCHIVO`, de `components/adjuntos/data.ts`, que no se toca): no cambia. `MENSAJES_ERROR_CLASES_GENERALES` gana `grabacionNoEncontrada` y ninguna prueba fija sus claves.
   - `features/clases/reexportaciones-01f.test.ts:15, 20` (dos reexportaciones puntuales) y `estatico-03c1-r1.ataque.test.ts:89` (exportaciones de `data.ts` con `not.toContain`): no cambian.
   - `features/clases/textos-03c1.test.ts` (textos puntuales de Avisos, Actividades y secciones; `TEXTOS_RECURSOS` no cambia): no cambia.
   - `features/clases/traduccion-01g1.test.ts:240` (`TRADUCCION_DE_ERRORES_EN_VIVO.textosPorCampo` exacto) y VIVO-1G11 (valores puntuales de `features/envivo/data.ts`): no cambian; 01g2 solo suma dos entradas a `TEXTOS_EN_VIVO`, y ninguna prueba fija sus claves (ningún `TEXTOS_EN_VIVO).toEqual`).
   - `services/envivoService.ts`: ninguna prueba enumera sus exportaciones; `estatico-01f` lo lee con las reglas (a) a (g), que las claves nuevas cumplen.
   - `lib/errores-ch3-r2.ataque.test.ts:231-269` (el inventario de prefijos, que ya tiene `grabacionId` por C-36), `lib/errores-de-api.test.ts:231` (`ENTRADAS_DE_FORMULARIO`), `lib/errores-de-api-fuera-de-contrato.ts` (`RUTAS_FUERA_DE_CONTRATO` no tiene `grabacionId` ni `cursorGrabadaEn`), `lib/errores-de-api-estatico.test.ts` CH3-C13 (los `.reset()` que fija son los de `features/admin` y `features/auth`) y `services/apiClient-ch3-r1.ataque.test.ts:23-29`: no cambian.
   - Las de otros módulos (`features/admin/errores-ch3.test.ts:84, 113`, `features/tareas/errores-ch3.test.ts:44`, `traduccion-foro-01c.test.ts:104, 119`): fijan sus propios mapas, que 01g2 no toca.
   - `types.ts` y `hooks.ts`: ninguna prueba fija su lista de exportaciones.
   - **Ninguna otra entra a la lista cerrada.**
   **(T-46) Pruebas que leen el texto de otra prueba:** `estatico-01g2-r1.ataque.test.ts` (ATQ-1G2-04, del tester) lee `estatico-01f.test.ts` con `?raw` y saca de ahí la expresión de la regla; la corrección cambia esa forma, así que entra C-41.
   **(M-01) El archivo nuevo de `src/test/` (24) frente a las pruebas que leen todo `src/` como producción** (las 34 con `import.meta.glob("/src/**/*.{ts,tsx}")`, que el manager contrastó):
   - VIVO-1F27 (e) y (f), CH4-01 a CH4-04, `guardas-ch4-r1`, `errores-de-api-estatico` CH3-C07 y CH3-A20, `refactor-01c-r1:419`, V-06, V-07, H6-1 y CAL2-B15 (que solo vigila el lector de xlsx). El archivo no tiene `url`, `window.open(`, mutaciones, `.message`, la expresión de ruta, JSX, clases ni imports de `features/`.
   - Los dos cuidados de texto: ni `fetch(` ni `_blank`, tampoco en comentarios (`entregas-01d-r1`), y ningún `-[` (`components/layout/estatico-r1`).
   - Ninguna prueba enumera `src/test/` ni cuenta sus archivos.
   - Ninguna cambia.
   **Pruebas que leen el código** (`rg -l "import.meta.glob|readFileSync|\?raw" frontend/src`, contra los 11 archivos de producción nuevos y cambiados): cambian `estatico-01f.test.ts` (lista cerrada, 17), `entregas-01d-r1.ataque` (C-39) y `styles/clases-r1.ataque` (C-40). Las demás que alcanzan lo nuevo están en "Vigiladas" y no cambian; `estatico-01f` no cambia su `ESPERADOS` (ningún archivo nuevo en `features/envivo` ni en `components/en-vivo`). **Las que vigilan peticiones con una lista de rutas inesperadas** (`rg -n "expect\((estado\.)?inesperadas" frontend/src`, cruzado con las 34 que montan Recursos): `recursos-03d.test.tsx:494` (lista cerrada, 16), `formularios-ch3-r1.ataque:489` (C-37) y `formularios-ch3-r2.ataque:656, 740, 928` (C-38). Las otras que montan Recursos y anotan `inesperadas` (`recursos-03d-r1/r2/r3.ataque`, `recursos-03e-r1.ataque`, `recursos-caminos-03d`, `recursos-enmienda13-03e`, `editar-recurso-03d`, `avisos-03d`) no lo afirman. **Las consultas de `alert` sobre todo el documento** (`getByRole("alert")`, `getAllByRole("alert")`, `queryAllByRole("alert")`): el bloque nunca pinta `role="alert"` (la nota en línea, §E-01g2.1), así que una prueba de Recursos cuyo doble responde `500` a la ruta nueva no gana ninguna; por eso las cuentas de `recargas-ch6.test.tsx` y `ver-mas-ch6.test.tsx` no cambian. **Encabezados:** `recursos-03d.test.tsx:476` enumera los `h2` con `indexOf` (el `h2` nuevo va al final y no cambia el orden de los dos de Recursos); `recursos-03d-r1.ataque:1023, 1041` cuentan `h4` (las filas de grabaciones son `h3`, y su doble no las sirve).
2. **Conducta con la vista desmontada o por conteo:** las 34 pruebas que montan Recursos reciben una petición más, `GET …/grabaciones`, que su doble responde con su rama por omisión (en las que revisé, `500 ERROR_INTERNO` y, con el `QueryClient` de la app, un reintento): el bloque pinta GR-04 como nota, sin `alert` ni aviso, y nada más cambia. Ninguna cuenta todas las peticiones de Recursos: `recursos-03d.test.tsx:826-830` cuenta después de `reposar()` y mover no toca la clave de grabaciones (`["envivo", …]`, fuera del prefijo `["clases", claseId, "recursos"]`); las de `recargas-ch6*`, `ver-mas-ch6` y `estado-por-id-ch6*` filtran por la ruta de su lista. Pulsar «Recursos» con las grabaciones en error las vuelve a pedir, y esas pruebas cuentan solo sus rutas. Las escrituras de la fila con la vista desmontada: ninguna (la reproducción no escribe); un `404` con la fila desmontada marca vieja la lista sin aviso.
3. **Mutaciones que cambian lo que muestra el bloque, con su clave y su alcance:** la ruta 14 con `404` (o `VALIDACION` de `grabacionId`) ⇒ `claveGrabacionesDeClase(claseId)` (esta clase). De otros módulos, después de 01g2: borrar una grabación (01i) ⇒ `CLAVE_PREFIJO_DE_GRABACIONES` (todas las clases y la del administrador); vincular o quitar un vínculo (01i, con las rutas de 01e) ⇒ `claveGrabacionesDeClase(vinculada)`. **No suman:** el registro del sondeo (servidor; la lista se renueva por `staleTime`, al pulsar «Recursos» o al volver); archivar o restaurar (para el maestro y el administrador el bloque no cambia; el alumno recibe `CLASE_ARCHIVADA` en la siguiente lectura); borrar la clase (ADMIN-01: quien la abre después recibe `SIN_ACCESO_A_LA_CLASE` en el detalle antes que en el bloque); quitar a un alumno (la caché es de quien navega).
4. **Claves de caché nuevas:** `["envivo", "grabaciones", "clase", claseId]` (el id después de los segmentos fijos `"grabaciones"` y `"clase"`; ningún id ocupa la posición de un segmento fijo de otra clave de `["envivo", …]`), armada con el `claseId` de la ruta, como las demás claves de la clase; y la clave de mutación `["envivo", "reproduccion"]` con la ruta como variable. El prefijo `["envivo", "grabaciones"]` alcanza la lista de toda clase y, en 01i, la del administrador, y ninguna otra.
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna (la ruta 14 no escribe en la lista). El `404` invalida: la recarga pide otra vez las páginas cargadas, cada una con el cursor que calcula `getNextPageParam` sobre la anterior recién llegada, y con páginas pendientes el «Ver más» sigue el cursor nuevo. Regla de unión: `unirPaginasSinRepetidas` (la primera aparición de cada `id`), por si una fila cambia de página entre dos lecturas (R-19).
6. **El foco** cuando un control desaparece por una recarga, un `404`, un `409` o la clase en solo lectura: §E-01g2.2. Lo que ve la persona en lugar de cada aviso excluido (los que redirigen): la pantalla a la que la llevó `apiClient`.

### §E-01g2.5. Textos y `docs/DESIGN.md`
**Ya aprobados (se reutilizan):** D-01 «No pudimos abrir esta grabación: el proveedor ya no la tiene.»; «Esa grabación ya no existe.» (§D-3); «Los archivos no están disponibles en este momento. Inténtalo más tarde.» (archivos); «No tienes acceso a esta clase.» y «Esta clase está archivada: solo se puede consultar.» (`components/clase/data.ts`); «No pudimos actualizar Recursos. Mostramos la última versión que tenemos.» (§7.30). **Para aprobar en bloque** (GR-01 a GR-16 en `features/clases/data.ts`, `TEXTOS_GRABACIONES`; GR-17 y GR-18 en `features/envivo/data.ts`, `TEXTOS_EN_VIVO`):

| Id | Dónde | Texto |
|---|---|---|
| GR-01 | `h2` del bloque | Grabaciones |
| GR-02 | Vacío | Aún no hay grabaciones de esta clase. |
| GR-03 | Mientras carga | Cargando las grabaciones… |
| GR-04 | La lista no se pudo cargar (nota en línea) | No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo. |
| GR-05 | El cursor ya no sirve (nota en línea, sin «Ver más») | Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas. |
| GR-06 | Botón | Ver más grabaciones |
| GR-07 | Detalle de la fila | Grabada el {fecha larga con año}, {hora} · {duración} (sin duración conocida: Grabada el {fecha larga con año}, {hora}) |
| GR-08 | La duración | menos de 1 minuto · 1 minuto · {m} minutos · 1 hora · {h} horas · 1 hora 1 minuto · {h} horas {m} minutos (los segundos se redondean al minuto más cercano; menos de 30 segundos, «menos de 1 minuto»; nunca «0 minutos») |
| GR-09 | Botón de la fila, cerrada (con el título oculto) | Ver grabación |
| GR-10 | El mismo botón, abierta | Ocultar grabación |
| GR-11 | `title` del `iframe` | Reproductor de {título} |
| GR-12 | Debajo del reproductor, siempre | Si el reproductor no carga, ábrelo en otra pestaña. |
| GR-13 | Enlace (con el título oculto) | Abrir en otra pestaña |
| GR-14 | Aviso genérico de «Ver grabación» y del video que no carga | No pudimos abrir la grabación. Inténtalo de nuevo. |
| GR-15 | Aviso de `ENVIVO_NO_DISPONIBLE` | No pudimos abrir la grabación en este momento. Inténtalo de nuevo en unos minutos. |
| GR-16 | `aria-label` del `<video>` (rama `video`) | Grabación de {título} |
| GR-17 | «Clases en vivo», nota | Las grabaciones de esta clase están en Recursos. |
| GR-18 | «Clases en vivo», enlace | Ir a Recursos |

Con DH-35 (b) se suma GR-19 «Provisional» (insignia neutra junto al título); con DH-36 (b), GR-20 «Duración no disponible».

**`docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano; anclas que aparecen una sola vez):**
- **(1) §7.35, al final de la sección, después de la viñeta que empieza con «- **«En vivo» del administrador: salas (ENVIVO-01h):**», una viñeta nueva:**
  > - **«Grabaciones» en Recursos (ENVIVO-01g2):** en «Recursos» de la clase, después de los dos bloques de §7.30, una `section` con el `h2` «Grabaciones», para el alumno, el maestro y el administrador, también en una clase archivada (solo se lee). Debajo, una `Card` con las grabaciones de la más reciente a la más antigua, con divisores de 1 px en `--border` (§7.25), de 20 en 20 con «Ver más grabaciones» (`outline`, `enEspera={isFetching}`, foco de `useFocoAlCargarMas`). Cada fila lleva el título (`h3`, `--text-body`, 700) y debajo «Grabada el {fecha larga con año}, {hora en 24 h} · {duración}» (`--text-small`, `--muted-foreground`); sin duración conocida, solo la fecha, nunca «0 minutos». A la derecha (debajo, a 360 px), «Ver grabación» (`outline`, `sm`, con el título oculto en su nombre), que abierta dice «Ocultar grabación»: un solo botón que conserva el foco, con `aria-expanded`. Abierta, debajo de la fila va el reproductor a todo el ancho, en 16:9, con `--radius-row` y borde de 1 px en `--border`: el reproductor del proveedor dentro de la página y, siempre debajo, «Si el reproductor no carga, ábrelo en otra pestaña.» (`--text-small`, `--muted-foreground`) y el enlace «Abrir en otra pestaña» (tamaño `enlace`, icono `ExternalLink`, en una pestaña nueva); con la copia propia, el reproductor de video del navegador, sin el aviso ni el enlace. Se pueden abrir varias a la vez. Vacío: «Aún no hay grabaciones de esta clase.». Si no se pudieron cargar, el bloque dice «No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo.» (nota en línea, sin aviso); si el cursor ya no sirve, «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.», sin «Ver más». Una recarga fallida con filas a la vista las conserva y avisa con el aviso de Recursos (§7.30). Si la grabación ya no existe al abrirla, el aviso es «Esa grabación ya no existe.» y la fila sale; si el proveedor ya no la tiene, «No pudimos abrir esta grabación: el proveedor ya no la tiene.» y la fila se queda. Si una fila sale con el foco en ella, el foco va al «Ver grabación» de la vecina o, sin vecinas, al `h2`; nunca a `<body>`.
- **(2) §7.35, en la viñeta de la página «Clases en vivo» (ENVIVO-01f), después del ancla «vuelve a pulsar «Iniciar».» (`--text-small`, `--muted-foreground`).»** (una sola vez en el documento), se suma: « Debajo, para todos, «Las grabaciones de esta clase están en Recursos.» y el enlace «Ir a Recursos» (tamaño `enlace`; ENVIVO-01g2).»
- **(3) §7.30, al final del primer párrafo:** «El bloque de grabaciones queda para ENVIVO.» se reemplaza por «Al final va el bloque «Grabaciones» (§7.35, ENVIVO-01g2).»
- Con DH-35 (b) o DH-36 (b), el arquitecto entrega la variante del texto (1) antes de transcribir.

### §E-01g2.6. Pruebas requeridas (`VIVO-1G2-01` a `VIVO-1G2-19`)
Ninguna llama a la API ni al proveedor: `fetch` falso con un servidor doble de las rutas 13 y 14 que pagina con la marcadora real (`id` y `grabadaEn`, un cursor que ya no está responde `400 VALIDACION` «cursor: no es válido») y una URL del reproductor de ejemplo propia (ningún dominio del proveedor). Reloj fijo donde hay fechas. jsdom no reproduce video: los casos de la rama `video` doblan `HTMLMediaElement.prototype.play` (una promesa) y `pause`, y fijan `currentTime` y `paused` en el elemento. Cada guarda declarada se comprueba quitándola (mutación real, restaurada). Toda prueba de vista usa el router real (`rutas` de `app/router`) y el `QueryClient` con las opciones de `app/providers.tsx`, salvo donde se diga.
- **VIVO-1G2-01** (`grabaciones-01g2.test.tsx`) Estructura, en las tres perspectivas: en Recursos, una `section` con el `h2` «Grabaciones» después de «Recursos de aprendizaje» y «Recursos del docente»; las filas en el orden del servidor, con el título en `h3`, GR-07 con la fecha y la duración, y la duración omitida con `duracionSegundos: null`; ninguna `primary` nueva; «Ver grabación» con el título en su nombre accesible. En una clase archivada (maestro y administrador), el bloque se ve igual y «Ver grabación» abre el reproductor.
- **VIVO-1G2-02** (ídem) Estados: cargando GR-03; vacío GR-02; primera carga fallida por `500` y por red ⇒ GR-04 en el bloque, **sin `role="alert"` ni aviso**, y el resto de Recursos sigue; `403 SIN_ACCESO_A_LA_CLASE` y `VALIDACION` de `claseId` ⇒ «No tienes acceso a esta clase.»; `409 CLASE_ARCHIVADA` (alumno) ⇒ el texto de la clase archivada; un código que redirige sin datos ⇒ ni nota ni aviso; con filas, un código que redirige ⇒ las filas siguen, sin aviso ni foco movido (T-40); con filas, una recarga que falla por red o `5xx` ⇒ las filas siguen y **un** aviso «No pudimos actualizar Recursos…» con el id `recarga-fallida-de-recursos`; con filas, `SIN_ACCESO` ⇒ la nota en lugar de las filas, sin aviso; **(observación (ii) del programador)** con filas, una recarga que responde `400 VALIDACION` de un campo fuera de contrato (`limite`; la interfaz no lo provoca) ⇒ GR-04 en lugar de las filas y **ningún** aviso (un solo mensaje).
- **VIVO-1G2-03** (ídem) «Ver más grabaciones»: pide con `cursor` y `cursorGrabadaEn` de la última página y `limite=20`; las filas nuevas se unen sin repetidas (una fila repetida entre páginas aparece una vez, la primera); `enEspera` mientras la lista se recarga; el foco a la primera fila nueva; doble clic ⇒ una petición (`cancelRefetch: false`); un fallo por red ⇒ las filas siguen, un aviso y el botón a la vista; el `400` del cursor (y el de `cursorGrabadaEn`) ⇒ GR-05 en lugar de la lista, sin «Ver más».
- **VIVO-1G2-04** (`reproductor-01g2.test.tsx`) «Ver grabación» con `tipo: "reproductor"`: un `POST` sin cuerpo a `/api/clases/{claseId}/grabaciones/{id}/reproduccion`; el `iframe` con `src` igual a la URL de la respuesta, `title` GR-11, `sandbox="allow-scripts allow-same-origin"` exacto (sin `allow-popups` ni `allow-downloads`), `allow="fullscreen"`, `allowfullscreen`, `referrerpolicy="no-referrer"` y `loading="lazy"`; GR-12 y el enlace GR-13 **a la vista sin ningún error de por medio**, con `href` igual a la URL, `target="_blank"` y `rel="noopener noreferrer"`; el botón dice «Ocultar grabación» con `aria-expanded="true"` y conserva el foco; «Ocultar grabación» quita el `iframe` y el enlace (ningún elemento del documento lleva la URL) sin pedir nada, y el foco sigue en el botón; volver a abrir hace **otro** `POST` y pinta la URL nueva.
- **VIVO-1G2-05** (ídem) La URL no se guarda: después de abrir, `queryClient.getMutationCache().findAll({ mutationKey: ["envivo", "reproduccion"] })` está vacío y el texto de la caché de consultas (`JSON.stringify` de los datos de todas) no contiene la URL; `localStorage` y `sessionStorage` siguen vacíos; ningún aviso, `title` ni `aria-*` lleva la URL.
- **VIVO-1G2-06** (ídem) Dos grabaciones: abrir la segunda no cierra la primera (dos `iframe`, cada uno con su URL); con las dos peticiones en vuelo a la vez, cada respuesta llega a su fila aunque lleguen en otro orden; cada una se oculta sola.
- **VIVO-1G2-07** (ídem) Doble clic real (`fireEvent.click` dos veces seguidas) en «Ver grabación» ⇒ un `POST`; con la fila montada de nuevo mientras el `POST` vuela (ir a «Avisos» y volver) ⇒ «Ver grabación» en espera y ningún `POST` más hasta que llega; las dos guardas (la ref y la caché por ruta) se comprueban quitando cada una.
- **VIVO-1G2-08** (ídem) Errores de «Ver grabación», cada uno con **un** aviso, el botón fuera de la espera, ningún reproductor y el foco en el botón: `409 GRABACION_NO_DISPONIBLE` ⇒ D-01 y la fila se queda; `503 ENVIVO_NO_DISPONIBLE` ⇒ GR-15; `503 ALMACEN_NO_CONFIGURADO` ⇒ el texto de archivos; `409 CLASE_ARCHIVADA` ⇒ el de la clase archivada; `403 SIN_ACCESO_A_LA_CLASE` ⇒ `sinAcceso`; `500` y red ⇒ GR-14; un mensaje del servidor distinto con cualquiera de esos códigos no llega a la persona; los tres que redirigen ⇒ ningún aviso.
- **VIVO-1G2-09** (ídem) `404 GRABACION_NO_ENCONTRADA` y `VALIDACION` de `grabacionId`: **un** aviso «Esa grabación ya no existe.», la lista se pide **una** vez más (sin ciclo) **y** la fila sale; el foco va al «Ver grabación» de la siguiente, al de la anterior si era la última y, si era la única, al `h2`; nunca a `<body>`.
- **VIVO-1G2-10** (ídem) Vista desmontada: «Ver grabación» y se va a «Avisos» antes de la respuesta ⇒ ni aviso ni reproductor; con un `404` en esas condiciones, ni aviso y la lista queda vieja (al volver a Recursos se pide). Con un reproductor abierto, saltar a «Recursos» de otra clase y volver ⇒ cerrado; con el foco dentro del bloque al saltar ⇒ al `h2` «Grabaciones». **(Observación (i) del programador, decidida:)** el caso del foco **siembra antes en la caché el detalle de la otra clase** (`claveClaseDetalle`), para que `ClaseLayout` no pinte «Cargando» y Recursos se conserve, que es el camino que el bloque atiende (como `BloqueDeRecursos`). Un segundo caso, sin sembrar, afirma solo lo que sí se cumple: al volver, el reproductor está cerrado y ninguna petición de reproducción sale; **no** afirma el foco, que hoy cae en `<body>` también para los bloques de Recursos, porque `ClaseLayout` desmonta la sección mientras carga la otra clase. Arreglarlo es de `ClaseLayout` ("No se toca") y va a `ESTADO.md` (§E-01g2.8).
- **VIVO-1G2-11** (ídem) Rama `video` (DH-33 a): `tipo: "video"` ⇒ `<video controls preload="metadata">` con `src`, `aria-label` GR-16, sin GR-12 ni enlace; `error` del video a los 42 s mientras se reproducía ⇒ otro `POST`, la URL nueva, `currentTime` en 42 y `play()` llamado; en pausa ⇒ el mismo segundo sin `play()`; `play()` rechazado ⇒ en pausa, sin aviso; un segundo `error` antes de `playing` ⇒ el aviso GR-14, el reproductor cerrado, «Ver grabación» de nuevo y, si el foco estaba en el video, en ese botón; un `error` después de haber llegado `playing` ⇒ se renueva otra vez (no es «seguido»); la renovación que responde `tipo: "reproductor"` ⇒ el `iframe`; la renovación con `404` ⇒ el aviso, el reproductor cerrado y la fila fuera; con la fila desmontada, ninguna renovación.
- **VIVO-1G2-12** (ídem) Foco cuando una fila sale por una recarga (el doble deja de servirla y se pulsa «Recursos»): con el foco en su botón, en su enlace o en su `iframe` (enfocado y con `blur` de `window`), va al «Ver grabación» de la vecina o al `h2`; el bloque reemplazado por la nota con el foco dentro ⇒ al `h2`.
- **VIVO-1G2-13** (`caminos-01g2.test.tsx`) Las cuatro combinaciones de fallo de la recarga de Recursos con filas a la vista en los bloques y en las grabaciones (falla un bloque de recursos, falla grabaciones, fallan los dos, ninguno): un aviso, uno, uno y ninguno (el id compartido).
- **VIVO-1G2-14** (ídem) Las frases de §E-01g2.2, un caso por camino: GR-04 y la nota `sinAcceso` por (a) a (d); GR-05 por (a) a (d), desde la primera página; GR-14, GR-15 y el texto de archivos por (a) a (c); GR-12 con el enlace. En cada uno, la petición prometida ocurre (se cuenta) y el texto desaparece.
- **VIVO-1G2-15** (ídem) «Clases en vivo»: GR-17 y el enlace GR-18 en las tres perspectivas, en una clase activa y en una archivada (maestro y administrador); el enlace lleva a `…/clases/{claseId}/recursos` de la misma perspectiva, donde está el `h2` «Grabaciones»; en `/admin/clases/:id/en-vivo` el enlace queda dentro del contexto opaco y denso (VIVO-1F26 sigue en verde).
- **VIVO-1G2-16** (`traduccion-01g2.test.ts`) `mensajeDeReproduccion` y `mensajeDeConsultaDeGrabaciones` recorren `ENTRADAS_FUERA_DE_CONTRATO`: un texto legible, nunca vacío ni con la ruta; `null` (reproducción) solo ante los tres que redirigen; `VALIDACION` de `grabacionId` ⇒ «Esa grabación ya no existe.»; de `claseId` ⇒ `sinAcceso`; de `cursor` y de `cursorGrabadaEn` ⇒ GR-05; de un campo que no es de la lista (`limite`) ⇒ GR-04. `TRADUCCION_DE_ERRORES_CLASES` da «Esa grabación ya no existe.» para el código y para `grabacionId`.
- **VIVO-1G2-17** (ídem) Funciones puras: `textoDeDuracionDeGrabacion` con 0, 29, 30, 59, 60, 89, 90, 209, 3 570, 3 599, 3 600, 3 629, 3 660, 5 400, 7 200 y 7 260 segundos (singulares y plurales; nunca «0»); `detalleDeLaGrabacion` con y sin duración; `rutaDeLasGrabaciones` sin y con página; `paginaSiguienteDeGrabaciones` con los dos cursores, con uno solo y con ninguno; `estadoDeLasGrabaciones` en cada combinación de datos, error, cursor, `SIN_ACCESO`, red, `5xx` y redirección; `renuevaLasGrabaciones`; las claves (`["envivo", "grabaciones", "clase", id]`, el prefijo alcanza la lista y no `["envivo", "sesiones", …]`).
- **VIVO-1G2-18** (ídem) Estático: `features/clases` no importa de `@/features/envivo`; `_blank` en `features/clases` solo en `reproductor-de-grabacion.tsx`, una vez, con `rel="noopener noreferrer"` en el mismo elemento; el `sandbox` del `iframe` sale de `ATRIBUTOS_DEL_REPRODUCTOR` y dice exactamente `allow-scripts allow-same-origin`; ningún `sacarDeLaCacheAlAsentar` con la clave de la reproducción; los textos nuevos solo en `data.ts`; ningún `localStorage`, `sessionStorage` ni `console.` en los archivos nuevos.
- **VIVO-1G2-19** (`grabaciones-01g2.test.tsx`) El alumno restringido (`403 ACCESO_RESTRINGIDO` en la ruta 13): ni nota ni aviso; `apiClient` lo lleva a la pantalla de acceso restringido. En `/admin/clases/:id/recursos`, cada control y encabezado del bloque (también el `iframe` y el enlace) queda dentro del contexto `data-material="opaco"` y `data-densidad="densa"`.
- Más la lista cerrada (VIVO-1F27 (b, control) en `estatico-01f.test.ts`) y los C-n.

### §E-01g2.7. Comprobación humana, puntos de ataque, riesgos y pasos
**Comprobación humana (la hace el humano en su navegador, con la cuenta de prueba del proveedor, aprobada solo para desarrollo; máximo 7 puntos y 10 minutos).** Es la primera vez que una grabación real del proveedor se ve dentro de la plataforma: lo que las pruebas no pueden ver (todas usan dobles). Ningún agente abre un navegador ni llama al proveedor.
- **Datos que prepara el humano, antes de los 10 minutos:** en `campus_dev`, una clase con un maestro y un alumno inscrito (las cuentas de prueba de siempre), la API (`npm run dev`), el worker (`npm run dev:worker`: corre el sondeo cada 10 minutos) y el frontend (`npm run dev`). Como maestro, en «Clases en vivo» de esa clase, «Iniciar ahora»; en el aula, hablar o compartir pantalla unos 2 minutos y terminar la reunión. El proveedor publica la grabación en unos 4 minutos (comprobación 2) y el sondeo la registra en la siguiente corrida: **cuenta hasta 20 minutos** entre terminar la reunión y empezar la comprobación. Para la rama `video` no hay datos posibles hasta el adaptador del MP4: no se comprueba.
- **Si el proveedor tarda en publicar:** mira en su panel si la grabación ya aparece. Si no aparece después de 30 minutos, se espera o se graba otra; no es una falla de 01g2. Si aparece en el panel y, con el worker encendido, a los 10 minutos más no está en Recursos, se detiene la comprobación y se anota «no verificada: la grabación no llegó a la plataforma», con la hora; el orquestador revisa el log del worker (`sondeo_de_grabaciones_fallido` o `grabaciones_descartadas`, sin datos de la cuenta) y lo lleva al arquitecto antes de cerrar.
1. Maestro, Recursos de la clase: al final, «Grabaciones» con una fila: el título de la clase en vivo, «Grabada el …» con la fecha y la hora correctas y una duración creíble (no «0 minutos»).
2. «Ver grabación»: el reproductor del proveedor aparece dentro de la página y la grabación se ve y se oye; debajo, el aviso y «Abrir en otra pestaña». **Si el recuadro queda en blanco o con un error del proveedor, se anota tal cual** (no se puede detectar desde la página; es la advertencia que el humano ya conoce) y se sigue con el punto 3.
3. «Abrir en otra pestaña»: la misma grabación se abre en una pestaña nueva y se reproduce.
4. La pantalla completa desde el reproductor incrustado funciona (el `iframe` lleva `allow="fullscreen"`).
5. Alumno inscrito: la misma fila y «Ver grabación» se reproduce.
6. A 360 px de ancho (o en el celular): el reproductor cabe a lo ancho sin desplazamiento horizontal, el botón va debajo del título y el enlace se lee.
7. «Clases en vivo» de la clase: la nota «Las grabaciones de esta clase están en Recursos.» e «Ir a Recursos» llevan a Recursos.
- **Si el punto 2 falla y el 3 pasa:** el reproductor del proveedor no tolera algún atributo del `iframe` (`sandbox`, `referrerpolicy`). No se cambia por cuenta de nadie: el arquitecto propone el ajuste (qué atributo y qué riesgo trae) como decisión del humano; si solo cambia un atributo y su prueba, va por el carril trivial al cierre de 01g2.
- Lo demás (los errores, el foco, la paginación, dos abiertas, la URL que no se guarda, el administrador, la clase archivada) queda «no verificado por decisión del humano, cubierto por pruebas automáticas».

**Puntos de ataque para el tester (01g2):** la URL en la caché, en el DOM tras ocultar, en un aviso o en el almacenamiento; dos clics, la fila montada de nuevo con el `POST` en vuelo y dos filas a la vez con respuestas cruzadas; la misma grabación en dos clases (la `key` con la clase; con 01e será real); el salto de clase con un reproductor abierto y con el foco en el `iframe`; el `404` con páginas pendientes y con la fila en la página 2; el cursor vencido por una lápida entre dos «Ver más»; los códigos que redirigen en la lista, en «Ver más» y en «Ver grabación»; el `409 CLASE_ARCHIVADA` del alumno a mitad de la reproducción; la rama `video` con vencimientos seguidos, con `error` antes y después de `playing` y con la renovación que cambia de tipo; los textos del servidor distintos con los mismos códigos; la regla nueva de VIVO-1F27 (b) con interfaces que ella no vacía (`type` con llaves, una interfaz anidada) para ver si deja pasar un texto suelto **(corregida por T-46 y M-01: ahora lee los nodos `JsxText` con el analizador de TypeScript; el ataque se dirige a textos de JSX que el analizador no tome por `JsxText`)**.

**Riesgos que se suman:**
- **R-26. El reproductor del proveedor dentro de la página depende del proveedor:** su página puede cambiar sus cabeceras (si manda `X-Frame-Options` o una CSP `frame-ancestors`, el recuadro queda en blanco) o proteger sus archivos (respuesta e del 2026-11-26). Mitigación: el aviso y el enlace siempre a la vista (§E-01d.4); el arquitecto no puede verlo desde el código: la comprobación humana lo mira hoy.
- **R-27. Sin subtítulos:** el `<video>` (con el MP4) y el reproductor del proveedor no traen subtítulos ni transcripción; quien no oye no tiene alternativa. No lo pide el PRD; se registra para el encargo de UX.
- **R-28. La rama `video` llega sin uso real:** ninguna grabación estará `lista` hasta el adaptador del MP4, así que la renovación (DH-09 a) solo se ejerce con eventos simulados en jsdom. La subentrega del adaptador debe traer su punto de comprobación humana (fila nueva de `ESTADO.md` §3).
- R-25 (el enlace sin firma) sigue aceptado, sin cambio.

**Pasos de 01g2:**
1. El orquestador lleva al humano GR-01 a GR-18 (aprobación en bloque) y DH-33 a DH-38, y transcribe §E-01g2.5 en `docs/DESIGN.md` con su autorización.
2. Tester, ronda 0: C-37, C-38 y C-39 (anclas literales; si un ancla no aparece exactamente una vez, PARADA).
3. Programador, en orden: `services/envivoService.ts`; `features/clases/types.ts`, `data.ts` y `lib.ts`, con `traduccion-01g2.test.ts` (en rojo primero); `hooks.ts`; los tres componentes y `recursos-view.tsx`, con `grabaciones-01g2.test.tsx` y `reproductor-01g2.test.tsx`; la lista cerrada de `recursos-03d.test.tsx` y la de `errores-ch3.test.ts` (número 23); `features/envivo/data.ts` y `en-vivo-view.tsx`; la lista cerrada de `estatico-01f.test.ts`; `caminos-01g2.test.tsx`. Las guardas declaradas, cada una comprobada quitándola.
4. Antes de correr la suite, la pregunta de "Trabajo en paralelo". En `frontend/`: `npm run lint` y `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/features/tareas/entregas-01d-r1.ataque.test.tsx src/styles src/lib src/app`. No se corre `backend/` (no cambia) ni hace falta Docker. El resumen verificable trae la matriz de §E-01g2.2 con el caso de cada celda y la tabla de "Pruebas requeridas".
5. Tester, ronda 0 bis: C-40 con la cifra del código; después, los ataques.
6. Manager: `npm run lint`, `npm run build` y la suite completa del frontend; contraste de cifras; verifica la transcripción de `docs/DESIGN.md`. Después, la comprobación humana (§E-01g2.7) y el commit de 01g2.

### §E-01g2.8. Para el humano: decisiones y lo que va a `ESTADO.md`
- **DH-33 · ¿01g2 pinta ya nuestro video (`tipo: "video"`) o solo deja el lugar?**
  - **(a) Recomendada: lo pinta completo**, con la renovación de la dirección al vencer que ya decidiste (DH-09 a), probado con eventos simulados. Así, cuando llegue el MP4, la pantalla no cambia, como pediste. Hoy no se puede ver en tu navegador (ninguna grabación tendrá copia hasta el adaptador).
  - (b) Solo el lugar: un texto fijo y el enlace. La subentrega del adaptador tocaría la interfaz.
- **DH-34 · «Descargar».**
  - **(a) Recomendada: llega con la subentrega del adaptador del MP4.** La ruta para descargar todavía no existe (solo tiene sentido con nuestra copia, DH-27). Será el único cambio de pantalla de esa subentrega: un botón en la fila cuando la grabación tenga copia.
  - (b) Construirlo ahora: pediría una ruta nueva en el servidor y en `shared/`, fuera de 01g2.
- **DH-35 · ¿Se marca «Provisional» en cada fila?**
  - **(a) Recomendada: no.** Hoy todas lo serían, y la marca no le dice a la persona qué hacer; el aviso bajo el reproductor ya dice qué hacer si no carga.
  - (b) Sí: una insignia neutra «Provisional» (GR-19) junto al título mientras la grabación no tenga copia.
- **DH-36 · Una grabación sin duración conocida (la nota de 01d).**
  - **(a) Recomendada: se omite la duración**; la fila dice solo «Grabada el {fecha}, {hora}». Nunca «0 minutos».
  - (b) Un texto fijo: «Duración no disponible» (GR-20).
- **DH-37 · `proximaClaseEnVivoSchema` como unión por `tipo` (la observación del tester de 01g1).**
  - **(a) Recomendada: no en 01g2;** queda en el retiro de compatibilidad e higiene antes de DEPLOY. Tocaría `shared/`, el servidor y los inicios, y obligaría a correr las dos suites; el servidor nunca manda el caso raro.
  - (b) En 01g2: unos 5 archivos más y las dos suites.
- **DH-38 · ¿Se pueden abrir varias grabaciones a la vez?**
  - **(a) Recomendada: sí,** cada fila la suya, como «Ver recurso» en Recursos.
  - (b) Una a la vez: abrir otra cierra la anterior.
- **Sin PARADA:** no hay migración, ni cambio de `backend/` ni de `shared/`, ni dependencia nueva.
- **Filas para `docs/ESTADO.md` §3 que deja esta enmienda** (las escribe el orquestador):
  - La de 01d «para la enmienda de 01g2» (la duración nula): **01g2, decidida (DH-36)**.
  - La de 01g1 sobre `proximaClaseEnVivoSchema`: con DH-37 (a), destino «El retiro de compatibilidad e higiene antes de DEPLOY».
  - La de 01h2 sobre VIVO-1F27 (b) y la del comentario de `features/envivo/data.ts:161`: **01g2** (lista cerrada 17 y §E-01g2.1).
  - Nueva: «ENVIVO-01g2 (R-28): la rama `video` del reproductor (nuestra copia, con la renovación de DH-09 a) solo se probó con eventos simulados; la subentrega del adaptador del MP4 trae su punto de comprobación humana (un video que pasa de 5 minutos y se pausa más de 5 minutos) | La subentrega del adaptador del MP4 | `plan.md`, §E-01g2.7».
  - Nueva: «ENVIVO-01g2 (DH-34 a): «Descargar» en la fila de una grabación con copia (`descargable`), con su ruta (`POST …/grabaciones/:grabacionId/descarga`) | La subentrega del adaptador del MP4 | `plan.md`, §E-01g2.8».
  - Nueva: «ENVIVO-01g2 (R-27): las grabaciones no tienen subtítulos ni transcripción | El encargo de UX | `plan.md`, §E-01g2.7».
  - Nueva (observación (i) del programador): «ENVIVO-01g2: al saltar con el historial a una sección de otra clase cuyo detalle no está en la caché, `ClaseLayout` pinta «Cargando», la sección se monta de nuevo y el foco que estaba dentro de ella (en Recursos: los bloques de recursos y el de grabaciones) cae en `<body>`. Con el detalle en la caché, la vista se conserva y el foco va al `h2` del bloque. Arreglarlo toca `ClaseLayout` | El encargo de UX (foco al navegar con teclado) o el retiro de compatibilidad e higiene antes de DEPLOY | `plan.md`, §E-01g2.6 (VIVO-1G2-10)».
- **Documentos al cierre de 01g2** (los propone el manager; el orquestador los aplica con autorización): `CLAUDE.md`, en la fila del módulo `clases`, «Grabaciones» al final de Recursos (con el reproductor del proveedor y «Abrir en otra pestaña»), y en `services/envivoService.ts`, las claves de grabaciones y de la reproducción; nada de ESSENTIALS, ARCHITECTURE ni PRD hasta el cierre de 01i (§E1.10).

## §E-01d. Enmienda de arranque de 01d (2026-11-30): grabaciones con el reproductor provisional
Rama `feat/envivo-02-grabaciones-y-recurrentes` desde `main` = **`9271877`** (PR #41 fusionado, 01a a 01h2); base de "No se toca": `9271877`. Fuentes: `aprobacion.md`, "Decisiones del humano del 2026-11-30", "Segunda respuesta del proveedor (2026-11-25)", "Respuesta del proveedor sobre el MP4 (2026-11-25)" y "Comprobación humana… (2026-11-26)" (B8, B9 y F); `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` §11.2 (**§11.2 B, la copia del paquete «Presentación», queda descartada**); §E8.9, §E6.8, §D-3, §D-4, §D-6 y las filas de `docs/ESTADO.md` §3 con destino en 01d. **§E-01d manda sobre lo anterior en lo que toca a 01d, 01g2, 01e e 01i.** La Enmienda 10 (clases recurrentes) no se escribe aquí. Búsquedas con la exclusión de §E1.4. Ningún dato de la cuenta del proveedor, ningún número de ticket ni dominio: «el reproductor del proveedor».

**El orden 01d → 01g2 → 01e → 01i se puede. Sin PARADA por el orden.** Verificado contra el plan y el código de `9271877`:
- 01g2 (el bloque «Grabaciones» de Recursos) solo necesita las rutas 13 y 14, que trae 01d. La tabla `grabaciones_de_clase` y `clases_vinculadas` ya existen desde la migración de 01b (`20261118190710_envivo_01_clases_en_vivo`), y la ruta 13 lista por `grabaciones_de_clase` sin mirar de dónde vino cada referencia.
- 01e suma referencias de una clase vinculada (`copiarReferenciasDeOrigen`, al vincular) y 01d ya las inserta al registrar (§E-01d.2): la lista de 01g2 muestra las de la vinculada **sin cambiar el frontend**.
- 01i (las pantallas del admin) necesita las rutas 15 y 17 (01d) y las de vínculos (19 a 21, 01e): va después de las dos.
- **Lo que vive entre 01d y 01e, aceptado y dicho:** borrar una clase definitivamente (ADMIN-01) todavía no cuenta ni borra sus grabaciones (DH-10 llega con 01e). Sus sesiones se borran en cascada, las grabaciones quedan sin sesión (`SET NULL`) y sin referencias, visibles solo para el admin (ruta 15) y en el proveedor. No pierde datos ni da 500.

| Sub. | Qué trae | Rutas | Qué ve la persona al cerrarla |
|---|---|---|---|
| **01d** (backend) | El sondeo periódico de `getRecordings`, el registro de cada grabación en estado provisional (con sus referencias a la clase y a sus vinculadas), el contrato de reproducción, los puertos del proveedor y del MP4 (este con su adaptador por omisión «no disponible»), la lista y el borrado del admin | 13, 14, 15 y 17 | Nada en pantalla: la API ya responde las grabaciones de cada clase |
| **01g2** (frontend) | El bloque «Grabaciones» en Recursos, con el reproductor del proveedor incrustado y «Abrir en otra pestaña» | (13, 14) | **Aquí se ve por primera vez el reproductor en una clase:** el alumno, el maestro y el admin, en Recursos de la clase que grabó |
| **01e** (backend) | Vínculos (19 a 21), el borrado definitivo con grabaciones (DH-10) y los recursos compartidos (PB-2 a) | 19, 20 y 21 | Con un vínculo hecho por la API, la vinculada ve en su bloque las grabaciones de su origen; el vínculo desde la pantalla llega con 01i |
| **01i** (frontend) | «En vivo» del admin: grabaciones (lista y «Borrar») y clases vinculadas; el conteo del borrado | (15, 17, 19 a 21) | El admin ve todas las grabaciones, las borra y vincula clases |

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | El orden y el alcance (arriba) | — |
| 2 | Diseño de 01d: sondeo, registro, contrato de reproducción, puertos, borrado | §E-01d.1 a §E-01d.3 |
| 3 | El `iframe` (para 01g2): de dónde sale la URL, seguridad, aislamiento, qué se detecta | §E-01d.4 |
| 4 | Las respuestas del proveedor (a a f), B8, cupo por grupo y `logoutURL` | §E-01d.5 |
| 5 | "Se toca" (30), "No se toca", listas cerradas (matriz y E6), C-33 a C-36 y C-34b (el título de `lecturas-fx-r1`), vigiladas, inventarios y las notas de `ESTADO.md` con destino 01d | §E-01d.6 |
| R | Corrección de la revisión del manager (2026-11-30): M-01 (`shared/src/index.ts`, E6, las pruebas que leen el código, `origen`, las notas D-1 a O-19), M-02 (las fallas del sondeo y los logs), M-03 (el orden de bloqueo), N-01 a N-05 y las notas de 01d2 | §E-01d.1 a §E-01d.8 |
| 6 | Autorización, pruebas `VIVO-1D…`, textos, comprobación humana | §E-01d.7 |
| 7 | Decisiones para el humano (DH-27 a DH-32) y la PARADA propuesta (solo si se elige B8) | §E-01d.8 |

**Lo que el humano aprueba, en llano:** 01d es solo del servidor. Cada 10 minutos la plataforma le pregunta al proveedor por las grabaciones de las clases que se abrieron en los últimos 30 días y registra cada una en su clase (y en las clases vinculadas). Al pedir una, el servidor dice cómo reproducirla: hoy, con el reproductor del proveedor; cuando llegue el MP4, con nuestra copia, sin que cambie la pantalla. El reproductor se ve por primera vez en 01g2, en Recursos de cada clase. Nada se borra del proveedor sin copia verificada. Hay seis decisiones (DH-27 a DH-32); una de ellas (B8) pediría una migración nueva, que va como PARADA con su SQL.

### §E-01d.1. El sondeo y el registro (mecanismo principal; decisiones 2 de §E8.9 y a/b del 2026-11-30)
- **Una cola programada, `SONDEO_GRABACIONES`, cada 10 minutos** (`adapters/queue`: un `programar(nombre, cron)` nuevo sobre `schedule` de pg-boss, que sigue viviendo solo en `adapters/queue/index.ts`). El worker la consume con `batchSize` 1 (una corrida a la vez).
- **Qué pregunta:** las sesiones con `abierta_en` en los últimos 30 días (S-08; usa el índice parcial `sesiones_en_vivo_abiertas_idx`), **de clases y de salas** (nota de 01c para 01d), **leídas por páginas de 20 con marcadora (`abierta_en`, `id`)** (N-02, regla 4: ninguna lista sin paginar), y **una llamada por página**, con esos 20 `meetingID`, a un puerto nuevo `ProveedorDeGrabaciones.grabacionesDeReuniones(meetingIds)` (el tope de VIVO-1A09, 50, sigue como límite del adaptador; el sondeo usa 20 para acotar el tamaño de la respuesta, O-06). Por reunión y no por `recordID`: los `recordID` no se conocen hasta que el proveedor los publica, y la consulta por reunión es la de BigBlueButton estándar; la consulta por `recordID` (respuesta a) la usa la reproducción (§E-01d.2).
- **Las fallas del sondeo (M-02; excepción escrita a "en `workers/` un error se deja propagar"):** **solo** el `503 ENVIVO_NO_DISPONIBLE` del proveedor (red, tiempo agotado, respuesta ilegible o demasiado grande) termina la página sin error de trabajo: se registra **un aviso `warn` por página fallida** (`{ llamada: "getRecordings", reuniones: <cuántas> }` y la causa que ya limpia `envivoNoDisponible` de `bbb.ts`: sin la URL de la cuenta, el secreto, la firma, los `meetingID` ni los `recordID`), y el sondeo sigue con la página siguiente. Por qué: la siguiente corrida vuelve a preguntar a los 10 minutos por las mismas reuniones, y un reintento de pg-boss solo duplicaría la llamada; el aviso deja rastro si el proveedor falla días seguidos. **Todo lo demás se propaga** (la base de datos, un error de programación, lo inesperado) y pg-boss reintenta (3 veces, espera exponencial) y lo manda a fallidos, como manda `CLAUDE.md`. Lo fija VIVO-1D07.
- **El aviso de grabación lista** (`meta_bbb-recording-ready-url`): fuera de 01d. Nada depende de él; cuando exista, solo disparará una corrida del sondeo (respuesta b: su firma no está definida).
- **Registrar** (`registrarGrabaciones` en `adapters/db/grabaciones.ts`, una transacción): `createMany … skipDuplicates` por `record_id` de las grabaciones cuya reunión es una sesión nuestra (las demás se ignoran), en estado `pendiente` (el provisional, §E6.8), con `titulo` (el de la sesión), `grabada_en` (el inicio que da el proveedor), `duracion_segundos` y `clave_objeto = grabaciones/{id}.mp4` (fija desde el registro, `schema.prisma`); **y en la misma transacción, las referencias** de `grabaciones_de_clase` para la clase de la sesión y para todas sus vinculadas (activas y archivadas, N-08), con **un** `INSERT … SELECT … ON CONFLICT DO NOTHING`. Las de una sala no llevan referencias (§E1.8: una grabación de sala nunca aparece en una clase). Idempotente: otra corrida con la misma lista no crea nada. Una lápida (`borrada`) no se vuelve a registrar (`record_id` único).
- **Orden de bloqueo (M-03; el principio de T-10: primero la clase, después lo que cuelga de ella):** sin un bloqueo explícito habría un ciclo con el borrado definitivo de una clase: el registro insertaría en `grabaciones` (su llave `sesion_id` bloquea la **sesión**, que cuelga de la clase) y después en `grabaciones_de_clase` (su llave `clase_id` pide la **clase**), mientras el borrado (`adapters/db/borrado-de-clase.ts`) toma la clase `FOR UPDATE` y su cascada pide la sesión. Por eso **`registrarGrabaciones`, al empezar su transacción y antes de insertar nada, toma `FOR SHARE` las clases de las sesiones del grupo y las de sus vinculadas, en orden de `id`, en una sola sentencia** (`SELECT id FROM clases WHERE id = ANY($1::uuid[]) ORDER BY id FOR SHARE`, con las clases leídas antes, sin bloqueo, de `sesiones_en_vivo` y `clases_vinculadas`). La función se llama **`tomarClasesParaRegistrar`** (en `adapters/db/grabaciones.ts`), nunca `bloquearClase`: ese nombre solo se define en `bloqueo-clase.ts` (lo vigila `temas-01a-r1.ataque.test.ts`). **(M-04) Después de tomar los bloqueos, y dentro de la misma transacción, `registrarGrabaciones` vuelve a leer las sesiones del grupo por su `meeting_id` y las vinculadas de las clases bloqueadas**, y escribe solo con esa segunda lectura: una sesión que ya no existe (el borrado definitivo de su clase llegó primero y su cascada la borró) **no lleva `sesion_id`**: su grabación se registra con `sesion_id` nulo y sin referencias, nunca con el id de una sesión borrada, así que no hay error de llave (`23503`) ni reintentos; las referencias van solo a las clases que quedaron bloqueadas. Es el mismo resultado que si el registro hubiera llegado primero (la cascada deja `sesion_id` nulo): **un solo resultado en los dos órdenes**. Esa grabación la ve solo el administrador, en la ruta 15, con `origen: "sin-sesion"`; ninguna clase la muestra; **sigue en el proveedor** (no tiene copia y nada la borra de ahí, DH-28), y el sondeo siguiente ya no pregunta por su reunión (su sesión no existe). Así el registro toma primero al padre, como el borrado: si llega primero el borrado, el registro espera la clase y no ha tocado ninguna sesión; si llega primero el registro, el borrado espera la clase y la cascada encuentra las grabaciones ya escritas (su `sesion_id` pasa a nulo). Se usa `FOR SHARE` y no `FOR KEY SHARE` porque `FOR KEY SHARE` solo vive en `entregas.ts` y `referencias.ts` (lo vigilan `temas-01a-r1.ataque.test.ts:985` y `hilo-01c-r1.ataque.test.ts:718`); `FOR SHARE` choca además con el `FOR NO KEY UPDATE` de `bloquearClase` (programar o editar una clase en vivo), que también toma primero la clase: se serializan unos milisegundos, sin ciclo. Una sesión de sala no tiene clase: solo bloquea su sesión por la llave, y borrar una sala abierta no se puede (N-10). **01e** sigue la misma regla en `copiarReferenciasDeOrigen` (ya toma `bloquearClase` de las dos clases en orden de `id` antes del `INSERT … SELECT`, §D-4). Lo fija VIVO-1D09.
- **La copia** (decisión 4 de §E8.9): el puerto `FuenteDelVideo` (`core/envivo/fuentes-de-grabaciones.ts`) con `disponible: boolean` y `obtenerVideo(recordId)`, y su adaptador por omisión en `adapters/live/index.ts`, `disponible: false`. En cada corrida, **si y solo si `disponible` es verdadero**, el sondeo encola `COPIAR_GRABACION` por cada grabación `pendiente` (todas, también las anteriores: respuesta d). Con el adaptador por omisión no se encola nada. Lo que hace la copia (subir en flujo, verificar tamaño y tipo, marcar `lista`, el borrado en el proveedor N días después) es **DH-27**.

### §E-01d.2. El contrato de reproducción (la misma grabación cambia de reproductor sin tocar la interfaz)
- **La API decide cómo se reproduce; la interfaz no lo deduce.** La ruta 14 cambia de nombre y de respuesta **(corrige §D-3, ruta 14)**: `POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion` (sin cuerpo) responde `{ reproduccion: { tipo: "reproductor", url } }` mientras la grabación no tiene copia (`pendiente` o `fallida`), y `{ reproduccion: { tipo: "video", url, expiraEn } }` cuando está `lista` (la URL prefirmada de nuestro almacén, como la ruta 14 de §D-3). `shared/src/envivo.ts`: `reproduccionDeGrabacionSchema` es una unión por `tipo`. 01g2 pinta un `iframe` con `tipo: "reproductor"` y un `<video>` con `tipo: "video"`: cuando llegue el MP4, el servidor cambia el tipo y la pantalla no se toca.
- **La descarga:** `POST …/grabaciones/:grabacionId/descarga` **no entra en 01d**: solo tiene sentido con nuestra copia; llega con la subentrega del adaptador (DH-27). La lista dice si hay descarga (`descargable: boolean`, falso mientras no hay copia).
- **La URL del reproductor:** se pide al proveedor por `recordID` en cada petición de la ruta 14 (`ProveedorDeGrabaciones.reproductorDe(recordId)`, que lee el formato `presentation` de `getRecordings`); no se guarda (no hace falta columna, §E6.8) ni se escribe ningún dominio en código o pruebas. El servidor la valida (`https`; `http` solo fuera de production) y responde `Cache-Control: no-store`. **(N-01)** Además rechaza, como `409 GRABACION_NO_DISPONIBLE`, una URL cuyo origen sea el de la propia API (el de la petición): el `sandbox` de §E-01d.4 solo es seguro si el reproductor es de otro origen. La comparación con el origen de la página (`URL_PUBLICA_FRONTEND`) no entra en 01d, porque la API no lee esa variable (`config/` no se toca); va a DEPLOY junto con el origen del reproductor de configuración del `frame-src` (fila de `ESTADO.md` §3). Si el proveedor ya no la lista, `409 GRABACION_NO_DISPONIBLE` (D-01); si el proveedor falla, `503 ENVIVO_NO_DISPONIBLE`.
- **(M-02) La URL del reproductor y el `recordID` nunca van a un log**, ni al de la petición, ni al de una falla, ni al del worker: el handler no registra la respuesta, el adaptador registra solo la llamada (`getRecordings`) y el `messageKey`, y ningún `AppError` los lleva en su mensaje o su causa. Lo fija VIVO-1D05 con el log capturado.
- **La lista de una clase (ruta 13):** `GET /api/clases/:claseId/grabaciones?cursor=&limite=` (cursor con posición `grabadaEn`, como ADMIN-01), las de `grabaciones_de_clase` de esa clase cuyo estado no es `borrada`, de la más reciente a la más antigua (índice `grabaciones_de_clase_clase_id_grabada_en_idx`): `{ id, titulo, grabadaEn, duracionSegundos, provisional: boolean, descargable: boolean }`. Nunca `record_id`, `meeting_id`, `clave_objeto`, `tamano` ni estado de pago.
- **Riesgo aceptado (R-25), escrito:** mientras sea el reproductor del proveedor, la URL que devuelve la ruta 14 no lleva firma, contiene el identificador de la grabación y se puede compartir fuera de la clase; la plataforma solo la entrega a quien pasa la cadena de la ruta, pero no puede retirarla. **Es la única excepción** a «ningún cuerpo lleva `recordId`» de la plantilla de autorización.

### §E-01d.3. Las rutas del admin y el borrado
- **Ruta 15**, `GET /api/admin/grabaciones?antiguedad=todas|mas-de-un-ano&cursor=&cursorGrabadaEn=&limite=`, con **su propia marcadora** (id y `grabada_en` de la última fila; nota de 01c, T-11), nunca el recorrido de otra lista: `{ id, titulo, grabadaEn, duracionSegundos, provisional, clases: {id, nombre}[], origen: "clase" | "sala" | "sin-sesion" }` **(M-01: `origen` reemplaza a `deSala`)**. Cómo se calcula: `"clase"` si su sesión existe y tiene clase; `"sala"` si su sesión existe y no tiene clase; `"sin-sesion"` si `sesion_id` es nulo. Una sala con grabaciones no se puede borrar (solo se borra una sala que no se abrió, N-10, y una sala sin abrir no graba), así que `"sin-sesion"` solo sale del borrado definitivo de una clase antes de 01e (sus sesiones caen en cascada y la llave queda nula): **la nota de 01c sobre `borrarSala` con grabaciones queda resuelta** (no ocurre). Los mensajes de validación de `antiguedad`, `cursor`, `cursorGrabadaEn` y `limite` van **sin prefijo literal** (como `listaDeSesionesConsultaSchema`: `validarParametros` arma «campo: no es válido»), así que no tocan la lista de `errores-ch3-r2` (C-36).
- **Ruta 17**, `DELETE /api/admin/grabaciones/:grabacionId?confirmar=borrar`: lápida (`estado = 'borrada'`, conserva `record_id`, `titulo` y `grabada_en`; §E2.3) y `grabacionDeClase.deleteMany` de sus referencias, en una transacción. **Qué pasa en el proveedor es DH-28** (la advertencia del humano: nada se borra del proveedor sin copia verificada).
- **Rutas 16 (uso) y 18 (reintentar la copia)** **(corrige §D-3)**: hablan de nuestras copias; van con la copia (DH-27).

### §E-01d.4. El `iframe` (diseño fijado para 01g2)
- **La URL:** solo la de la ruta 14 (`tipo: "reproductor"`), que sale de `getRecordings`; ningún dominio en el código ni en las pruebas (las pruebas usan una URL de ejemplo propia).
- **Política de seguridad del frontend hoy:** no hay ninguna (`frontend/index.html` no lleva CSP, no hay `_headers` ni Caddyfile en `infra/`): el `iframe` carga. **Para DEPLOY:** si se agrega una CSP, su `frame-src` debe incluir el origen del reproductor del proveedor (de configuración, no del código); es un cambio de `infra/` o de la configuración de Cloudflare y lo decide el humano entonces (fila nueva de `ESTADO.md` §3).
- **Atributos:** `sandbox="allow-scripts allow-same-origin"`, `allow="fullscreen"` con `allowFullScreen`, `referrerPolicy="no-referrer"`, `loading="lazy"` y `title` («Reproductor de {título}»). Qué rompe cada uno: sin `allow-scripts`, el reproductor (una aplicación de JavaScript) queda en blanco; sin `allow-same-origin`, su origen se vuelve opaco y no puede leer sus propios archivos (diapositivas, audio, video); con los dos, sigue aislado de nuestra página porque es de otro origen. Sin `allow-popups` ni `allow-downloads`: el reproductor no abre ventanas ni descarga (no lo necesita). `no-referrer`: el proveedor no recibe la dirección de la página de la clase.
- **Qué se puede detectar y qué no:** un `iframe` de otro origen dispara `load` también cuando su página es un 403 o una página de error del navegador, y `error` no se dispara por un HTTP de error; su contenido no se puede leer. **No se puede saber de verdad si el reproductor cargó.** Lo que sí se detecta: que el proveedor ya no lista la grabación (la ruta 14 da D-01 antes de pintar el `iframe`) y que la ruta 14 falla (se pinta su error, no el `iframe`). Por eso, **para cumplir «un aviso claro y el enlace, no una caja en blanco»**, el aviso y el enlace **están siempre a la vista**, debajo del `iframe`, no condicionados a un error: «Si el reproductor no carga, ábrelo en otra pestaña.» y «Abrir en otra pestaña» (textos de 01g2).
- **«Abrir en otra pestaña»:** `<a href={url} target="_blank" rel="noopener noreferrer">`. El archivo de 01g2 que lo escriba entra en la lista revisada de `_blank` de `entregas-01d-r1.ataque.test.tsx:896-908` (un C-n de 01g2, como C-26).

### §E-01d.5. Las respuestas del proveedor, B8, el cupo y `logoutURL`
- **(a) Llamada por reunión y por `recordID`:** el sondeo va por reunión y la reproducción por `recordID` (§E-01d.1 y .2). Sin PARADA.
- **(b) Firma del aviso no definida:** el aviso queda fuera de 01d y, cuando exista, solo disparará el sondeo.
- **(c) `BBB_MP4_TOKEN`:** **no entra en 01d** (ningún código lo leería). Entra con el adaptador del MP4, como variable opcional, validada en `config/env.ts`, solo con su nombre vacío en `backend/.env.example` y este comentario, literal: «# Token de la API del MP4 del proveedor (Bearer). Va solo en backend/.env. El proveedor da uno predeterminado y se cambia desde su panel: al cambiarlo, ponlo aquí y reinicia la API y el worker; el anterior deja de servir.» Nunca en código ni pruebas (decisión 6).
- **(d) Copiar también las anteriores:** el diseño no lo impide: la copia se encola sobre **todas** las grabaciones `pendiente` (sin límite de antigüedad) cuando la fuente está disponible (§E-01d.1).
- **(e) Proteger los archivos del reproductor:** se descarta §11.2 B; el `iframe` siempre lleva el aviso y el enlace (§E-01d.4).
- **(f) Cupo por sala = tamaño del grupo + 3:** hoy `ENVIVO_CUPO_POR_SALA` es global (`config/envivo.ts`), `abrirSala` recibe ese cupo y suma 3 para los moderadores (`MODERADORES_POR_ENCIMA_DEL_CUPO`, `adapters/live/bbb.ts:29`), y la regla de sala llena (`decidirEntradaDeAsistente`) usa el mismo cupo. La propuesta: el cupo de cada sesión = alumnos inscritos de la clase (en una sala, las personas invitadas más los alumnos de las clases invitadas), con `ENVIVO_CUPO_POR_SALA` como tope; el proveedor recibe ese cupo + 3. Cambia: una consulta de conteo al entrar como moderador (y al decidir la entrada de un asistente), `core/envivo/entrada.ts` (`cupoDeLaSesion(grupo, tope)`) y los handlers de las rutas 5 y 11 (01b y 01c), sin migración. **No es de 01d** (no toca grabaciones): **DH-30**. Como el límite del proveedor es el total de las reuniones simultáneas, el cupo por sala solo evita que una sala gaste lugares que no necesita.
- **Retención en el proveedor:** con la copia verificada, borrar la del proveedor a los N días: **DH-31**.
- **B8 (la clase terminada sigue en «Próximas»):** con el sondeo, una llamada más por corrida, `getMeetings` (las reuniones que el proveedor tiene en curso, una sola llamada): toda sesión con `abierta_en`, todavía en su horario y que no aparece entre las reuniones en curso, se marca cerrada; «Próximas» y la lista de la clase la pasan a «Anteriores» aunque no haya llegado su hora de fin; «Iniciar» la vuelve a abrir y borra la marca. Pide **una columna nueva** (`termina_en` no se puede adelantar: su `CHECK` lo ata al inicio y la duración) y tocar las consultas de 01b y 01c (lista, cursor y «Próximas»). **DH-29, con la PARADA-1 y su SQL** (§E-01d.8).
- **B9 (`logoutURL`):** **DH-32**.

### §E-01d.6. "Se toca", "No se toca", lista cerrada, C-n, vigiladas e inventarios
**"Se toca": 30 archivos (corregido por M-01 y M-03)** (por `rg -n "grabacion|Grabacion|schedule|COLA_|sesiones-y-cadena|lecturas-fx|TABLA|POLITICAS|queryRaw|readFileSync|readdir" backend/src backend/test shared/src frontend/src/lib --glob '!**/.env' --glob '!**/.env.*'` y lectura de `bbb.ts`, `adapters/queue/index.ts`, `workers/index.ts`, `shared/src/index.ts` y la migración de 01b). Con la recomendada de DH-27 (la copia, fuera). **No se parte:** llega a 30 con `shared/src/index.ts` (los esquemas nuevos se exportan por nombre) y con la lista cerrada E6 (el SQL etiquetado del bloqueo de M-03); de los 30, cuatro son C-n de una línea y dos son listas cerradas de una línea. El único corte posible (el registro y el sondeo por un lado, las rutas por otro) dejaría una subentrega sin nada que la API pueda mostrar y otra que lee lo que la primera escribe; las dos tocarían los mismos `shared/`, `adapters/db/grabaciones.ts` y dobles.
1. `shared/src/envivo.ts` (esquemas de §E-01d.2 y .3; códigos D-01 y `GRABACION_NO_ENCONTRADA`)
2. `backend/src/core/envivo/grabaciones.ts` (nuevo: qué se registra, la ventana del sondeo, el tipo de reproducción por estado, la marcadora)
3. `backend/src/core/envivo/grabaciones.test.ts` (nuevo)
4. `backend/src/core/envivo/fuentes-de-grabaciones.ts` (nuevo: los puertos `ProveedorDeGrabaciones` y `FuenteDelVideo`, separados de `ProveedorDeAula`, que **no cambia**)
5. `backend/src/core/eventos/envivo.ts` (las colas `SONDEO_GRABACIONES` y `COPIAR_GRABACION` y sus datos)
6. `backend/src/core/eventos/envivo.test.ts`
7. `backend/src/adapters/live/bbb.ts` (`grabacionesDeReuniones` y `reproductorDe`, con el mismo lector de `getRecordings` de `listarGrabaciones`)
8. `backend/src/adapters/live/bbb.test.ts` (casos nuevos al final)
9. `backend/src/adapters/live/index.ts` (`crearProveedorDeGrabaciones`; la fuente del video por omisión, `disponible: false`)
10. `backend/src/adapters/db/grabaciones.ts` (nuevo)
11. `backend/src/adapters/db/index.ts`
12. `backend/src/adapters/queue/index.ts` (`programar`)
13. `backend/src/adapters/queue/colas.ts`
14. `backend/src/handlers/envivo/grabaciones.ts` (nuevo: rutas 13, 14, 15 y 17)
15. `backend/src/app.ts`
16. `backend/src/workers/envivo.ts` (nuevo: el sondeo; la copia solo encola si la fuente está disponible)
17. `backend/src/workers/index.ts`
18. `backend/src/worker.ts` (la programación del sondeo)
19. `backend/test/proveedor-de-aula-en-memoria.ts` (los dobles de los dos puertos nuevos)
20. `backend/test/ayudas-envivo.ts`
21. `backend/test/envivo-grabaciones.integracion.test.ts` (nuevo)
22. `backend/test/envivo-grabaciones-autorizacion.integracion.test.ts` (nuevo)
23. `backend/test/worker-envivo-grabaciones.integracion.test.ts` (nuevo)
24. `backend/test/clases-archivadas-matriz.integracion.test.ts` (**lista cerrada**, N-04: en `POLITICAS` se agregan **solo** `GET /api/clases/:claseId/grabaciones` y `POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion`, las dos `lectura`; el `HEAD` lo deriva la `TABLA` de la línea 132 sola, y agregarlo a mano lo repetiría)
25. `backend/test/sesiones-y-cadena.ataque.test.ts` (**C-33**)
26. `backend/test/lecturas-fx-r1.ataque.test.ts` (**C-34** y **C-34b**)
27. `backend/test/lecturas-fx-r2.ataque.test.ts` (**C-35**)
28. `frontend/src/lib/errores-ch3-r2.ataque.test.ts` (**C-36**)
29. `shared/src/index.ts` (M-01: exporta por nombre `shared/src/envivo.ts`; suma los esquemas, tipos y códigos nuevos)
30. `backend/test/bloqueo-usuario.integracion.test.ts` (**lista cerrada**, E6 de las líneas 697-737: `adapters/db/grabaciones.ts` usa SQL etiquetado (el `FOR SHARE` de M-03 y el `INSERT … SELECT` de las referencias): el título suma «grabaciones.ts» y la lista ordenada suma `"grabaciones.ts",` después de `"gestion-de-usuarios.ts",`, con el comentario «// ENVIVO-01d (§E-01d.1, M-03): grabaciones.ts (el FOR SHARE de las clases en orden de id antes de registrar, y las referencias con un INSERT … SELECT).»)

Más `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` (entra en el commit, decisión del humano) y las filas de `docs/ESTADO.md`, del orquestador, fuera del conteo.

**"No se toca"** (base `9271877`): `core/envivo/proveedor.ts` (`ProveedorDeAula`), `core/envivo/entrada.ts` y `sesiones.ts`, `handlers/envivo/sesiones.ts` y `salas.ts`, `adapters/db/sesiones-en-vivo.ts`, `salas.ts` y `proximas.ts`, `config/`, `middleware/`, `backend/prisma/` (sin migración en 01d), `infra/`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, todo `frontend/src` salvo C-36, y toda otra `*.ataque`. Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**C-n (los aplica el tester):**
- **C-33, ronda 0** (texto fijo): `sesiones-y-cadena.ataque.test.ts:606-…`: el título suma «, ENVIVO-01b, ENVIVO-01c y ENVIVO-01d» en lugar de «, ENVIVO-01b y ENVIVO-01c»; la lista ordenada suma exactamente seis entradas, en su lugar alfabético: `"DELETE /api/admin/grabaciones/:grabacionId"`, `"GET /api/admin/grabaciones"`, `"GET /api/clases/:claseId/grabaciones"`, `"HEAD /api/admin/grabaciones"`, `"HEAD /api/clases/:claseId/grabaciones"` y `"POST /api/clases/:claseId/grabaciones/:grabacionId/reproduccion"`; el comentario suma: «ENVIVO-01d, C-33 (§E-01d.2 y .3, rutas 13, 14, 15 y 17): se agregan exactamente las 6 entradas de las grabaciones: GET y HEAD de /api/clases/:claseId/grabaciones; POST de /api/clases/:claseId/grabaciones/:grabacionId/reproduccion; GET y HEAD de /api/admin/grabaciones; DELETE de /api/admin/grabaciones/:grabacionId. Ninguna crea cuentas ni cambia roles y ninguna es pública.».
- **C-34, ronda 0 bis** (la cifra la da el código): `lecturas-fx-r1.ataque.test.ts:805-849`: suma `"adapters/db/grabaciones.ts:<n>",` en su orden (después de `exportacion-de-calificaciones.ts`), con el comentario «ENVIVO-01d, C-34 (§E-01d.6): listarGrabacionesDeClase, leerGrabacionDeClase y listarGrabacionesAdmin corren en la instantánea única. El conteo es del texto del archivo; el número lo declara el programador.».
- **C-34b, texto fijo** (lo aplica el tester antes del cierre de 01d; pedido por el manager en `revision.md`, "Verificación del resumen — ENVIVO-01d"): en `lecturas-fx-r1.ataque.test.ts:758`, el título del caso cambia; **ninguna aserción cambia**. La lista (líneas 805-853, con C-34 aplicada) suma 35 lecturas: 1 + 2 + 1 + 4 + 2 + 4 + 1 + 5 + 2 + **3** + 1 + 2 + 2 + 2 + 1 + 2. Como C-2 y C-6, se cambia solo el texto del título:
  - **Ancla** (aparece una sola vez): «la opción solo se puede activar dentro de adapters/db: ningún archivo fuera de adapters/db nombra enTransaccion, instantaneaUnica o isolationLevel, index.ts no reexporta enTransaccion, isolationLevel solo vive en cliente.ts y la opción solo se pide en las treinta y dos lecturas (cuatro de clases, una de clases archivadas, una del conteo de borrado, dos del muro, dos de tareas, cuatro de entregas, dos de calificaciones, dos de recursos, dos de dudas, una de la exportación, dos de gestión de usuarios, una de movimientos, cinco de foros, una de sesiones en vivo y dos de salas)»
  - **Título nuevo:** «la opción solo se puede activar dentro de adapters/db: ningún archivo fuera de adapters/db nombra enTransaccion, instantaneaUnica o isolationLevel, index.ts no reexporta enTransaccion, isolationLevel solo vive en cliente.ts y la opción solo se pide en las treinta y cinco lecturas (cuatro de clases, una de clases archivadas, una del conteo de borrado, dos del muro, dos de tareas, cuatro de entregas, dos de calificaciones, dos de recursos, dos de dudas, una de la exportación, dos de gestión de usuarios, una de movimientos, cinco de foros, una de sesiones en vivo, dos de salas y tres de grabaciones)»
- **C-35, ronda 0** (texto fijo): `lecturas-fx-r2.ataque.test.ts:976-1008`: el título cambia «sesiones en vivo e invitaciones de sala; nada borra» por «sesiones en vivo, invitaciones de sala y referencias de grabaciones; nada borra», y la lista suma `"grabacionDeClase",` después de `"duda",`, con el comentario «// ENVIVO-01d, C-35 (§E-01d.3): borrar una grabación deja su lápida y borra sus referencias con deleteMany.».
- **C-36, ronda 0** (texto fijo): `frontend/src/lib/errores-ch3-r2.ataque.test.ts:262-266`: suma `"grabacionId",` después de `"salaId",`, con el comentario «// ENVIVO-01d, C-36 (§E-01d.2): el prefijo de grabacionIdSchema de shared/src/envivo.ts; quitarRutaDelMensaje deja texto legible.».

**Vigiladas:** `arquitectura-cuentas-r1.ataque.test.ts:50` y `:100` (pg-boss solo en `adapters/queue/index.ts`; los archivos nuevos de `workers/` y `core/eventos/`, sin `console.` ni `estadoPago`); `higiene-de-pruebas.integracion.test.ts` (ningún `.addHook(` ni `$transaction` nuevos; un bloqueo de tabla en una prueba lleva `NOWAIT`); `muro-c-r1.ataque.test.ts:633` (las colas de aviso no se nombran fuera de sus archivos); `lecturas-fx-r2.ataque.test.ts` (ningún `DELETE FROM`, tampoco en comentarios); `temas-01a-r3.ataque.test.ts:426` (sin `$queryRawUnsafe`); `bbb-01a-r1/r2/r3.ataque` y `bbb-01c2-r1.ataque` (las fallas del proveedor, 503 sin la URL ni el secreto; la firma con `+`); `envivo-salas.integracion.test.ts:740` (VIVO-1C34) y `envivo-sesiones.integracion.test.ts:198` (VIVO-1B06), que leen `handlers/envivo/salas.ts` y `sesiones.ts`: no cambian; el handler nuevo tiene su propia prueba de que todo `encolar` lleva el `sql` de su transacción. ATQ-VIVO-C01 (M-02 de 01c, en `envivo-01c-r1.ataque.test.ts:89`): no se toca; su nota queda para el retiro de compatibilidad. **(M-01) Pruebas que leen el código y ponen reglas al código nuevo** (por `rg -l "readFileSync|import.meta.glob|readdirSync" backend/test backend/src`):
- `calificaciones-estatico.test.ts`, CAL-1A18: `adapters/db/index.ts` no importa `adapters/queue`; los comentarios de `app.ts`, `adapters/db/index.ts` y `adapters/queue/colas.ts` no nombran `DELETE FROM`, `TRUNCATE`, `REPEATABLE READ` ni `instantaneaUnica: true`, y fuera de `adapters/db/` nadie nombra `enTransaccion`, `instantaneaUnica` ni `isolationLevel` (tampoco el worker ni el handler nuevos).
- `foros-estatico.test.ts`, FORO-1A51: en `app.ts`, `forosHandler` sigue después de `calificacionesHandler` (el handler de grabaciones se registra en cualquier lugar que no cambie ese orden); FORO-1A53: las mismas palabras prohibidas en los comentarios de `app.ts` y `adapters/db/index.ts`.
- `envivo-01a-r1.ataque.test.ts`, ATQ-VIVO-30: `core/envivo/` solo importa de `core/` y de `@campus/shared` (vale para `grabaciones.ts` y `fuentes-de-grabaciones.ts`), y `adapters/live/bbb.ts` e `index.ts` no leen `process.env`.
- `temas-01a-r1.ataque.test.ts:985` y `hilo-01c-r1.ataque.test.ts:718`: ningún `FOR KEY SHARE` nuevo (por eso M-03 usa `FOR SHARE`).
- `bloqueo-usuario.integracion.test.ts` (E6): cambia, número 30.
Ninguna de las otras cambia.

**(M-01) Las notas de `ESTADO.md` §3 con destino 01d, una por una:**
- **D-1 (01a):** VIVO-1A09 se queda sobre `listarGrabaciones` (la función interna de lectura de `getRecordings`), y `grabacionesDeReuniones` reutiliza esa misma lectura; VIVO-1D02 suma los casos del método del puerto. Resuelta.
- **D-2 (01a):** el doble de `backend/test/proveedor-de-aula-en-memoria.ts` (número 19) suma grabaciones configurables por reunión, la URL del reproductor por `recordID`, fallas configurables y la fuente del video con `disponible` configurable. Resuelta.
- **O-06 (01a):** `pedir` de `bbb.ts` lee el cuerpo **con tope**: **4 MiB** (por encima, `503 ENVIVO_NO_DISPONIBLE` con la causa «respuesta demasiado grande», sin el cuerpo), y cancela el cuerpo de una respuesta no OK (`body.cancel()`). El tope cabe con holgura en un `getRecordings` de una página del sondeo: 20 reuniones (§E-01d.1), unas pocas grabaciones por reunión y unos pocos KB por grabación (cada una trae sus formatos y metadatos), menos de 1 MiB en el peor caso que se ve hoy; el adaptador conserva su límite de 50 reuniones por llamada (VIVO-1A09), y con 50 el tope sigue sobrando. Caso en VIVO-1D02. Resuelta.
- **O-14 (01a):** `createTimeDe` exige un valor mayor que 0 (`bbb.ts:159-161`), con su caso en VIVO-1D02. Resuelta (`bbb.ts` ya está en "Se toca").
- **O-17 (01a):** cerrada sin cambio: era la regla para leer un `Content-Type` no reconocido en la comprobación 3, que quedó resuelta por decisión del humano (el MP4 no llega por `getRecordings`; §E8.9).
- **O-19 (01a):** cerrada sin cambio: `firmasEnviadas` se queda (la usa el script de comprobaciones y no sale a ningún lado); quitarla no era obligatorio.
- **La de 01c sobre `borrarSala` con grabaciones:** resuelta en §E-01d.3 (`origen`; una sala con grabaciones no se puede borrar).
- **La de 01c sobre el orden «sala, después grabación» (T-10):** resuelta por M-03 (primero la clase).
- **La de 01c sobre VIVO-1C34 y VIVO-1B06:** en "Vigiladas", arriba.
- **La de 01c sobre `GET /admin/grabaciones` con su marcadora (T-11):** resuelta en §E-01d.3.
- **La de 01c sobre ATQ-VIVO-C01 (M-02):** no es de 01d (01d no toca las salas); se reasigna al retiro de compatibilidad.
- **La de 01g1 sobre `proximaClaseEnVivoSchema` como unión:** reasignada (§E-01d.8).
- **Las de las dos respuestas del proveedor y la del 2026-11-30:** resueltas en §E-01d.1 a .5 y §E-01d.8.

**Inventarios:** (1) pruebas que leen el código: las cuatro de los C-n, la matriz de archivadas y E6 (listas cerradas), y las reglas de M-01 en "Vigiladas". (2) Conducta por conteo: el consumidor del sondeo se registra con sus colas como parámetro (como `registrarConsumidores`, N-06), para no competir con `worker-consumidor` ni con `worker-correo-de-cuenta`; las pruebas del sondeo usan el doble y nunca llaman al proveedor. (3) Mutaciones que cambian lo que se ve: registrar (crea filas y referencias), borrar (lápida y referencias fuera); en el frontend, 01g2 e 01i. (4) Claves de caché: ninguna en 01d. (5) Listas paginadas con respuesta de mutación: ninguna. (6) El foco: sin interfaz en 01d.

### §E-01d.7. Autorización, pruebas, textos y comprobación humana
**Autorización (plantilla de §"Pruebas requeridas")**, un caso por ruta y actor (`VIVO-1D20` a `VIVO-1D29`): rutas 13 y 14, estudiante inscrito, maestro de la clase y admin pasan; sin token 401; cambio de contraseña pendiente 403; alumno restringido 403 `ACCESO_RESTRINGIDO`; clase ajena o inexistente 403 `SIN_ACCESO_A_LA_CLASE` con el mismo cuerpo; una grabación de otra clase o de una sala por la ruta de esta clase 404 `GRABACION_NO_ENCONTRADA` («Esa grabación ya no existe.», sin firmar ni preguntar al proveedor); clase archivada según la `TABLA` (`lectura`). Rutas 15 y 17: solo el admin; estudiante y maestro 403 `ROL_NO_PERMITIDO`. Ningún cuerpo lleva `estadoPago`, `accesoRestringido`, `meetingId`, `clave_objeto`, `checksum` ni `BBB_SECRET`; `recordId` solo dentro de la URL del reproductor de la ruta 14 (R-25).

**Pruebas requeridas:**
- **VIVO-1D01** (`core/envivo/grabaciones.test.ts`) La ventana del sondeo (30 días, por `abierta_en`), las páginas de 20 con su marcadora, qué grabaciones se registran (solo las de una reunión nuestra), el tipo de reproducción por estado (`pendiente` y `fallida`: reproductor; `lista`: video; `borrada`: no se reproduce), la marcadora de la ruta 15, el `origen` de una grabación (clase, sala, sin sesión) y el rechazo de una URL del reproductor del mismo origen que la API (N-01).
- **VIVO-1D02** (`bbb.test.ts`) `grabacionesDeReuniones` (varias, una sola, ninguna, con `<root>` y con `<response>`, entidades `&amp;`) y `reproductorDe` (el formato `presentation`; sin él, `null`; una URL que no es `https` en production, rechazada); los fallos dan 503 sin la URL ni el secreto. **O-06:** una respuesta de más de 4 MiB da 503 «respuesta demasiado grande» sin leerla entera; un no-OK cancela su cuerpo (espía de `body.cancel()`); una de 20 reuniones con varias grabaciones cada una cabe. **O-14:** `createTime` 0 se rechaza.
- **VIVO-1D03** (`envivo-grabaciones.integracion.test.ts`) Registrar: crea en `pendiente` con su clave fija y las referencias de la clase y de sus vinculadas (activas y archivadas); una de sala, sin referencias; otra corrida no duplica; una lápida no se vuelve a registrar; una reunión que no es nuestra se ignora.
- **VIVO-1D04** (ídem) La ruta 13: solo las de esa clase, sin las `borradas`, en orden, de 20 en 20 con la marcadora; `provisional` y `descargable` correctos.
- **VIVO-1D05** (ídem) La ruta 14: con el doble, `tipo: "reproductor"` y la URL del doble; `Cache-Control: no-store`; sin el formato, 409 D-01; una URL del doble con el origen de la API, 409 D-01 (N-01); el proveedor caído, 503; una `lista` (armada en la prueba), `tipo: "video"` con URL prefirmada de nuestro almacén. **(M-02)** Con el log de la API capturado (como las pruebas de `logs-*`), ni la URL del reproductor ni el `recordID` aparecen en ninguna línea, ni en la petición que responde 200 ni en la que responde 409 o 503.
- **VIVO-1D06** (ídem) Las rutas 15 y 17: la lista del admin con sus clases y las de sala; borrar deja la lápida, quita las referencias, ya no aparece en la 13 ni en la 15, y en el proveedor hace lo que decida DH-28.
- **VIVO-1D07** (`worker-envivo-grabaciones.integracion.test.ts`) El sondeo de punta a punta con el doble: una sesión abierta hace 2 días con una grabación publicada queda registrada; una abierta hace 31 días no se pregunta; con 45 sesiones, tres páginas y tres llamadas (20, 20 y 5); **(M-02)** el proveedor caído en una página: esa página no registra nada, el trabajo termina sin error, el log tiene **un** aviso `warn` con la llamada y el número de reuniones, sin la URL de la cuenta, el secreto, los `meetingID` ni los `recordID`, y las otras páginas sí se registran; una falla de la base (el doble del adaptador de la base lanza) **se propaga**: el trabajo falla y pg-boss lo reintenta; con la fuente «no disponible» no se encola ninguna copia; con un doble «disponible», se encola una copia por cada `pendiente`, también las de hace más de 30 días.
- **VIVO-1D08** (ídem) La programación: `SONDEO_GRABACIONES` existe con su cron y una sola corrida a la vez.
- **VIVO-1D09** (`envivo-grabaciones.integracion.test.ts`; M-03) El registro y el borrado definitivo de la clase de la sesión, a la vez, **en los dos órdenes de llegada**, con las ayudas de `backend/test/ayudas-concurrencia.ts` y las reglas de `AGENTS.md`, "Bloqueos en las pruebas": (a) el borrado retiene la clase `FOR UPDATE` dentro de una transacción con `timeout` explícito mayor que su espera; el registro se da por formado solo cuando `formadasDetrasDe` lo ve esperando **esa fila** de la clase (`wait_event` `transactionid` o `tuple`), y al soltar, el borrado termina 200 y el registro termina sin error (ni `40P01` ni `23503`), con **un solo resultado (M-04)**: la grabación queda registrada en `pendiente`, con `sesion_id` nulo y sin referencias; la ruta 15 la muestra con `origen: "sin-sesion"`; ninguna ruta 13 la lista; el doble del proveedor no recibió ningún borrado; y una segunda corrida del sondeo no la duplica ni pregunta por esa reunión; (b) el registro retiene su `FOR SHARE` de la clase (el doble del proveedor demora la escritura dentro de la transacción) y el borrado se forma detrás de esa fila; al soltar, los dos terminan, el borrado con 200 y las grabaciones con `sesion_id` nulo. En ninguno de los dos hay `40P01` ni 500 para el administrador. Ningún bloqueo de tabla.
- **VIVO-1D10** (ídem) Cada `encolar` de los handlers y workers nuevos lleva el `sql` de su transacción (como VIVO-1B06).
- **VIVO-1D20 a 1D29:** la autorización, arriba.

**Textos nuevos del servidor, para aprobar** (`shared/src/envivo.ts` o `core/`): **D-01** `GRABACION_NO_DISPONIBLE` 409 «No pudimos abrir esta grabación: el proveedor ya no la tiene.». Ya aprobado: `GRABACION_NO_ENCONTRADA` 404 «Esa grabación ya no existe.» (§D-3). Los de la interfaz («Grabaciones», «Provisional», «Si el reproductor no carga, ábrelo en otra pestaña.», «Abrir en otra pestaña», el vacío) los trae la enmienda de arranque de 01g2. **`DESIGN.md`:** nada en 01d (sin interfaz).

**Comprobación humana:** ninguna en 01d (no hay pantalla). La primera es la de 01g2: una clase en vivo grabada aparece en Recursos y el reproductor se ve incrustado, con el aviso y el enlace.

**Pasos y verificación (N-03; 01d toca `shared/`, `AGENTS.md`, "Si un encargo toca `shared/`"):** (1) el orquestador lleva DH-27 a DH-32 y D-01 al humano; (2) programador, en el orden de `CLAUDE.md`: `shared/src/envivo.ts` e `index.ts` y `npm run build` de `shared/`; `core/` con sus pruebas; `adapters/` (live, db, queue); el handler y `app.ts`; el worker; los dobles y las pruebas de integración; las listas cerradas (matriz y E6); (3) en `backend/` (con Docker Desktop y, antes, la pregunta de "Trabajo en paralelo"), `npm run lint` y `npx vitest run test/envivo test/worker-envivo-grabaciones.integracion.test.ts test/clases-archivadas-matriz.integracion.test.ts test/bloqueo-usuario.integracion.test.ts src/core/envivo src/core/eventos src/adapters/live src/config`; después, en `frontend/`, `npm run lint` y `npx vitest run src/lib src/features/envivo`, una suite detrás de otra; (4) tester: ronda 0 (C-33, C-35 y C-36) y ronda 0 bis (C-34), y ataques; (5) manager: `build` de `shared/` y las **dos suites completas**, la del backend y después la del frontend; commit.

### §E-01d.8. Para el humano: decisiones y la PARADA propuesta
- **DH-27 · ¿La copia del MP4 se construye en 01d o con su adaptador?**
  - **(a) Recomendada: con la subentrega del adaptador del MP4.** 01d deja el puerto, su adaptador «no disponible» y el gancho del sondeo que encola las copias cuando la fuente esté disponible (incluidas las anteriores). La copia (subir en flujo, verificar tamaño y tipo, marcar lista, borrar en el proveedor a los N días, reintentar) y las rutas 16 (uso) y 18 (reintentar) llegan juntas cuando haya API: así no se construye código que hoy no puede correr y 01d queda en 30 archivos. Es la que ya sigue del orden que fijaste (la subentrega del adaptador, cuando llegue la API). **Nota para esa subentrega (N-05):** como el sondeo encola la copia de cada `pendiente` en cada corrida, el id del trabajo de `COPIAR_GRABACION` será el id de la grabación (o una clave única), para no encolarla dos veces mientras se copia.
  - (b) En 01d, ejercida con un doble del puerto: unos 8 archivos más (pasa de 30: habría que partir 01d) y código sin uso real hasta la API.
- **DH-28 · Borrar una grabación provisional (sin copia).** Tu advertencia: nada se borra del proveedor sin copia verificada.
  - **(a) Recomendada: «Borrar» la quita de la plataforma (lápida) y no la borra del proveedor,** donde sigue en su panel. Cuando haya copia, borrar la quita de los dos lados (como E-04).
  - (b) Borrarla también del proveedor (contradice tu advertencia: se perdería sin copia).
  - (c) No dejar borrar una grabación provisional.
- **DH-29 · B8: la clase terminada sale de «Próximas» al terminar el aula, no a su hora de fin.**
  - **(a) Recomendada: sí, en una subentrega corta de backend, «01d2 · ajustes de la sesión en vivo», después de 01i y antes de la Enmienda 10** (las recurrentes tocan las mismas consultas), junto con DH-30 y DH-32 si los apruebas. Pide la migración nueva de la **PARADA-1**. **Ojo: 01d2 agrega un paso al orden que fijaste** (01d → 01g2 → 01e → 01i → **01d2** → Enmienda 10 → adaptador del MP4); por eso va como tu decisión. (Detalle para la enmienda de 01d2: si el grupo cambia después de abrir el aula, el cupo que recibió el proveedor y el que decide la entrada se separan.)
  - (b) Dejarlo como está hasta el encargo de UX (sale de «Próximas» a su hora de fin, como hoy).
- **DH-30 · El cupo de cada sesión = tamaño del grupo + 3 (respuesta f).**
  - **(a) Recomendada: sí, en 01d2,** con `ENVIVO_CUPO_POR_SALA` como tope (sin migración; toca las rutas de entrada de 01b y 01c). Como DH-29, depende del paso nuevo 01d2 en tu orden.
  - (b) Seguir con el cupo global.
- **DH-31 · ¿Cuántos días se conserva la copia del proveedor después de verificar la nuestra?** (Antes, 30; el proveedor cuenta los tres formatos en su almacenamiento.)
  - **(a) Recomendada: 7 días.** Da tiempo a revisar la copia y a volver a copiar si algo falla, y libera pronto el espacio del proveedor. Aplica con el adaptador.
  - (b) 30 días (lo decidido el 2026-11-24). (c) Otro número.
- **DH-32 · `logoutURL` (B9): al terminar el aula, volver a la plataforma.**
  - **(a) Recomendada: en 01d2** (toca `create` del adaptador y la configuración de la API: unos 4 archivos y sus pruebas), junto con las otras dos. **Ojo: esto mueve `logoutURL` fuera de 01d, donde lo pusiste con DH-24 (a) el 2026-11-26**, y depende del paso nuevo 01d2.
  - (b) En 01d, como decidiste con DH-24 (a): suma esos archivos a 01d, que pasaría de 30 y habría que partirla. (c) En el encargo de UX después de ENVIVO.
- **PARADA-1 (solo si DH-29 es a): migración nueva, compatible hacia atrás (solo agrega).** No se aplica nada hasta tu aprobación por escrito:
  ```sql
  -- ENVIVO-01d2 (propuesta; PARADA-1): la hora en que el proveedor dejó de tener en curso el aula de
  -- una sesión que se abrió. NULL mientras está abierta o si nunca se abrió; «Iniciar» la vuelve a NULL.
  ALTER TABLE "sesiones_en_vivo" ADD COLUMN "cerrada_en" TIMESTAMPTZ(3);
  ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_cerrada_tras_abrir"
    CHECK ("cerrada_en" IS NULL OR "abierta_en" IS NOT NULL);
  -- El sondeo busca las abiertas sin cerrar dentro de su horario.
  CREATE INDEX "sesiones_en_vivo_abiertas_sin_cerrar_idx" ON "sesiones_en_vivo"("termina_en")
    WHERE "abierta_en" IS NOT NULL AND "cerrada_en" IS NULL;
  ```
  Con ella, «Próximas» y la lista de una clase usan `termina_en >= ahora AND cerrada_en IS NULL` (y «Anteriores», lo contrario), el cursor de la lista compara con la misma regla, y el puerto `ProveedorDeAula` suma `reunionesEnCurso()` (`getMeetings`), un método nuevo (sus dobles lo implementan). La enmienda de arranque de 01d2 lo detallaría.
- **No hay otra migración en 01d.** El reproductor provisional cabe en el esquema (§E6.8): `pendiente` es el provisional, la clave del objeto es fija desde el registro y la URL del reproductor no se guarda.
- **Notas que siguen en `ESTADO.md` con otro destino:** `proximaClaseEnVivoSchema` como unión por `tipo` (fila de 01g1): no entra en 01d, porque cambiarla obliga a tocar `features/clases`; va a 01g2 si su enmienda lo admite o al retiro de compatibilidad. DH-22 (b) (marcar cada invitado que ya no vale): solo si lo pides.
- **Filas nuevas para `ESTADO.md` §3 que deja esta enmienda** (las escribe el orquestador):
  - **(N-06)** «ENVIVO-01d: si el proveedor responde 503 al sondeo de grabaciones durante horas o días, hoy solo se entera quien lea los logs (un aviso `warn` por página fallida, §E-01d.1). Agregar una alerta (por ejemplo, tras N corridas seguidas fallidas) por el canal de monitoreo que se elija; la alerta distingue las grabaciones descartadas (una reunión que no es nuestra, una sesión ya borrada) de las fallas del proveedor, y no repite el mismo aviso en cada corrida mientras la falla siga | DEPLOY | `plan.md`, §E-01d.1».
- **Para la enmienda de 01g2:** una fila con `duracionSegundos: null` omite la duración (o pone un texto fijo aprobado), nunca «0 min».
- **Para la enmienda de 01e** **(resuelta en §E-01e.3: el registro reintenta)**: un vínculo creado entre la primera lectura del registro y su `FOR SHARE` deja a la vinculada sin la referencia de esa grabación; lo cubre `copiarReferenciasDeOrigen` al vincular (si el registro ya confirmó) o, si no, un caso propio de 01e que lo fije.
  - «ENVIVO-01d: si DEPLOY agrega una CSP al frontend, su `frame-src` incluye el origen del reproductor del proveedor, de configuración; con ese mismo origen, la ruta 14 rechaza también una URL del reproductor con el origen de la página (`URL_PUBLICA_FRONTEND`; N-01) | DEPLOY | `plan.md`, §E-01d.2 y §E-01d.4».
  - «ENVIVO-01d (N-05): en la subentrega del adaptador del MP4, el id del trabajo de `COPIAR_GRABACION` es el de la grabación (o una clave única), porque el sondeo la encola en cada corrida | La subentrega del adaptador del MP4 | `plan.md`, §E-01d.8 (DH-27)».

## §E9. Enmienda 9 (2026-11-26): ENVIVO-01h2, correcciones de la comprobación humana antes del PR
Base: **`2e6f273`** (01h: código en `b4e0493`; ESTADO y bitácora en `2e6f273`). Fuente: `aprobacion.md`, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)", partes A y B. **§E9 manda en lo que toca a 01h2**; E (clases recurrentes) será la Enmienda 10 y F la registra el orquestador en `ESTADO.md`. Búsquedas con la exclusión de §E1.4; `backend/.env.example` se leyó solo por su ruta explícita. **Sin PARADA:** nada pide migración; el único archivo de `backend/` es `backend/.env.example` (comentarios y el valor de ejemplo).

**Lo que el humano aprueba, en llano (corregido por M-01):** la barra inferior del administrador, en el teléfono, se podrá deslizar de lado y siempre mostrará el destino en el que estás. La del alumno y la del maestro no cambian en nada (el cambio solo se aplica a la barra del administrador). El formulario de una sala (y el de una clase en vivo) llevará el foco al primer dato que falta, y el error de «Invitados» quedará ligado a su título; el buscador de personas, también. `backend/.env.example` explicará el cupo del plan gratis (27) con tu texto. Lo demás de B va a `ESTADO.md` con su destino. Hay tres decisiones: DH-24 (el `logoutURL`), DH-25 (las correcciones del foro) y DH-26 (el valor de ejemplo del cupo). No hay textos nuevos de la interfaz.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | A1: la barra inferior del admin | §E9.1 |
| 2 | A2: el cupo en `backend/.env.example` y su fila de `ESTADO.md` | §E9.2 |
| 3 | B3 a B9: diagnóstico y destino de cada uno | §E9.3 |
| 4 | "Se toca" (14), "No se toca", lista cerrada (vacía), C-n (ninguno), vigiladas e inventarios | §E9.4 |
| 5 | `DESIGN.md`, literal | §E9.5 |
| 6 | Pruebas `VIVO-1H2-01` a `VIVO-1H2-10`, comprobación humana y `CLAUDE.md` al cierre | §E9.6 |
| 7 | Para el humano: DH-24, DH-25 y DH-26 | §E9.7 |
| M | Corrección de la revisión del manager (2026-11-26): M-01 (el desplazamiento solo en la barra del administrador, en la `ul`), N-01 (sin `justify-center-safe`), N-02 (el foco del buscador), VIVO-1H2-01 con 576/310, B6 con un solo destino, los textos de `CLAUDE.md` y DH-26 | §E9.1, §E9.2, §E9.4 a §E9.7 |

### §E9.1. A1: la barra inferior del administrador a 360 px
- **Diagnóstico** (`components/layout/barra-navegacion.tsx`): por debajo de 768 px la `nav` es `fixed inset-x-4` (en 360 px le quedan unos 326 px por dentro) con `flex … justify-center`, y su `ul` pone los destinos de 72 px de ancho con 12 px entre ellos (§7.4), sin desplazamiento (`overflow` visible). Con siete destinos la lista mide más que la `nav`, y `justify-center` la desborda **por los dos lados**: por eso «Inicio» queda fuera por la izquierda y «En vivo» por la derecha, sin manera de alcanzarlos. La barra es **compartida por los tres roles**, pero el alumno y el maestro tienen un solo destino y su lista de clases no se pinta por debajo de 768 px (§7.4): para ellos cabe y no cambia nada. El desborde existía ya con seis destinos (ADMIN-01g) si su ancho pasaba de 326 px; jsdom no mide y no se puede afirmar desde las pruebas: lo decide la comprobación humana. El remedio sirve para cualquier número.
- **(a) Recomendada: desplazamiento horizontal con el destino activo a la vista,** el mismo patrón que las secciones de una clase (§7.16, `SeccionesDeClase`, CLASES-03c):
  - **(Corregido por M-01.) Solo en la barra del administrador, y en la `ul`, no en la `nav`.** `overflow-x: auto` convierte también `overflow-y` en `auto` y recorta en los dos ejes: en la `nav` de los tres roles cortaría la sombra de vidrio del destino activo del alumno y del maestro (§7.2, "Contenedor con desplazamiento propio") y, con el anillo por dentro, movería su foco. Por eso **la `nav` no cambia en ningún rol** (su línea queda tal cual, con `justify-center`), y la `ul` suma, **solo cuando `rol === "admin"`** (con `cn`, como el activo de cada enlace), en una sola cadena: `relative min-w-0 sin-sombra-de-vidrio max-md:overflow-x-auto`. La `ul` del alumno y del maestro conserva exactamente su clase de hoy (`flex gap-3 md:flex-col`).
  - **Por qué esta y no la `ul` desplazable para todos (la otra que acepta el manager):** con `sin-sombra-de-vidrio` en la `ul` de los tres roles, el destino activo del alumno y del maestro perdería su sombra (la utilidad la anula en todo su subárbol), que es un cambio visible; sin ella, el recorte de la `ul` (56 px de alto, lo mismo que el enlace) la cortaría. Solo la del administrador puede desplazarse sin cambiar nada que se vea: todo `/admin` es opaco (`CONTEXTO_POR_ROL`), el opaco ya anula `--shadow-glass`, y `sin-sombra-de-vidrio` lo deja escrito como pide §7.2.
  - **H6-1** se cumple: la cadena con `max-md:overflow-x-auto` lleva `relative` en la misma línea (`components/ui/desplazamiento-posicionado-h6.test.ts`). `relative` hace además de la `ul` el ancestro posicionado de sus enlaces, así que su `offsetLeft` ya es relativo al contenedor que desplaza.
  - **N-01, sin `justify-center-safe` ni `mx-auto`:** la `nav` sigue con `justify-center`; la `ul`, como elemento flexible con `min-w-0` y desplazamiento propio, se encoge al ancho de la `nav` y desplaza por dentro desde su inicio, así que no desborda por ningún lado; cuando cabe, mide lo que su contenido y `justify-center` la centra. No depende de `safe center` (Safari 17.6 o más) ni de márgenes automáticos, y la `nav` de los tres roles no cambia.
  - Los enlaces de destino suman `focus-visible:-outline-offset-2` **solo en el administrador** (el anillo va por dentro y el desplazamiento no lo recorta, como en `ListaDeClases`); el alumno y el maestro conservan su anillo donde está.
  - Un gancho nuevo, `useDestinoActivoALaVista(listaRef, pathname)` (`components/layout/hooks.ts`), con la ref de la `ul`: después de cada cambio de ruta, si la `ul` desborda (`scrollWidth > clientWidth`), pone su `scrollLeft` para dejar el enlace activo entero a la vista, con `desplazamientoParaVer`. En el alumno, el maestro y desde 768 px la `ul` no desborda en horizontal y el gancho no hace nada. No usa `scrollIntoView`, que podría mover la página. Con Tab, el navegador ya lleva a la vista el enlace con el foco.
  - `desplazamientoParaVer` vive hoy en `features/clases/lib.ts` y `components/` no puede importar de `features/` (`refactor-01c-r1:419`): **sube tal cual a `lib/desplazamiento-horizontal.ts`**, con sus tipos `MedidaDelPanel` y `MedidaDeOpcion` (regla 5: código de dos lugares); `features/clases/lib.ts` y `features/clases/types.ts` los reexportan con el mismo nombre, y sus pruebas (`lib.test.ts:354-385`, `opcion-en-el-panel-03c1.test.ts`) siguen igual.
  - La barra de desplazamiento queda la del navegador (en un teléfono, superpuesta y fina); un destino cortado en el borde indica que hay más. No se agrega una utilidad para ocultarla.
- **(b) Alternativa: «Más».** Los primeros cuatro destinos y un botón «Más» que abre un menú (popover) con los demás; si el destino activo está dentro, «Más» queda marcado. Cambia en `DESIGN.md` §7.4 un patrón nuevo (el menú de la barra, con su foco: abrir, `Escape`, volver al botón, `aria-expanded`), y textos nuevos («Más»). Pruebas: el reparto de los destinos, el marcado de «Más», el foco del menú y su cierre. Contra: más código, un patrón nuevo y un toque más para llegar a tres pantallas del admin.
- **Cómo se prueba (a):** jsdom no mide, así que las pruebas fijan las medidas de la `ul` y de los enlaces con `Object.defineProperty` (`scrollWidth`, `clientWidth`, `scrollLeft`, `offsetLeft`, `offsetWidth`), como `secciones-03c1.test.tsx:291-322`, y afirman el `scrollLeft` que queda y que `window.scrollTo` no se llamó. Las medidas, después del remedio: la `ul` mide por dentro lo que la `nav` menos su relleno, 326 − 16 = **310 px**, y su contenido, siete enlaces de 72 px con 12 px entre ellos, **576 px**; «En vivo» empieza en 504 y termina en 576, así que su `scrollLeft` es 576 − 310 = **266**; «Inicio», 0. La estructura y las clases se afirman sobre los elementos encontrados por su rol (la `navigation` «Navegación principal», su `list` y sus `link`), con `toHaveClass` y comparando la clase completa de la `nav` y de la `ul` del alumno y del maestro con la de hoy. **Queda para la comprobación humana:** a 360 px, los siete destinos se alcanzan deslizando y el activo se ve al entrar a cada pantalla del admin; en la barra del alumno, la sombra y el anillo de foco del destino activo se ven como antes; desde 768 px, la barra lateral no cambia.

### §E9.2. A2: el cupo por sala del plan gratis (sin código)
- **`backend/.env.example`:** las líneas 65 y 66 (`# Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena.` y `ENVIVO_CUPO_POR_SALA=50`) pasan a una de dos variantes, **según DH-26** (§E9.7). En las dos, el valor por omisión del código (50) no cambia y el comentario lleva la frase literal del humano.
  - **Variante (a), recomendada: el ejemplo pasa a 27**, literal:
    ```
    # Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena: el proveedor
    # recibe el cupo más 3 lugares para ellos. Sin esta variable el cupo es 50 (53 lugares), y el plan
    # gratis del proveedor rechaza la sala: las clases en vivo responden 503.
    # Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del
    # plan; preguntar al proveedor si el límite de usuarios es por sala o total.
    ENVIVO_CUPO_POR_SALA=27
    ```
  - **Variante (b): el ejemplo se queda en 50 y el comentario lo dice**, literal:
    ```
    # Personas por sala (alumnos e invitados); los moderadores entran aunque esté llena: el proveedor
    # recibe el cupo más 3 lugares para ellos. Con 50 (53 lugares), el plan gratis del proveedor
    # rechaza la sala y las clases en vivo responden 503: en ese plan, cámbialo a 27.
    # Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del
    # plan; preguntar al proveedor si el límite de usuarios es por sala o total.
    ENVIVO_CUPO_POR_SALA=50
    ```
  - **Pruebas que leen el archivo** (por `rg -n "env\.example" backend --glob '!**/.env' --glob '!**/.env.*'`): solo `backend/test/envivo-01a-r2.ataque.test.ts:50-54` (ATQ-VIVO-71: `BBB_URL=` y `BBB_SECRET=` vacías), que no cambia; ninguna fija la lista de variables ni sus valores. `config/env.ts` acepta 27 y 50 (entre 2 y 300).
- **`docs/ESTADO.md` §3, fila nueva** (la escribe el orquestador): «| ENVIVO-01h2 (A2 de la comprobación humana del 2026-11-26), literal: «Plan gratis: ENVIVO_CUPO_POR_SALA=27 (27+3=30). Plan de pago: quitarla o ajustarla al límite del plan; preguntar al proveedor si el límite de usuarios es por sala o total» | DEPLOY, al contratar el plan del colegio (y la pregunta al proveedor) | `docs/trabajo/ENVIVO-01-clases-en-vivo/aprobacion.md`, "Comprobación humana en navegador de FORO-01 y ENVIVO-01 (2026-11-26)" |».

### §E9.3. B3 a B9
| B | Diagnóstico contra el código | Recomendación |
|---|---|---|
| 3 · ninguna sección marcada en `/foros/:id` | Es una decisión escrita: «Foro» queda activa en `…/foro`, no en `…/foros/:foroId` (comentario de `features/clases/data.ts:601-602`, FORO-01c1 §D-8.1), igual que «Actividades de aprendizaje» no lo está en `…/tareas/:tareaId` y como dice `DESIGN.md` §7.16, "No son secciones". `indiceDeSeccionActiva` (`features/clases/lib.ts:119-133`) compara con el segmento de la sección. | **A `ESTADO.md` §3**, destino: un encargo corto de correcciones de FORO-01 (DH-25), donde el humano decida si el detalle de un foro y de una tarea marcan su sección (cambia §7.16 y las pruebas que lo fijan). No es de ENVIVO. |
| 4 · el nombre se corta a media palabra en «Participantes» | La celda del nombre lleva `wrap-anywhere` (`features/tareas/components/tabla-de-entregas.tsx:60`), que deja partir en cualquier punto; es la misma tabla de «Entregas». El remedio probable: `wrap-break-word`, con la tabla desplazable (H6-1). | **A `ESTADO.md` §3**, mismo destino (DH-25): toca `features/tareas` y la tabla de entregas, fuera de ENVIVO. |
| 5 · «Entregado» en la celda del foro y «se escala a los 10 puntos de la tarea» | Textos de FORO-01: el estado viene de `lib/estado-de-entrega.ts` y la frase de `features/tareas/data.ts:88-89`. Cambiarlos pide textos nuevos aprobados por el humano. | **A `ESTADO.md` §3**, mismo destino (DH-25), con los textos para aprobar. |
| 6 · el aviso tapa el `h3` «Participaciones» enfocado a 360 px | La posición de los avisos de `sonner` es una sola para toda la aplicación (`components/ui/sonner.tsx`); el caso puede repetirse en cualquier vista móvil. | **A `ESTADO.md` §3**, destino: el retiro de compatibilidad e higiene antes de DEPLOY (la posición de los avisos en móvil, una decisión de `DESIGN.md`). **Este es su único destino:** no entra en DH-25. |
| 7 · «Invita al menos a una clase o a una persona» sin ligar y el foco en «Crear sala» | `features/envivo/components/selector-de-invitados.tsx:254-258`: el `ErrorDeCampo` va bajo el `h2` «Invitados» sin `aria-describedby` que lo ligue, y `formulario-sala.tsx:156-158` (y `:181`, `:202`) vuelve tras la validación local sin mover el foco. **Hermano:** `formulario-sesion.tsx:166-167`, `:191-192` y `:215-216` hacen lo mismo con «Título», «Fecha y hora» y «Duración». | **Entra ahora (01h2), con su hermano.** Remedio en §E9.4. |
| 8 · la clase o sala terminada sigue en «Próximas» con «Iniciar» hasta su hora de fin | Lo esperado hoy: el servidor no se entera de que el aula terminó (no hay aviso de fin sin URL pública), y «Próximas» filtra por la hora de fin programada (`termina_en >= ahora`, `core/envivo/sesiones.ts:187-194`). «Iniciar» abre el aula otra vez (`create` es idempotente: es otra reunión con el mismo identificador) y el alumno, si el aula ya no existe, lee T-30 (R-22). Sin grabaciones no hay remedio fiable: preguntar al proveedor en cada lista sería una llamada por fila. Con 01d, el sondeo podría marcar terminada una sesión al ver su grabación o el aula desconocida, y con DEPLOY, el aviso de fin (`meta_endCallbackUrl`) cuando haya URL pública; las dos piden una columna nueva (una migración nueva, PARADA en su enmienda). | **A `ESTADO.md` §3**, destino: la enmienda de arranque de 01d (con la decisión de la columna) y DEPLOY. |
| 9 · el proveedor deja a la persona en «La reunion ha finalizado!» | `logoutURL` es un parámetro de `create` (`adapters/live/bbb.ts:313-322`, que hoy no lo manda). La URL sería la de la plataforma (`URL_PUBLICA_FRONTEND`, la raíz, que lleva al inicio del rol; la reunión es una para todos sus participantes, así que no puede ser la página de cada uno), sin escribir dominios. Hoy esa variable solo la valida el worker (`config/correo.ts:44-75`); la API tendría que leerla y validarla (`config/envivo.ts` y su prueba), y `bbb.test.ts` (VIVO-1A05) suma el parámetro. No toca `.env.example` (la variable existe), `middleware/`, `adapters/auth` ni migraciones: carril normal, pero toca `backend/` (01a, cerrada). | **DH-24:** recomendada a la enmienda de arranque de 01d, que ya toca `adapters/live` y `config/`. |

Ninguno de B3 a B9 toca `shared/`. Tocan `backend/` solo B8 y B9 (por eso van fuera de 01h2).

### §E9.4. "Se toca", "No se toca", lista cerrada, C-n, vigiladas e inventarios
**El remedio de B7** (sin textos nuevos):
- `features/envivo/data.ts` suma el orden de los campos de cada formulario (`ORDEN_DE_LOS_CAMPOS_DE_LA_SALA = ["titulo", "inicio", "duracionMinutos", "invitados"]` y `ORDEN_DE_LOS_CAMPOS_DE_LA_SESION = ["titulo", "inicio", "duracionMinutos"]`), y `features/envivo/lib.ts`, `primerCampoConError(errores, orden)` (el primero del orden con texto, o `null`).
- `FormularioSala` y `FormularioSesion`: cuando la validación local **o** un `VALIDACION` del servidor de un campo pintado dejan errores, el foco va al primer campo con error (con un contador de foco como el de `focoAlTitulo`, decidido después del render). En la sala, el destino de «invitados» es el `h2` «Invitados», que suma `tabIndex={-1}` y `aria-describedby` con el id de su `ErrorDeCampo` mientras hay error. Un `MensajeError` general no mueve el foco (el botón sale de la espera, como hoy). Con la vista desmontada, nada se enfoca.
- `SelectorDeInvitados` recibe la ref del `h2` (o la expone) para ese foco; el `h3` «Personas» no cambia.
- **N-02, el hermano del buscador de personas (decidido):** cuando «Buscar» se pulsa y la revisión local rechaza el término (menos de 3 letras, S-21, o más de 120 caracteres, el tope de `shared/`), no se pide nada y **el foco va al campo «Buscar persona por nombre o correo»**, que lleva su `ErrorDeCampo` en el `aria-describedby` (hoy solo con el tope; con el mínimo también, si se muestra como `ErrorDeCampo`): al recibir el foco, el lector de pantalla lee el campo y su error. Es la misma regla de B7 (el foco al campo con error). Con Enter en el campo, el foco ya está ahí y no se mueve.

**"Se toca": 14 archivos** (por `rg -n "desplazamientoParaVer|MedidaDelPanel|MedidaDeOpcion|justify-center|hayErrores\(locales\)|env\.example" frontend/src backend --glob '!**/.env' --glob '!**/.env.*'` y lectura de `barra-navegacion.tsx`, `formulario-sala.tsx`, `formulario-sesion.tsx` y `selector-de-invitados.tsx`). No pasa de 30.
1. `frontend/src/components/layout/barra-navegacion.tsx`
2. `frontend/src/components/layout/hooks.ts` (`useDestinoActivoALaVista`)
3. `frontend/src/lib/desplazamiento-horizontal.ts` (nuevo: `desplazamientoParaVer`, `MedidaDelPanel`, `MedidaDeOpcion`, movidos tal cual)
4. `frontend/src/features/clases/lib.ts` (sale la definición; la reexporta)
5. `frontend/src/features/clases/types.ts` (salen los dos tipos; los reexporta)
6. `frontend/src/features/envivo/components/formulario-sala.tsx`
7. `frontend/src/features/envivo/components/selector-de-invitados.tsx`
8. `frontend/src/features/envivo/components/formulario-sesion.tsx` (el hermano de B7)
9. `frontend/src/features/envivo/lib.ts` (`primerCampoConError`)
10. `frontend/src/features/envivo/data.ts` (los dos órdenes)
11. `frontend/src/components/layout/barra-inferior-01h2.test.tsx` (nuevo)
12. `frontend/src/features/envivo/foco-de-errores-01h2.test.tsx` (nuevo)
13. `backend/.env.example` (§E9.2)
14. `docs/DESIGN.md` (§E9.5; lo transcribe el orquestador)

Más `docs/ESTADO.md` (las filas de A2, B3 a B6, B8 y la de DH-24 o DH-25 según decida el humano), del orquestador, fuera del conteo.

**"No se toca"** (base `2e6f273`): todo `backend/` salvo `backend/.env.example`, `shared/`, `infra/`, los `.env*` (ningún agente los lee), `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE, PRD; en `frontend/src`, todo lo que no está arriba, en particular `components/layout/data.ts`, `contenedor-rol.tsx`, `lista-de-clases.tsx`, `features/clases/hooks.ts` y `secciones-de-clase.tsx`, `features/tareas/`, `features/envivo/` salvo los cuatro archivos de arriba, y toda prueba existente. Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**Lista cerrada de pruebas normales: vacía. C-n: ninguno.** Por grep:
- Ninguna prueba afirma las clases de la `nav` ni de sus enlaces (`rg -n "justify-center|inset-x-4|h-16" frontend/src --glob '*.test.*'` no da nada). Las que cuentan o nombran destinos (`contenedor-rol.test.tsx:107-136` y `:254-263`, `marco-r1.ataque:333-374`, `registro-maestro-03b-r1.ataque:237-247`, `rutas-02c-r1.ataque:221-259`, `barra-01g-r1.ataque:71-94`, `features/admin/cuentas-view.test.tsx:166-190`) no cambian: los destinos y su orden son los mismos.
- `components/layout/estatico-r1.ataque.test.ts:102-112` (V-16: `fixed` solo en la barra y en el diálogo) y `styles/clases-r1.ataque.test.ts:482-553` (V-07: el vidrio y `data-material`) no cambian. `components/ui/desplazamiento-posicionado-h6.test.ts` (H6-1) se cumple: la cadena con `max-md:overflow-x-auto` (la de la `ul` del administrador, M-01) lleva `relative` en la misma línea. La `nav` no cambia. Las pruebas que leen la clase de otra `ul` de la barra (`lista-de-clases.test.tsx:148` y `marco-r1.ataque:616`, `sin-sombra-de-vidrio` en «Mis clases») no cambian; V-07 no cuenta `sin-sombra-de-vidrio` (su expresión exige «vidrio» sin guion delante).
- `features/clases/lib.test.ts:9` y `:354-385`, `opcion-en-el-panel-03c1.test.ts:3` y `features/clases/hooks.ts:150` importan `desplazamientoParaVer` de `./lib`: la reexportación los mantiene. `secciones-03c1.test.tsx:247-322` y `indicador-03c1-r1/r2.ataque` siguen (el gancho de las secciones no cambia). `refactor-01c-r1:427-471` no tiene esos símbolos en su tabla; su regla de la línea 419 exige que `lib/desplazamiento-horizontal.ts` no importe de `features/` (no lo hace).
- Ninguna prueba de `features/envivo` afirma que el foco se queda en el botón tras un error local (`rg -n "toHaveFocus|activeElement" frontend/src/features/envivo`: los casos de foco son de éxito, de conflicto y de vistas reemplazadas). `formulario-sesion-01f.test.tsx:459` (el foco en «Programar» tras programar con éxito) no cambia. `estatico-01f.test.ts` (`ESPERADOS`) no cambia: no hay archivos de producción nuevos en `features/envivo` ni en `components/en-vivo`.
- `backend/test/envivo-01a-r2.ataque.test.ts:50-54` (ATQ-VIVO-71) sigue: `BBB_URL=` y `BBB_SECRET=` quedan vacías.

**Vigiladas que aplican:** las de §E8.2; además, ningún valor arbitrario nuevo en la barra (V-03 y `estatico-r1`): `max-md:overflow-x-auto`, `min-w-0` y `sin-sombra-de-vidrio` son utilidades sin corchetes (ya no se usa `justify-center-safe`, N-01); `components/layout/hooks.ts` no declara tipos fuera de lo que ya tiene; `lib/desplazamiento-horizontal.ts` no importa de `features/`.

**Inventarios** (`AGENTS.md`): (1) las pruebas que leen el código: las de arriba (H6-1, V-16, V-07, `refactor-01c-r1`, `estatico-01f`), sin cambios. (2) Conducta con la vista desmontada o por conteo: ninguna petición nueva; el gancho de la barra no pide nada. (3) Mutaciones que cambian lo que se ve: ninguna nueva. (4) Claves de caché nuevas: ninguna. (5) Listas paginadas con respuesta de mutación: ninguna. (6) El foco: B7 lo fija (al primer campo con error, nunca a `<body>`); en la barra, el foco no se mueve (solo el desplazamiento). **`VALIDACION` fuera de contrato y frases de recuperación:** los formularios no cambian de campos ni de textos; los casos de VIVO-1F22 y VIVO-1H13 siguen y VIVO-1H2-07 suma el foco de un `VALIDACION` de un campo pintado. Ninguna frase de recuperación nueva.

### §E9.5. `docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano)
- **(1) §7.4, "Barra lateral",** la viñeta «Por debajo de 768 px pasa a una barra inferior fija de 64 px, de vidrio, con los mismos elementos; propuesta aprobada (2026-09-27).» suma al final: « En la barra del administrador, que es opaca, la lista de destinos se desplaza en horizontal si no cabe (tiene siete), sin mover la página, y al entrar a cada pantalla deja el destino activo entero a la vista; cuando cabe, va centrada. Esa lista no lleva sombra de vidrio (§7.2, "Contenedor con desplazamiento propio") y el foco de sus destinos va por dentro (`-outline-offset-2`), para que el desplazamiento no lo recorte. La barra del alumno y del maestro, con un solo destino, no se desplaza y conserva la sombra y el anillo de foco de siempre (ENVIVO-01h2).»
- **(2) §7.35, al final de la viñeta "Programar (maestro y administrador)",** se agrega: « Si falta un dato al programar, al guardar o al iniciar, el foco va al primer campo con error (ENVIVO-01h2).»
- **(3) §7.35, viñeta "«En vivo» del administrador: salas",** al final: « Si falta un dato, el foco va al primer campo con error; el error de los invitados queda ligado al título «Invitados», que recibe el foco. Si la búsqueda de personas es muy corta o muy larga, «Buscar» no busca y lleva el foco al campo, con su error ligado (ENVIVO-01h2).»

### §E9.6. Pruebas, comprobación humana y pasos
- **VIVO-1H2-01** (`barra-inferior-01h2.test.tsx`) Admin con la `ul` de destinos de 310 px por dentro y 576 px de contenido, y los enlaces de 72 px cada 84 px (medidas fijadas, las de §E9.1): en `/admin/en-vivo`, el `scrollLeft` de la `ul` queda en 266 y «En vivo» entero a la vista; en `/admin`, en 0; de `/admin/en-vivo` a `/admin/usuarios`, se recalcula: «Usuarios» (de 84 a 156) empieza antes del `scrollLeft` de 266, así que queda en 84; `window.scrollTo` no se llama y el `scrollLeft` de la `nav` sigue en 0.
- **VIVO-1H2-02** (ídem) Con contenido que cabe (`scrollWidth` igual a `clientWidth`), el `scrollLeft` no se toca. Alumno y maestro: un destino, el `scrollLeft` no se toca.
- **VIVO-1H2-03** (ídem; M-01) Sobre los elementos encontrados por su rol (la `navigation` «Navegación principal», su `list` de destinos y sus `link`): en los tres roles, la clase completa de la `nav` es la de hoy (`barra-navegacion.tsx:26`, literal en la prueba); en el alumno y el maestro, la de la `ul` es la de hoy (`flex gap-3 md:flex-col`) y los enlaces no llevan `focus-visible:-outline-offset-2`; en el administrador, la `ul` lleva `relative`, `min-w-0`, `sin-sombra-de-vidrio` y `max-md:overflow-x-auto`, y sus enlaces, `focus-visible:-outline-offset-2`.
- **VIVO-1H2-10** (`foco-de-errores-01h2.test.tsx`; N-02) «Buscar» con menos de 3 letras o con más de 120 caracteres: ninguna petición, el foco va al campo «Buscar persona por nombre o correo» y su `aria-describedby` nombra el `ErrorDeCampo`; con Enter en el campo, el foco no se mueve.
- **VIVO-1H2-04** (ídem) `desplazamientoParaVer` de `@/lib/desplazamiento-horizontal` y de `features/clases/lib` es la misma función; se define una sola vez en `src/`.
- **VIVO-1H2-05** (`foco-de-errores-01h2.test.tsx`) Nueva sala sin invitados: el `ErrorDeCampo` de «Invitados» queda en el `aria-describedby` del `h2` «Invitados» y el foco va a ese `h2`; con el título vacío además, el foco va a «Título de la sala»; con `fireEvent.submit` y con «Iniciar ahora».
- **VIVO-1H2-06** (ídem) Editar sala, lo mismo; al corregir y volver a enviar, el `aria-describedby` desaparece con el error.
- **VIVO-1H2-07** (ídem) Un `400 VALIDACION` de un campo pintado (`titulo`, `inicio`, `duracionMinutos`, `invitados`) lleva el foco a ese campo; un `MensajeError` general no lo mueve; con la vista desmontada, nada se enfoca y hay un aviso.
- **VIVO-1H2-08** (ídem) «Programar», «Iniciar ahora» y «Guardar cambios» de `FormularioSesion`: el foco va al primer campo con error (título, fecha y hora, duración, en ese orden).
- **VIVO-1H2-09** (ídem) En ningún caso el foco cae en `<body>` ni se leen dos mensajes del mismo envío.
- **Comprobación humana** (completa la tanda de ENVIVO de 01h; dentro de sus 7 puntos): (1) a 360 px, en la barra del admin se alcanzan los siete destinos deslizando y recorriéndolos con Tab (el anillo de foco se ve entero), y el activo se ve al entrar a «Inicio», «Clases» y «En vivo»; en la barra del alumno, a 360 px, la sombra y el anillo de foco de «Inicio» se ven como antes; desde 768 px, la barra lateral no cambia; (2) con el teclado, en «Nueva sala» sin invitados, «Crear sala» lleva el foco a «Invitados» y el lector de pantalla lee el error; (3) con `ENVIVO_CUPO_POR_SALA=27`, «Iniciar» abre la sala en el plan gratis.
- **`CLAUDE.md` al cerrar 01h2** (en "No se toca" de la subentrega; lo aplica el orquestador con autorización, como en 01h; textos del manager ajustados a M-01):
  - en "Ubicaciones compartidas", después de la viñeta de `lib/vencimiento.ts`: «- `lib/desplazamiento-horizontal.ts` — `desplazamientoParaVer` (el `scrollLeft` que deja una opción entera a la vista) con `MedidaDelPanel` y `MedidaDeOpcion`, compartidos por las secciones de la clase (`features/clases`, que los reexporta) y la barra inferior del marco (`components/layout`; ENVIVO-01h2)»;
  - en la viñeta de `components/layout/`, después de «Incluye la lista de clases de la barra (`ListaDeClases`, con su hook en `components/layout/hooks.ts`).»: «Por debajo de 768 px, en la barra del administrador, la lista de destinos se desplaza en horizontal y `useDestinoActivoALaVista` (`hooks.ts`) deja entero a la vista el destino activo (ENVIVO-01h2).»
- **Pasos:** (1) el orquestador lleva DH-24, DH-25 y DH-26 al humano, transcribe §E9.5 y escribe las filas de `ESTADO.md`; (2) programador: las pruebas primero (en rojo), la subida de `desplazamientoParaVer`, la barra, B7 y `backend/.env.example`; (3) `npm run lint` y `npx vitest run src/components/layout src/features/envivo src/features/clases` en `frontend/`; en `backend/`, `npx vitest run test/envivo-01a-r2.ataque.test.ts src/config` (antes, la pregunta de "Trabajo en paralelo"); (4) tester (ronda 0 sin C-n) y manager con las suites completas; commit; después, la comprobación humana y el PR intermedio (DH-19 a y DH-23 a).

### §E9.7. Para el humano
- **DH-24 · ¿La reunión terminada devuelve a la persona a la plataforma (`logoutURL`, B9)?**
  - **(a) Recomendada: sí, en la enmienda de arranque de 01d.** Al terminar la clase, el proveedor llevaría a la persona a la página de inicio de la plataforma en lugar de su página «La reunión ha finalizado». Pide que el servidor lea la dirección pública de la plataforma (ya existe para los correos) y la mande al crear el aula; 01d ya toca esas piezas.
  - (b) Ahora, en 01h2: suma unos 4 archivos del servidor y sus pruebas a esta corrección antes del PR.
  - (c) No mandarlo: la persona cierra esa pestaña (la de la plataforma sigue abierta donde estaba).
- **DH-25 · Las correcciones del foro (B3 a B5).** (B6, la posición de los avisos, va al retiro de compatibilidad, §E9.3: es de toda la aplicación.)
  - **(a) Recomendada: van a `ESTADO.md` y a un encargo corto de FORO-01 después del PR.** Son de otro módulo y B5 pide textos nuevos; B3 cambia una decisión escrita de diseño (qué sección queda marcada en el detalle de un foro y de una tarea), que tú decidirías ahí.
  - (b) Meter B4 y B5 en 01h2 (B3 aparte): mezcla módulos en la rama de ENVIVO, suma unos 4 archivos, y los textos nuevos los apruebas tú.
- **DH-26 · El valor de ejemplo del cupo en `backend/.env.example` (A2).** Tu indicación fue documentarlo; cambiar el valor de ejemplo va un poco más allá.
  - **(a) Recomendada: el ejemplo pasa de 50 a 27, con tu texto en el comentario** (§E9.2, variante a). Ese archivo es el de desarrollo, que usa el plan gratis: quien lo copie tendrá clases en vivo que funcionan sin tocar nada, como ya tienes tú. Tu `backend/.env` no cambia, y el valor por omisión del código (50) tampoco.
  - (b) El ejemplo se queda en 50 y el comentario dice que en el plan gratis va 27 (§E9.2, variante b): quien copie el archivo tendrá que cambiarlo a mano para el plan gratis.

## §E8. Enmienda 8 (2026-11-25): la enmienda de arranque de 01h («En vivo» del administrador: salas)
Base: **`9ddd0e8`** (01g1 cerrada). **§E8 manda sobre lo anterior en lo que toca a 01h** (§D-5 «"En vivo" del administrador», §E6.1, §E6.B.11, la sección "ENVIVO-01h" de "Subentregas" y la fila «Salas» de la "Matriz"). Búsquedas con la exclusión de §E1.4. 01h es solo frontend y consume las rutas 6 a 11 tal como están en `backend/src/handlers/envivo/salas.ts`: `GET /api/admin/salas?momento=…&limite=…&cursor=…&cursorInicio=…` (6), `POST /api/admin/salas` (7), `GET`, `PUT` y `DELETE /api/admin/salas/:salaId` (8 a 10) y `POST /api/envivo/salas/:salaId/entrada` (11), con los esquemas de `shared/src/envivo.ts` (`crearSalaSchema`, `editarSalaSchema`, `salaSchema`, `listaDeSalasRespuestaSchema`), y para el selector de invitados, `GET /api/admin/clases?estado=activas` y `GET /api/admin/usuarios?q=…` (ADMIN-01), sin cambios. **Nada depende de grabaciones;** «Grabaciones» y «Clases vinculadas» quedan para 01i (después de 01h, §E8.9). **Sin PARADA:** no hace falta tocar `backend/`, `shared/` ni la base; las dos cosas que sí lo pedirían son las decisiones DH-21 y DH-22, recomendadas sin tocarlo.

**Lo que el humano aprueba, en llano:** el administrador tiene un destino nuevo en la barra, «En vivo», con sus salas: las próximas y las anteriores, cada una con cuántas clases y personas invitó, «Iniciar», «Editar» y «Borrar sala» mientras nadie la abrió. «Nueva sala» abre un formulario con título, fecha y hora, duración e invitados (clases activas con casillas y personas con un buscador), y «Crear sala» o «Iniciar ahora». Apruebas sus textos en bloque (§E8.6) y tres decisiones (DH-21 y DH-22, las dos recomendadas sin tocar el servidor, y DH-23, si el PR intermedio va igual al cerrar 01h ahora que el proveedor respondió). Al cerrar 01h toca la revisión en el navegador en dos tandas. Aparte, §E8.9 lleva al plan tus seis decisiones sobre grabaciones; no cambian nada ya hecho.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Diseño: destino, rutas, lista, formulario, selector y entrada | §E8.1 |
| 2 | "Se toca" (26), "No se toca", lista cerrada, C-29 a C-32, vigiladas | §E8.2 |
| 3 | Los seis inventarios contra `9ddd0e8` | §E8.3 |
| 4 | Errores, aviso tardío, foco y matriz | §E8.4 |
| 5 | `VALIDACION` fuera de contrato y frases de recuperación | §E8.5 |
| 6 | Textos y `DESIGN.md`, literal | §E8.6 |
| 7 | Pruebas `VIVO-1H01` a `VIVO-1H22`, comprobación humana, cierre y lecciones | §E8.7 |
| 8 | Para el humano: DH-21, DH-22 y DH-23 | §E8.8 |
| 9 | **(Decisión del humano, 2026-11-25)** Grabaciones tras la respuesta del proveedor: las seis decisiones, lo que cambia para 01d, 01e, 01g2 e 01i, el riesgo aceptado R-25 y la comprobación de PARADA (ninguna) | §E8.9 |

### §E8.1. Diseño
- **El destino y las rutas.** `components/layout/data.ts` suma a `DESTINOS_POR_ROL.admin`, después de «Movimientos», `{ etiqueta: "En vivo", ruta: "/admin/en-vivo", icono: Video, coincidencia: "prefijo" }` (los accesos del inicio del administrador se derivan de ahí y lo suman solos). `app/router.tsx`, bajo el marco del admin: `en-vivo` (índice: `SalasView`), `en-vivo/salas/nueva` (`NuevaSalaView`) y `en-vivo/salas/:salaId` (`EditarSalaView`). **Sin control segmentado en 01h** (§D-5): con una sola opción no tiene sentido; la página es «En vivo» con sus salas, y 01i suma «Salas», «Grabaciones» y «Clases vinculadas» cuando llegue (su enmienda lo escribe). Decisión técnica, que §E6.1 dejaba a esta enmienda.
- **Todo vive en `features/envivo`** (el mismo módulo de 01f: se reutiliza sin importar de otro módulo). Reutiliza de su propio `lib.ts`: `estadoDeLaListaDeSesiones` (la regla de K-01: con datos, red o `5xx` conserva; cursor vencido, su frase; otro, el error), `esFalloDeRedOServidor`, `opcionesDeDuracion`, `textoDeDuracion`, `paginaSiguiente`, la conversión de fecha (`@/lib/fecha-local`) y `textoDeFechaDeLaSesion`; de su `hooks.ts`, `useFocoDeLaLista` (las filas de una sala llevan el mismo atributo de fila; una sala es una sesión en vivo sin clase); de `components/en-vivo/`, `BotonEntrar`, `useEntrarAlAula`, `rutaDeEntradaDeSala` y los textos de la entrada a una sala (G-06 a G-09); y de `components/clase/`, `FirmaDelAutor` no aplica. **No reutiliza `FormularioSesion`** (nota de 01f para 01h, `ESTADO.md` §3): la sala suma invitados, se edita en su propia vista (no en la fila) y lee la sala del servidor al abrir; `FormularioSala` es un componente nuevo que aplica desde el principio las lecciones T-12 y T-14 (abajo).
- **`SalasView`** (`/admin/en-vivo`): una `Card` con el `h1` «En vivo» y «Nueva sala» (enlace con forma de botón `primary`, la acción principal de la vista); después dos `Card`, «Próximas salas» y «Salas anteriores» (`h2`, `tabIndex={-1}`), cada una con `ListaDeSalas` (`momento`): una `Table` (§7.9, densa) con las columnas «Sala», «Inicio» (`textoDeFechaDeLaSesion`), «Duración», «Invitados» y «Acciones», de 20 en 20 con «Ver más salas próximas» o «Ver más salas anteriores» (`outline`, `enEspera={isFetching}`, `fetchNextPage({ cancelRefetch: false })`, `useFocoAlCargarMas`), filas unidas con `unirPaginasSinRepetidas`. **«Invitados»** dice el conteo calculado en el cliente (`textoDeInvitados(sala.invitados)`: «2 clases y 5 personas», «1 clase», «3 personas»), nunca la lista (DH-21 a). **Acciones** (`FilaDeSala`): en «Próximas», `BotonEntrar` «Iniciar» (moderador; ruta 11) y, con `puedeGestionar`, «Editar» (enlace `ghost`, `sm`, a `/admin/en-vivo/salas/{id}`) y «Borrar sala» (`ghost`, `sm`, confirmación en línea §7.14: S-16, «Sí, borrar sala» `destructive` con `enEspera`, «No borrar» `outline`; el foco va a «No borrar»). En «Anteriores», sin «Iniciar» (como DH-20) y, si nunca se abrió, solo «Borrar sala» (como O-23).
- **`NuevaSalaView`** y **`EditarSalaView`** (`key={salaId}` en el contenido, `CLAUDE.md` › Componentes): una `Card` con «Volver a En vivo» (enlace, tamaño `enlace`), el `h1` («Nueva sala» o «Editar sala») y `FormularioSala`. La edición lee la sala con `useSala(salaId)` (`GET` ruta 8, `staleTime: 0`, se pide cada vez que se abre) y monta el formulario **solo con esa lectura**; si la sala ya se abrió (`puedeGestionar` falso) no pinta el formulario: dice S-29 con «Volver a En vivo».
- **`FormularioSala`**: «Título de la sala», «Fecha y hora» (`datetime-local`), «Duración» (`NativeSelect` con `opcionesDeDuracion`) y la sección «Invitados» (`SelectorDeInvitados`); al pie, en «nueva», «Crear sala» (`primary`) e «Iniciar ahora» (`outline`: crea con `inicio: null`, decisión 5 de 01c, y entra como moderador, con la pestaña abierta en el clic como «Iniciar ahora» de 01f); en «editar», «Guardar cambios» (`primary`) y «Cancelar» (enlace `ghost` a la lista). `autoComplete="off"` en todo. El error del servidor vive en el estado del formulario (nunca `if (m.isError) m.reset()`).
  - **T-12 desde el principio:** la `version` que manda «Guardar cambios» es la de la lectura con que se abrió el formulario (o la de la recarga tras un conflicto), guardada en el estado del formulario, nunca la de una consulta viva.
  - **T-14 desde el principio:** tras `409 SESION_MODIFICADA`, el formulario dice S-27, vuelve a pedir la sala y, **al llegar esa respuesta**, reemplaza los valores y la versión y lleva el foco a «Título de la sala»; si esa recarga falla, dice S-28 y «Guardar cambios» vuelve a pedir la sala sin `PUT`; si llega `404`, la vista se reemplaza por G-08; si llega abierta, por S-29.
- **`SelectorDeInvitados`** (dentro del formulario; estado local del formulario, sin peticiones de escritura):
  - **Clases:** `useClasesInvitables()` (`useInfiniteQuery`, `GET /api/admin/clases?estado=activas`, de 20 en 20, `staleTime: 0`), una casilla por clase activa con su nombre, «Cargar más clases» (`outline`, `enEspera={isFetching}`). Las clases ya invitadas que no aparecen en lo cargado (porque están más abajo, o porque se archivaron) se listan aparte, arriba, marcadas, para poder quitarlas.
  - **Personas:** «Buscar persona por nombre o correo» con «Buscar» (`outline`, `enEspera`; un `form` anidado no: el campo y el botón no envían el formulario de la sala; el botón es `type="button"` y Enter en el campo busca). `usePersonasInvitables(termino)` (`GET /api/admin/usuarios?q=…&limite=20`, `staleTime: 0`, solo con un término de 3 o más letras: si no, S-21 local sin petición). Resultados: solo cuentas activas de alumno o maestro (el servidor lo exige de todas formas), con el nombre, el rol («Alumno», «Maestro») e «Invitar» (oculto «a {nombre}»); ya invitada, «Invitada» en lugar del botón. Si hay más resultados, S-23. Personas invitadas: una lista con nombre, rol y «Quitar» (oculto «a {nombre}»).
  - **Límites locales** (los de `shared/`): hasta 50 clases y 200 personas (sus textos de `shared/`), y al menos un invitado (`MENSAJE_SIN_INVITADOS`, «Invita al menos a una clase o a una persona», decisión 9 de 01c: el tono se conserva, es un error de campo sin punto, como T-01).
- **La entrada (`BotonEntrar` «Iniciar»):** `mensajeDeError` con `mensajeDeEntradaDeSala(error)` en `features/envivo/lib.ts` (`null` ante los tres códigos que redirigen; si no, `mensajeDeErrorDeApi` con `MENSAJES_DE_LA_ENTRADA.sala` de `components/en-vivo/data.ts` y el genérico T-29); `alEntrar` marca viejas las salas (pasa a abierta: pierde «Editar» y «Borrar sala»); `alFallar`, ante `SESION_NO_ENCONTRADA`, también.
- **Lo que 01h no toca:** «Próximas» de los inicios (01g1): el administrador no la tiene; los invitados la ven renovada por su `staleTime`. G-07 («Avisa a administración.»): la corrección a «Avisa a la administración.» pide tocar `core/envivo/entrada.ts`; va al retiro de compatibilidad, como permite su fila de `ESTADO.md` §3 (01h no toca `backend/`).

### §E8.2. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**"Se toca": 26 archivos** (por `rg -n "DESTINOS_POR_ROL|\"Movimientos\"|/admin/movimientos|ESPERADOS|inesperadas|enEspera=" frontend/src --glob '!**/.env' --glob '!**/.env.*'` y lectura de las pruebas que montan el marco del admin): 19 del programador (14 de producción y 5 pruebas nuevas), 2 de la lista cerrada, 4 C-n del tester y `docs/DESIGN.md`. No pasa de 30.
1. `frontend/src/components/layout/data.ts` (el destino «En vivo»)
2. `frontend/src/app/router.tsx` (las tres rutas)
3. `frontend/src/services/envivoService.ts` (las claves de §E8.3 (4))
4. `frontend/src/features/envivo/types.ts`
5. `frontend/src/features/envivo/data.ts` (`TEXTOS_SALAS` y la traducción de las salas)
6. `frontend/src/features/envivo/lib.ts` (rutas de las salas, `cuerpoDeCrearSala`, `cuerpoDeEditarSala`, `valoresDeLaSala`, `validarFormularioDeSala`, `textoDeInvitados`, `mensajeDeErrorDeSala`, `mensajeDeEntradaDeSala`)
7. `frontend/src/features/envivo/hooks.ts` (`useSalas`, `useSala`, `useClasesInvitables`, `usePersonasInvitables`, `useCrearSala`, `useEditarSala`, `useBorrarSala` y sus «en vuelo»)
8. `frontend/src/features/envivo/salas-view.tsx` (nuevo)
9. `frontend/src/features/envivo/nueva-sala-view.tsx` (nuevo)
10. `frontend/src/features/envivo/editar-sala-view.tsx` (nuevo)
11. `frontend/src/features/envivo/components/lista-de-salas.tsx` (nuevo)
12. `frontend/src/features/envivo/components/fila-de-sala.tsx` (nuevo)
13. `frontend/src/features/envivo/components/formulario-sala.tsx` (nuevo)
14. `frontend/src/features/envivo/components/selector-de-invitados.tsx` (nuevo)
15. `frontend/src/features/envivo/salas-01h.test.tsx` (nuevo)
16. `frontend/src/features/envivo/formulario-sala-01h.test.tsx` (nuevo)
17. `frontend/src/features/envivo/invitados-01h.test.tsx` (nuevo)
18. `frontend/src/features/envivo/caminos-01h.test.tsx` (nuevo)
19. `frontend/src/features/envivo/lib-01h.test.ts` (nuevo)
20. `frontend/src/components/layout/contenedor-rol.test.tsx` (**lista cerrada**: el caso de las líneas 107-136 pasa de «hay seis enlaces» a «hay siete enlaces», suma `const enVivo = screen.getByRole("link", { name: "En vivo" })` con `href` `/admin/en-vivo` y sin `aria-current`, y el `toEqual` de la línea 135 suma `"En vivo"` al final; el caso de las líneas 254-263 pasa de «solo «Usuarios» y «Clases» son de prefijo» a «solo «Usuarios», «Clases» y «En vivo» son de prefijo» y su lista suma `"En vivo"` al final; el `it.each` de las líneas 236-248 no cambia)
21. `frontend/src/features/envivo/estatico-01f.test.ts` (**lista cerrada**: `ESPERADOS` suma, en su orden, los siete archivos de producción nuevos de 01h (8 a 14), y el título de la precondición pasa de «los trece archivos de producción de 01f y 01g1» a «los veinte archivos de producción de 01f, 01g1 y 01h»; ninguna otra aserción cambia: las reglas (a) a (g) aplican a lo nuevo)
22. `frontend/src/app/marco-r1.ataque.test.tsx` (**C-29**)
23. `frontend/src/app/registro-maestro-03b-r1.ataque.test.tsx` (**C-30**)
24. `frontend/src/app/rutas-02c-r1.ataque.test.tsx` (**C-31**)
25. `frontend/src/styles/clases-r1.ataque.test.ts` (**C-32**)
26. `docs/DESIGN.md` (§E8.6; lo transcribe el orquestador)

**"No se toca"** (base `9ddd0e8`): todo `backend/`, `shared/`, `infra/`, `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE, PRD; en `frontend/src`, todo lo que no está arriba, en particular `components/en-vivo/`, `components/seccion/`, `components/foco/`, `services/apiClient.ts`, `lib/`, `features/admin/`, `features/clases/`, los componentes y la vista de 01f de `features/envivo` (`formulario-sesion.tsx`, `lista-de-sesiones.tsx`, `fila-de-sesion.tsx`, `en-vivo-view.tsx`) y toda prueba existente salvo las seis de arriba. Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**C-n (los aplica el tester):**
- **C-29, ronda 0:** `app/marco-r1.ataque.test.tsx:333-345`. `destinos` suma `"/admin/en-vivo",` después de `"/admin/movimientos",`; `textos` pasa a `["Inicio", "Usuarios", "Estado de pago", "Clases", "Maestros", "Movimientos", "En vivo"]`; el comentario suma «ENVIVO-01h ronda 0 (C-29, §E8.2): el admin suma «En vivo» (/admin/en-vivo) al final. Sigue protegiendo que cada destino sea una ruta existente y enfocable, en su orden, y que solo el de la ruta actual quede activo.».
- **C-30, ronda 0:** `app/registro-maestro-03b-r1.ataque.test.tsx:237-247`. La lista suma `["En vivo", null],` después de `["Movimientos", null],`, y el comentario suma «ENVIVO-01h ronda 0 (C-30, §E8.2): la nav del admin suma «En vivo» al final. Sigue protegiendo que en /admin/maestros solo "Maestros" lleve aria-current.».
- **C-31, ronda 0:** `app/rutas-02c-r1.ataque.test.tsx:221-259`. La tabla del `it.each` suma `["/admin/en-vivo", ["En vivo"]],` y ``[`/admin/en-vivo/salas/${CLASE_ID}`, ["En vivo"]],`` después de `["/admin/movimientos", ["Movimientos"]],`; la lista de la línea 252 suma `["En vivo", "/admin/en-vivo"],` después de `["Movimientos", "/admin/movimientos"],`; el comentario suma «ENVIVO-01h ronda 0 (C-31, §E8.2): «En vivo» entra al final y queda activo en sus subrutas. Sigue protegiendo que «Clases» quede activo en sus subrutas y que «Inicio» y «Maestros» no queden activos fuera de su ruta.».
- **C-32, ronda 0 bis** (la cifra sale del código): `styles/clases-r1.ataque.test.ts`, V-06. Lo esperado: de 104 a **110** `enEspera=`, con estas filas en `fijos`: `/src/features/envivo/components/lista-de-salas.tsx`: 1; `fila-de-sala.tsx`: 1 («Sí, borrar sala»); `formulario-sala.tsx`: 2 («Crear sala» o «Guardar cambios», un solo botón por modo, e «Iniciar ahora»); `selector-de-invitados.tsx`: 2 («Cargar más clases» y «Buscar»); y las tres vistas en 0. «Iniciar» de la fila es `BotonEntrar` (ya contado). Comentario: «ENVIVO-01h ronda 0 bis (C-32, §E8.2): de 104 a {n} enEspera=. Entran …» con cada archivo y su cifra. Si el código da otra cifra, se escribe la real y el manager la contrasta.
- **No cambian:** C-22 a C-28 (C-23: `features/envivo/lib.ts` ya importa la lista de códigos; C-24: el admin no llama a `perspectivaDeRuta(`; C-26: ningún `_blank` nuevo).

**Vigiladas que aplican a lo nuevo** (además de §D-R0, §E6.B.3 y §E7.2): `_blank` y `window.open(` solo en `components/en-vivo/lib.ts` (C-26, VIVO-1F27 (f)); textos solo en `data.ts`, tipos solo en `types.ts`, sin `fetch(`, `console.`, `?? []`, `disabled`, `target=` ni `rel=` en `features/envivo` (VIVO-1F27, que ahora alcanza los archivos de 01h); toda mutación en un manejador con nombre con su guarda con ref, y la caché de mutaciones donde un clic envía (CH4-01, ATQ-CH4-30 a 33); ningún `isFetchingNextPage` (CH4-04) ni `.refetch(` sin `{ cancelRefetch: false }` (ATQ-CH4-34); ningún `if (m.isError) m.reset()` (`estatico-ch3-r2:173`); nada lee `.message` (`estatico-ch3-r1:96`); los símbolos de `refactor-01c-r1:427` no se declaran de nuevo; toda pantalla del admin, con sus controles dentro del contexto opaco y denso (`contexto-r1.ataque:75-117`); los nombres ocultos de las celdas, dentro de un ancestro posicionado (`table-desplazable-h6.test.tsx`: la tabla usa `Table` de `components/ui/`).

### §E8.3. Los seis inventarios (contra `9ddd0e8`)
1. **Pruebas que leen el código** (las 52 de §E7.3, sin nuevas en 01g1 que lean código): cambian `estatico-01f.test.ts` (lista cerrada) y `styles/clases-r1.ataque.test.ts` (C-32). `components/layout/estatico-r1.ataque.test.ts` no cambia (ningún `CampoContrasena`; ningún «Ocultar»). `features/admin/cuentas-r1.ataque.test.tsx:591` y `maestros-03b-r1.ataque.test.tsx:541` leen solo `features/admin`. El resto aplica sus reglas a lo nuevo ("Vigiladas").
2. **Conducta con la vista desmontada, por conteo o con rutas inesperadas** (la lección de L-01): 01h **no suma ninguna petición a una vista existente**: el destino nuevo es un enlace, y los accesos del inicio del admin (`features/admin/cuentas-view.test.tsx:166-190`, ADM-1F24) se derivan de `DESTINOS_POR_ROL` y exigen que la ruta exista (la existe). Por eso las pruebas que vigilan peticiones inesperadas en el marco del admin (`features/admin/errores-ch3-r1.ataque`, `formularios-ch3`, `rutas-ch3-r1.ataque`, `secuencias-ch3-r2.ataque`, `estado-pago-01g*`, `movimientos-01g`, `maestros-01g-r2/r3.ataque`, `usuarios-01g-r1/r2.ataque`, `redirige-01g`) no cambian: por `rg -l "inesperadas" frontend/src` cruzado con las que montan el marco del admin, ninguna monta `/admin/en-vivo`. Las nuevas fijan con la vista desmontada: crear, guardar o borrar avisan (el error o el éxito) y no navegan; «Iniciar» lleva la pestaña al aula o, si falla, la cierra con un aviso; una recarga fallida no avisa.
3. **Mutaciones que cambian lo que muestran las vistas nuevas:** crear, guardar y borrar una sala, e «Iniciar» (la abre) ⇒ `CLAVE_PREFIJO_DE_SALAS` (las dos listas) y `claveSala(salaId)`; un `404`, `SESION_YA_INICIADA` o `SESION_MODIFICADA` ⇒ lo mismo. **De otros módulos:** archivar o restaurar una clase y dar de baja o reactivar una cuenta (`features/clases`, `features/admin`, el mismo administrador) cambian qué clases y personas se pueden invitar y si una invitación sigue valiendo: la lista de clases invitables y la búsqueda de personas llevan `staleTime: 0` y se piden cada vez que se abre el formulario, y la sala se lee al abrir su edición, así que no hace falta que esos módulos marquen nada (no se tocan). Las listas de salas no muestran nada de eso (solo conteos).
4. **Claves nuevas** (en `services/envivoService.ts`): `CLAVE_PREFIJO_DE_SALAS = ["envivo", "salas"]`, `claveSalas(momento) = ["envivo", "salas", momento]`, `claveSala(salaId) = ["envivo", "sala", salaId]`, `CLAVE_CLASES_INVITABLES = ["envivo", "invitables", "clases"]`, `clavePersonasInvitables(termino) = ["envivo", "invitables", "personas", termino]`; de mutación, `CLAVE_CREAR_SALA = ["envivo", "crear-sala"]`, `claveEditarSala(salaId)`, `claveBorrarSala(salaId)`. Cada id va después de su segmento fijo; `momento` y `termino` también; `"sala"` y `"salas"` son segmentos distintos (el prefijo de las listas no alcanza el detalle). El `salaId` es el de la fila del servidor o el de la ruta en minúsculas (`useParams` pasa tal cual; la vista lo baja a minúsculas al armar la clave, como hace el servidor).
5. **Listas paginadas y respuestas de mutaciones:** ninguna mutación escribe su respuesta en la caché: se marcan viejas y se vuelven a pedir con todas sus páginas; unión con `unirPaginasSinRepetidas`; con páginas pendientes, una sala nueva aparece en su lugar si cae en lo cargado o al pulsar «Ver más». La lista de clases invitables no recibe escrituras.
6. **El foco:** en las listas, `useFocoDeLaLista` (al borrar, al mismo control de la fila vecina, a la vecina o al `h2`; si la sala se abre y pierde «Editar» y «Borrar sala», a su «Iniciar»; si la lista se reemplaza por su error, al `h2`). En el formulario: tras `409 SESION_MODIFICADA`, a «Título de la sala» al llegar la sala nueva; si la vista se reemplaza (`404`, abierta, error de carga), a la raíz de la vista (`tabIndex={-1}`, `useFocoAlPerderseElControl`); en el selector, «Quitar» lleva el foco al «Quitar» de la siguiente persona, de la anterior o al `h3` «Personas»; «Invitar» lleva el foco al texto «Invitada» que lo reemplaza (no al cuerpo). Al crear o guardar con éxito, la vista navega a `/admin/en-vivo` y el foco va al `h1` «En vivo». Nunca a `<body>`. Avisos excluidos: los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (la persona ve la pantalla de `apiClient`).

### §E8.4. Errores, aviso tardío y matriz
- **Traducción** (`features/envivo/data.ts` y `lib.ts`): `mensajeDeErrorDeSala(error, accion)` con `accion` `"guardar" | "borrar"` y `TRADUCCION_DE_ERRORES_SALAS` (códigos fijos, copiados del servidor de 01c: `SESION_YA_INICIADA` → S-29, `SESION_MODIFICADA` → S-27, `SESION_NO_ENCONTRADA` → G-08, `SIN_ACCESO_A_LA_SALA` → G-09, `ENVIVO_NO_DISPONIBLE` → T-32, `ROL_NO_PERMITIDO` → T-38; `textosPorCampo`: `salaId` → G-08; genéricos S-25 y S-26); `mensajeDeConsultaDeSalas(error)` (cursor → S-12; si no, S-10); `mensajeDeEntradaDeSala` (§E8.1). Los `VALIDACION` de los campos pintados (`titulo`, `inicio`, `duracionMinutos`, `invitados`) van a su `ErrorDeCampo` («invitados», bajo la sección «Invitados»); cualquier otro, al `MensajeError` del formulario, sin la ruta.
- **El aviso tardío de una sala** (nota de 01f para 01h): **completo, sin filtro**, como 01g1. Una sala no tiene clase ni contexto de solo lectura; lo que la vuelve inmutable (abierta o borrada) llega como código del servidor (`SESION_YA_INICIADA`, `SESION_NO_ENCONTRADA`), cuyos textos no piden repetir.
- **Matriz de 01h** (el primer resumen del programador la trae completa):

| Disparador | Reemplaza (R) | Redirige (D) | 409 / 404 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| «Próximas salas» / «Salas anteriores», primera carga | el bloque de esa lista: S-10, sin aviso; la otra sigue; las cuatro combinaciones | sin aviso | cursor: S-12 | S-10 | dos listas independientes | — |
| ídem, recarga con datos | otro `4xx`: la lista se reemplaza por su error | sin aviso | cursor: S-12 | conserva; un aviso S-11 por fallo, id único | `cancelRefetch: false` | sin aviso |
| «Ver más» | otro `4xx`: se reemplaza | sin aviso | cursor: S-12 | conserva, un aviso S-11 y el botón | `enEspera={isFetching}` | — |
| La vista montada de nuevo con una lista conservada y su recarga en vuelo | — | — | — | la lista sigue, sin S-10, hasta la respuesta | una recarga | — |
| «Iniciar» (fila) | — | sin aviso; pestaña cerrada | G-08 (la fila sale), T-32; pestaña cerrada | T-29 | una petición | la pestaña recibe el enlace; si falla, se cierra y un aviso |
| «Sí, borrar sala» | — | sin aviso | S-29: aviso, recarga, foco a «Iniciar»; G-08: aviso, la fila sale | un aviso S-26; la confirmación sigue | una petición | un aviso (error) o S-24 (éxito) |
| Lectura de la sala al abrir la edición | la vista: S-30 (error), G-08 (`404`), S-29 (abierta), con «Volver a En vivo» | sin nada | G-08 | S-30 | — | — |
| «Crear sala» / «Guardar cambios» | — | sin aviso | S-27 en el formulario y recarga (T-14); S-29 o G-08: la vista se reemplaza | `MensajeError` S-25 en el formulario; lo escrito se conserva | guarda con ref y caché de mutaciones: una petición | un aviso (error) o S-22/T-25 (éxito); no navega |
| «Iniciar ahora» | — | sin aviso; pestaña cerrada | primer paso como «Crear sala»; entrada como «Iniciar» | ídem | ídem | ídem |
| Clases invitables (y «Cargar más clases») | la sección de clases: S-19, sin aviso | sin aviso | — | S-19; con datos, se conservan y un aviso S-19 | `enEspera={isFetching}` | — |
| «Buscar» persona | — | sin aviso | — | los resultados: S-20, sin aviso | `enEspera` mientras busca | — |

### §E8.5. `VALIDACION` fuera de contrato y frases de recuperación
**`VALIDACION` fuera de contrato** (los dos formularios, «nueva» con sus dos botones y «editar»; `formulario-sala-01h.test.tsx`, VIVO-1H13). En cada caso, un solo mensaje legible (un `ErrorDeCampo` con texto o el `MensajeError` del formulario, nunca los dos ni ninguno), lo escrito (también los invitados) se conserva y el botón sale de la espera:
- (i) campo que el formulario no pinta: `"cuerpo: No es válido"` y `"claseId: …"` → `MensajeError`;
- (ii) mensaje vacío o de solo espacios (`""`, `"   "`, `"titulo: "`) → S-25 (bajo «Título de la sala» si el prefijo lo nombra);
- (iii) prefijo con ruta: `"invitados.claseIds.0: Elige una clase válida"` y `"invitados.usuarioIds.3: Elige una persona válida"` → el texto sin la ruta en el `MensajeError` (un prefijo con ruta nunca cae en un `ErrorDeCampo`, `lib/errores-de-api.ts:23`);
- (iv) campo que se pinta solo en otro modo: en «nueva», `"version: La versión de la clase en vivo no es válida"` → `MensajeError`; en «editar» no hay campo exclusivo del otro modo: se sustituye por el `400` general de 01c («Hay una clase o una persona que ya no se puede invitar.»), que va al `MensajeError` con su texto (DH-22 a);
- (v) un rechazo del servidor seguido de un envío que la validación local rechaza (por ejemplo, el `400` general y luego quitar todos los invitados): se lee solo «Invita al menos a una clase o a una persona».
- `lib-01h.test.ts` recorre `ENTRADAS_FUERA_DE_CONTRATO` con `mensajeDeErrorDeSala` (dos acciones), `mensajeDeConsultaDeSalas` y `mensajeDeEntradaDeSala`.

**Frases de recuperación** (`caminos-01h.test.tsx`, VIVO-1H17; `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx`; en cada camino la acción vuelve a pedir lo prometido y el texto desaparece):
1. **S-10** (lista sin cargar) y **S-12** (cursor vencido, «Vuelve a abrir En vivo…»): (a) pulsar «En vivo» de la barra estando en `/admin/en-vivo` (otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a «Movimientos» y volver antes de 30 s (`useMarcarViejaSiQuedoEnError`); (c) atrás y adelante. La vista no tiene id: no hay «otra sala y vuelta».
2. **S-27** (`SESION_MODIFICADA`): (a) volver a guardar tras la recarga; (b) «Volver a En vivo» y «Editar» otra vez (lee la sala de nuevo); (c) atrás y adelante.
3. **S-28** (la recarga tras el conflicto falló): (a) repetir «Guardar cambios» (pide la sala, no el `PUT`); (b) «Volver a En vivo» y «Editar» otra vez.
4. **S-30** (la sala no se pudo leer al abrir): (a) «Volver a En vivo» y «Editar» otra vez; (b) atrás y adelante; (c) pulsar «En vivo» y volver a abrirla.
5. **S-19** (clases invitables): (a) «Cargar más clases» si había datos (repite la página); (b) cerrar el formulario con «Volver a En vivo» y abrirlo otra vez (la lista se pide de nuevo, `staleTime: 0`).
6. **S-20** (la búsqueda falló): repetir «Buscar» con el mismo término (`refetch({ cancelRefetch: false })`) o con otro.
7. **S-25, S-26 y T-29** («Inténtalo de nuevo.»): repetir el control que falló; **T-32** («Inténtalo de nuevo en unos minutos.»): repetir «Iniciar» en la fila.
- «Avisa a administración.» (G-07) no aparece en 01h: el administrador modera y nunca recibe `SALA_LLENA`.

### §E8.6. Textos y `DESIGN.md`
**Ya aprobados (se reutilizan):** T-09 (duraciones), T-21 («Iniciar»), T-25 («Cambios guardados.»), T-29, T-32, T-38, G-06 a G-09, y los del servidor de 01c que se copian como fijos: «Escribe el título de la sala», «Invita al menos a una clase o a una persona», «Hay una clase o una persona que ya no se puede invitar.», «La sala se puede programar hasta 366 días adelante.», «Puedes invitar hasta 50 clases», «Puedes invitar hasta 200 personas». **Para aprobar en bloque** (en `features/envivo/data.ts`, `TEXTOS_SALAS`, y la fila del destino en `components/layout/data.ts`):

| Id | Dónde | Texto |
|---|---|---|
| S-01 | Destino de la barra (icono `Video`) | En vivo |
| S-02 | `h1` de la vista | En vivo |
| S-03 | Enlace `primary` | Nueva sala |
| S-04 | `h2` de las listas | Próximas salas · Salas anteriores |
| S-05 | Columnas | Sala · Inicio · Duración · Invitados · Acciones |
| S-06 | Celda «Invitados» | «{n} clases y {m} personas», «1 clase», «1 persona», «{n} clases», «{m} personas» |
| S-07 | Vacíos | No hay salas programadas. · Aún no hay salas anteriores. |
| S-08 | Cargando (cada lista) | Cargando las salas… |
| S-09 | «Ver más» | Ver más salas próximas · Ver más salas anteriores |
| S-10 | Primera carga fallida | No pudimos cargar las salas. Revisa tu conexión e inténtalo de nuevo. |
| S-11 | Recarga fallida con datos | No pudimos actualizar las salas. Mostramos la última versión que tenemos. |
| S-12 | Cursor vencido | Las salas cambiaron mientras las veías. Vuelve a abrir En vivo para verlas completas. |
| S-13 | Botones de la fila (nombre oculto: el título) | Iniciar · Editar · Borrar sala |
| S-14 | Vista de la edición | Volver a En vivo · Nueva sala · Editar sala |
| S-15 | Campo | Título de la sala |
| S-16 | Confirmación en línea | Nadie podrá entrar a esta sala y saldrá de la lista. · Sí, borrar sala · No borrar |
| S-17 | Botones del formulario | Crear sala · Iniciar ahora · Guardar cambios · Cancelar |
| S-18 | Sección de invitados | Invitados · Clases · Personas · Cargar más clases · Clases invitadas que ya no están en la lista · No hay clases activas. |
| S-19 | Clases invitables sin cargar | No pudimos cargar las clases. Revisa tu conexión e inténtalo de nuevo. |
| S-20 | Búsqueda fallida | No pudimos buscar. Revisa tu conexión e inténtalo de nuevo. |
| S-21 | Buscador | Buscar persona por nombre o correo · Buscar · Escribe al menos 3 letras · Invitar (oculto: «a {nombre}») · Invitada · Quitar (oculto: «a {nombre}») · Alumno · Maestro · Personas invitadas |
| S-22 | Éxito al crear | Sala creada. |
| S-23 | Búsqueda con más resultados / sin resultados | Hay más resultados: escribe más letras para encontrar a la persona. · No encontramos a nadie con esa búsqueda. |
| S-24 | Éxito al borrar | Sala borrada. |
| S-25 | Genérico al guardar (crear, iniciar ahora, editar) | No pudimos guardar la sala. Inténtalo de nuevo. |
| S-26 | Genérico al borrar | No pudimos borrar la sala. Inténtalo de nuevo. |
| S-27 | `SESION_MODIFICADA` (del servidor de 01c) | Otra persona cambió esta sala. Revisa los datos y vuelve a guardar. |
| S-28 | Recarga fallida tras el conflicto | No pudimos cargar la sala actual. Revisa tu conexión e inténtalo de nuevo. |
| S-29 | `SESION_YA_INICIADA` y la sala abierta al abrir la edición (del servidor de 01c) | Esta sala ya se abrió: no se puede cambiar ni borrar. |
| S-30 | La sala no se pudo leer al abrir la edición · cargando | No pudimos cargar la sala. Revisa tu conexión e inténtalo de nuevo. · Cargando la sala… |

**`docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano):**
- **(1) §7.35, al final, una viñeta nueva:**
  > - **«En vivo» del administrador: salas (ENVIVO-01h):** destino «En vivo» de la barra (`/admin/en-vivo`, icono `Video`, activo en sus subrutas), pantalla densa y opaca (§8). Una `Card` con el `h1` «En vivo» y «Nueva sala» (`primary`, la acción principal); debajo, «Próximas salas» y «Salas anteriores», cada una una tabla (§7.9) con «Sala», «Inicio», «Duración», «Invitados» (el conteo: «2 clases y 5 personas»; los invitados se ven al editar) y «Acciones», de 20 en 20 con «Ver más salas próximas» o «Ver más salas anteriores». En «Próximas», «Iniciar» (`outline`, `sm`; abre el aula en una pestaña nueva, como «Entrar»), y mientras nadie la abrió, «Editar» y «Borrar sala» (`ghost`, `sm`; borrar con la confirmación de §7.14: «Nadie podrá entrar a esta sala y saldrá de la lista.», «Sí, borrar sala» y «No borrar»). En «Anteriores», sin «Iniciar»; una que nunca se abrió conserva solo «Borrar sala». «Nueva sala» y «Editar sala» son vistas propias (`/admin/en-vivo/salas/nueva` y `/admin/en-vivo/salas/:salaId`) con «Volver a En vivo», «Título de la sala», «Fecha y hora», «Duración» e «Invitados»: las clases activas con casillas y «Cargar más clases» (las invitadas que ya no están en la lista, aparte y marcadas), y las personas con «Buscar persona por nombre o correo», «Invitar» y la lista de «Personas invitadas» con «Quitar». Al pie, «Crear sala» (`primary`) e «Iniciar ahora» (`outline`), o «Guardar cambios» y «Cancelar». Una sala ya abierta no se edita: la vista dice «Esta sala ya se abrió: no se puede cambiar ni borrar.». Si otra persona la cambió, el formulario dice «Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.», trae los datos nuevos y lleva el foco a «Título de la sala».
- **(2) §7.4, en la viñeta de los destinos del administrador,** el texto «"Maestros" (`/admin/maestros`) y "Movimientos" (`/admin/movimientos`); los demás» pasa a «"Maestros" (`/admin/maestros`), "Movimientos" (`/admin/movimientos`) y "En vivo" (`/admin/en-vivo`, en sus subrutas; ENVIVO-01h); los demás».

### §E8.7. Pruebas, comprobación humana, cierre y lecciones
**Pruebas requeridas** (reloj fijo donde haya fechas; `window.open` falso; `rutas` de `app/router` y la configuración de `app/providers.tsx` en las de vista; ninguna llama a la API):
- **VIVO-1H01** (`salas-01h.test.tsx`) El destino «En vivo» en la barra del admin, al final, activo en `/admin/en-vivo` y en sus subrutas (también con mayúsculas y barra final), y en los accesos del inicio del admin; el estudiante y el maestro no lo tienen.
- **VIVO-1H02** (ídem) La vista: `h1`, «Nueva sala» como única `primary`, las dos tablas con sus columnas; toda la vista dentro del contexto opaco y denso; los nombres ocultos de las celdas dentro de un ancestro posicionado.
- **VIVO-1H03** (ídem) Estados de cada lista (error → cargando → vacío → datos) con S-07, S-08 y S-10; las cuatro combinaciones de la primera carga.
- **VIVO-1H04** (ídem) Las filas: título, inicio en 24 h, duración, el conteo de S-06 en sus seis formas; los controles por momento y `puedeGestionar` (en «Anteriores», sin «Iniciar»; una nunca abierta, solo «Borrar sala»).
- **VIVO-1H05** (ídem) «Ver más» de cada lista con `cursor` y `cursorInicio`; recarga y «Ver más» fallidos: red o `5xx` conservan y avisan una vez (S-11, mismo id), cursor ⇒ S-12, `403`/`404` ⇒ el error; una sala repetida entre páginas aparece una vez; con páginas pendientes, una sala nueva aparece una sola vez.
- **VIVO-1H06** (ídem) «Borrar sala»: confirmación con el foco en «No borrar»; «No borrar» devuelve el foco; «Sí, borrar sala» ⇒ `DELETE`, S-24, la fila sale y el foco va a la vecina o al `h2`; `409 SESION_YA_INICIADA` ⇒ S-29, recarga y foco a «Iniciar»; `404` ⇒ G-08; red ⇒ S-26 y la confirmación sigue.
- **VIVO-1H07** (ídem) «Iniciar»: `POST /api/envivo/salas/{id}/entrada`, la pestaña abierta en el clic con `opener` nulo y el enlace por `location.replace`; con éxito, las listas se piden otra vez y la fila pierde «Editar» y «Borrar sala» con el foco en «Iniciar»; `404` ⇒ G-08 y la fila sale; los que redirigen, sin aviso; con la ventana bloqueada, la misma pestaña.
- **VIVO-1H08** (`formulario-sala-01h.test.tsx`) Crear: el cuerpo es `{ titulo, inicio (UTC), duracionMinutos, invitados: { claseIds, usuarioIds } }`; con éxito, S-22, navega a `/admin/en-vivo` con el foco en el `h1` y las listas se piden otra vez; validación local sin petición: título vacío, fecha pasada, sin invitados, más de 50 clases o 200 personas.
- **VIVO-1H09** (ídem) «Iniciar ahora»: `window.open` antes del primer `fetch`; `inicio: null`; luego la entrada; sin título o sin invitados, ninguna pestaña; si falla un paso, la pestaña se cierra.
- **VIVO-1H10** (ídem) Editar: abre con la lectura del servidor (`GET` ruta 8, una petición por apertura); `PUT` con la `version` **de esa lectura** aunque una recarga de la lista traiga otra (T-12); con éxito, T-25, navega y el foco va al `h1`.
- **VIVO-1H11** (ídem) `409 SESION_MODIFICADA`: S-27, una lectura de la sala, los valores y la versión se reemplazan **al llegar** y el foco va a «Título de la sala»; volver a guardar manda la versión nueva; recarga fallida ⇒ S-28 y «Guardar cambios» pide la sala sin `PUT` (T-14).
- **VIVO-1H12** (ídem) La edición de una sala abierta (`puedeGestionar` falso) ⇒ S-29 sin formulario; `404` ⇒ G-08; error de carga ⇒ S-30; en los tres, «Volver a En vivo» y el foco en la raíz.
- **VIVO-1H13** (ídem) `VALIDACION` fuera de contrato, (i) a (v) de §E8.5, en «nueva» (con los dos botones) y en «editar».
- **VIVO-1H14** (`invitados-01h.test.tsx`) Clases: las activas con casillas, «Cargar más clases», las invitadas fuera de lo cargado aparte y marcadas; quitar y volver a marcar; S-19 y su recuperación.
- **VIVO-1H15** (ídem) Personas: sin pedir con menos de 3 letras (S-21); `GET /api/admin/usuarios?q=…&limite=20`; solo cuentas activas de alumno o maestro; «Invitar» ⇒ «Invitada» con el foco en ese texto; «Quitar» ⇒ el foco al «Quitar» vecino o al `h3`; S-23 en sus dos formas; S-20 y repetir «Buscar»; Enter en el buscador no envía el formulario de la sala.
- **VIVO-1H16** (`formulario-sala-01h.test.tsx` y `salas-01h.test.tsx`) Doble envío con `fireEvent.submit` y `fireEvent.click` reales: «Crear sala», «Iniciar ahora», «Guardar cambios», «Sí, borrar sala», «Iniciar», «Buscar» y «Cargar más clases» ⇒ una petición cada uno; con el control montado de nuevo mientras vuela, una (caché de mutaciones); cada guarda se comprueba quitándola.
- **VIVO-1H17** (`caminos-01h.test.tsx`) Las frases de §E8.5, un caso por camino.
- **VIVO-1H18** (ídem) La vista montada de nuevo (pulsar «En vivo», volver de «Movimientos», el historial) con una lista conservada y su recarga en vuelo: la lista sigue, sin S-10; al soltarla con éxito, la nueva; con otro fallo de red, se queda y un aviso.
- **VIVO-1H19** (`salas-01h.test.tsx`) Vista desmontada (se navega a «Movimientos» con la petición en vuelo): crear, guardar y borrar avisan una vez y no navegan; «Iniciar» lleva la pestaña al aula o la cierra con un aviso.
- **VIVO-1H20** (`editar-sala`, dentro de `formulario-sala-01h.test.tsx`) `key={salaId}`: de la edición de la sala A a la de B (por la URL), el formulario se monta de nuevo con la lectura de B, sin valores de A.
- **VIVO-1H21** (`lib-01h.test.ts`) `textoDeInvitados`, `cuerpoDeCrearSala`, `cuerpoDeEditarSala`, `valoresDeLaSala`, `validarFormularioDeSala`, las rutas; la traducción con `ENTRADAS_FUERA_DE_CONTRATO` (§E8.5); los textos fijos aunque el servidor mande otros.
- **VIVO-1H22** (`salas-01h.test.tsx`) El estudiante y el maestro en `/admin/en-vivo` terminan donde manda la guarda por rol, sin pedir `/api/admin/salas`.

**Comprobación humana:** 01h deja listo el **punto 6** de §E1.9 (el admin, con el teclado: crea una sala invitando a la clase del alumno, «Iniciar» la abre, el alumno la ve en «Próximas» y entra, el admin la cierra; al borrar una sala no abierta, el foco queda en un lugar visible). Con 01f y 01g1, quedan listos los puntos **1 a 6**: con DH-19 (a), aprobada, al cerrar 01h van las **dos tandas** de K-05 (la de FORO-01, 7 puntos, y la de ENVIVO, puntos 1 a 6, cada una de hasta 10 minutos), con los datos previos de §E2.5 (sin la clase 3, que es del punto 7). Los puntos 7 y la segunda parte van con 01i y 01g2.

**El cierre de 01h (DH-19 a, con DH-23):** con DH-23 (a), el PR intermedio a `main` con 01a a 01h (las grabaciones no estarán terminadas aunque el proveedor ya respondió), y los documentos de la primera tanda de §E1.10 que no dependen de grabaciones: `CLAUDE.md` («Ubicaciones compartidas»: `components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`; la segunda excepción de `services/navegacion.ts`, `llevarAlAula`, K-08; la fila del módulo `envivo`: la página de la clase, «Próximas» y las salas del admin), ESSENTIALS «Tablas» (las de 01b) y PRD §6 (las vistas nuevas sin grabaciones). Los textos literales los propone el manager en su revisión final y los aplica el orquestador.

**Lecciones de 01f y 01g1, desde el primer paso:** las pruebas se escriben y se ven en rojo antes del código; cada guarda se comprueba quitándola; los dobles envíos con `fireEvent` reales y el `submit` con `fireEvent.submit`; la versión fijada al abrir (T-12) y la recarga tras el conflicto decidida al llegar la respuesta (T-14); el aviso de una respuesta tardía se decide al llegar; ninguna petición nueva en una vista existente sin inventariar las pruebas que vigilan rutas inesperadas (L-01); nada se declara redundante sin la mutación que lo pruebe; la matriz va en el primer resumen.

**Pasos:** (1) el orquestador lleva S-01 a S-30, DH-21 y DH-22 al humano y transcribe §E8.6; (2) programador: claves, `types`, `data`, `lib` y `lib-01h.test.ts`; `hooks`; las vistas y componentes con sus pruebas; el destino y las rutas con la lista cerrada (`contenedor-rol`, `estatico-01f`); (3) `npm run lint` y `npx vitest run src/features/envivo src/components/layout src/app src/features/admin` (antes, la pregunta de "Trabajo en paralelo"); (4) tester: ronda 0 (C-29 a C-31) y ronda 0 bis (C-32), ataques; manager: suite completa y `build`; commit; las dos tandas de la comprobación humana y el PR intermedio (DH-19 a).

### §E8.8. Para el humano
- **DH-21 · Cómo se ve la lista de salas cuando hay muchos invitados (O-28 y decisión 3 de 01c).** Hoy el servidor manda, por cada sala de la lista, todos sus invitados (hasta 250); con 20 salas por página son unos 500 KB en el peor caso.
  - **(a) Recomendada: sin tocar el servidor.** La lista pide 20 salas por página y muestra solo el conteo («2 clases y 5 personas»); los nombres se ven al editar la sala. Es una pantalla del administrador, de uso esporádico.
  - (b) Cambiar el servidor para que la lista mande solo los conteos (una subentrega de backend aparte, con sus pruebas; cambia `shared/`). Más ligera, pero agrega una subentrega.
- **DH-22 · Qué ve el administrador cuando una sala ya no se puede guardar porque una clase invitada se archivó o una persona invitada se dio de baja (O-26, D02c y decisión 6 de 01c).** El servidor responde «Hay una clase o una persona que ya no se puede invitar.» sin decir cuál.
  - **(a) Recomendada: sin tocar el servidor en 01h.** El formulario muestra ese mensaje; el administrador revisa las clases invitadas que aparecen aparte («Clases invitadas que ya no están en la lista», que reúne las archivadas) y las personas, y quita la que no vale. Es un caso raro (alguien archivó o dio de baja entre crear y editar la sala).
  - (b) Que el servidor marque cada invitado que ya no vale (un campo más en la sala; toca `shared/`, `core/` y el adaptador, con pruebas): el formulario diría exactamente cuál quitar. Sería una subentrega de backend aparte (o entraría con 01d, que ya toca `shared/src/envivo.ts`).
- **DH-23 · El PR intermedio al cerrar 01h (DH-19 a), ahora que el proveedor respondió (§E8.9).** DH-19 (a) decía «si para entonces el proveedor no ha respondido». Ya respondió, pero las grabaciones (01d, 01e, 01g2 e 01i) siguen sin construir.
  - **(a) Recomendada: el PR intermedio va igual al cerrar 01h**, con todo lo de clases en vivo sin grabaciones; las grabaciones, en un PR posterior. La condición de DH-19 (a) se lee como «si las grabaciones no están terminadas».
  - (b) Esperar a 01i para un solo PR (DH-16).

### §E8.9. Grabaciones tras la respuesta del proveedor (2026-11-25)
**(Decisión del humano, 2026-11-25.)** Literal en `aprobacion.md`, "Respuesta del proveedor sobre el MP4 (2026-11-25)", y en `docs/ESTADO.md` §4 y §3. Esta sección **no cambia 01h** ni rediseña todavía 01d, 01e, 01g2 e 01i: fija lo que su enmienda de arranque debe aplicar, con marcas mínimas donde el plan decía lo contrario. No se escribe aquí ningún dato de la cuenta ni del ticket del proveedor.

**Lo que respondió el proveedor, en resumen:** su API de BigBlueButton solo expone `presentation`, y `getRecordings` no listará el video en ningún plan; el enlace firmado del MP4 dura 15 minutos; el aviso de grabación lista (`meta_bbb-recording-ready-url`) aún no funciona y será solo para el MP4; prepara una API propia para copiar el MP4 (sin fecha firme); los planes de pago funcionan igual que el gratuito.

**Las seis decisiones, literales:**
> 1. Mantén el orden de la Enmienda 6.
> 2. En la subentrega de grabaciones, la consulta periódica de getRecordings pasa de respaldo a mecanismo principal. El aviso de grabación lista queda como mejora futura; nada depende de él.
> 3. El respaldo provisional (enlace del reproductor, formato presentation) es el comportamiento por defecto hasta que exista la API del MP4. Registra como riesgo aceptado que ese enlace no lleva firma y se puede compartir fuera de la clase.
> 4. La obtención del MP4 va detrás de una pieza propia en core/ (por ejemplo, "obtener el MP4 de una grabación"), sin implementación del proveedor por ahora. Cuando llegue su API se agrega como adaptador aparte, sin tocar la parte estándar de BigBlueButton.
> 5. DEPLOY no depende de esa API: si no está lista, la plataforma sale con el reproductor provisional.
> 6. Todo lo que identifica a la cuenta del proveedor (URL, secreto, número de cuenta y la futura llave de la API del MP4) va en backend/.env, y en backend/.env.example solo el nombre de la variable sin valor. Nada de eso se escribe en el código ni en las pruebas. Pasar de la cuenta de prueba a la del colegio debe ser solo cambiar esos valores.

**Lo que cambia en el plan de las subentregas en espera** (lo escribe su enmienda de arranque; aquí, el qué):
1. **El orden (decisión 1):** 01f → 01g1 → 01h (sin cambio) y después **01d → 01e → 01g2 → 01i** **(Decisión del humano, 2026-11-30: pasa a 01d → 01g2 → 01e → 01i; manda §E-01d)**. **Dejan de esperar al proveedor:** con las decisiones 3 y 4, ninguna necesita su API del MP4; arrancan después de 01h, cada una con su enmienda de arranque. La PARADA de la comprobación 3 (§D-1, §E6.3) queda **resuelta por decisión del humano**: no hay MP4 por `getRecordings`, y el diseño sigue sin él.
2. **01d, el registro de grabaciones (decisión 2):** el sondeo periódico de `getRecordings` (cada 10 minutos, 30 días hacia atrás, S-08) es **el mecanismo principal**, no un respaldo. El aviso de grabación lista (`verificarAvisoDeGrabacion`, ya probada en 01a, y su ruta, que era de DEPLOY por N-32) queda como **mejora futura**: nada lo usa ni depende de él, y DEPLOY no lo conecta.
3. **01d, 01g2 e 01i, el reproductor provisional por omisión (decisión 3, que generaliza la c) del 2026-11-24):** toda grabación registrada se muestra con el enlace del reproductor (`presentation`), marcada como provisional, mientras no tenga MP4 copiado; es el comportamiento normal, no un plan B. El análisis de §E6.8 sigue valiendo: **sin cambiar la migración** (estado `pendiente`, `clave_objeto` fija desde el registro, el enlace pedido a `getRecordings` por `record_id` al abrirla, sin guardarlo). **Riesgo aceptado por el humano (R-25):** el enlace del reproductor no lleva firma y se puede compartir fuera de la clase; quien lo tenga ve la grabación. La plataforma solo lo entrega a quien tiene acceso a la clase (rutas 13 y 14, con la cadena de middleware), pero no puede retirarlo después. Hasta que exista la copia, **no se borra nada en el proveedor** (§E6.8 b: el borrado a 30 días solo corre tras una copia verificada), y la grabación vive solo ahí (si la cuenta se cierra, se pierde: lo sabe el humano desde PB-1).
4. **01d, el MP4 detrás de un puerto propio (decisión 4):** un puerto nuevo en `core/envivo/` (por ejemplo, `FuenteDelVideo` con `obtenerVideo(recordId)`, que devuelve el flujo del MP4 o «no disponible»), **separado de `ProveedorDeAula`**, y **sin implementación del proveedor** por ahora: el adaptador por omisión responde siempre «no disponible», y el worker deja la grabación provisional sin error ni reintento (no es un fallo). La copia de PB-1 (a) (flujo por partes, verificación de tamaño y tipo, borrado a 30 días) queda escrita para cuando exista un adaptador; las pruebas la ejercen con un doble del puerto. Cuando llegue la API del proveedor, se agrega un adaptador aparte (`adapters/live/video-del-proveedor.ts` o similar), **sin tocar `adapters/live/bbb.ts`** ni la parte estándar de BigBlueButton. El host de descargas y la vigencia de 15 minutos son de ese adaptador futuro (§E6.8, puntos 3 y 4, pasan a él).
5. **DEPLOY (decisión 5):** no depende de esa API: si no está lista, la plataforma sale con el reproductor provisional. La fila de DEPLOY de `ESTADO.md` §3 sobre el aviso de grabación lista deja de ser requisito.
6. **La configuración de la cuenta (decisión 6):** `BBB_URL` y `BBB_SECRET` ya cumplen (en `backend/.env`; en `backend/.env.example`, leído por su ruta explícita, solo los nombres con el valor vacío). El número de cuenta y la llave de la API del MP4 serán **variables nuevas del adaptador futuro**, con el mismo trato (nombre sin valor en `backend/.env.example`, validación en `config/env.ts`, nada en código ni pruebas); 01d no las agrega mientras no exista ese adaptador. Pasar de la cuenta de prueba a la del colegio es cambiar esos valores en el `.env` del servidor (DEPLOY), sin cambiar código. Las pruebas siguen sin llamar al proveedor y sin valores de la cuenta.

**Comprobación de PARADA: ninguna.** Contra el árbol de `9ddd0e8`:
- **La migración de 01b** (`20261118190710_envivo_01_clases_en_vivo`) **no cambia:** el reproductor provisional cabe en el esquema actual (§E6.8, análisis de c): `pendiente` como estado provisional, `clave_objeto` fija desde el registro, ninguna columna para el enlace). El valor de enum opcional `sin_video` de §E6.8 sigue siendo opcional y, si la enmienda de 01d lo quisiera, sería una migración **nueva** (solo agrega), no un cambio de la aplicada.
- **01a no cambia:** el puerto `ProveedorDeAula` (`core/envivo/proveedor.ts`) solo tiene `abrirSala`, `enlaceDeEntrada` y `estadoDeLaSala`; el MP4 va en un puerto nuevo, no en este. `config/env.ts` y las variables `BBB_*` ya siguen la decisión 6. `adapters/live/bbb.ts` (las comprobaciones `listarGrabaciones` y `borrarGrabacion`) y el subcomando `envivo:comprobar -- video` siguen como diagnóstico (dirán que no hay formato de video).
- **01b, 01c, 01c2, 01f y 01g1 no cambian:** ninguna toca grabaciones.
- **La decisión c) del 2026-11-24** no se contradice: la decisión 3 la convierte en el comportamiento por defecto.
- **Un detalle para el humano, sin PARADA:** el plan (§E6.8) y `aprobacion.md` nombran los dominios públicos del proveedor (el del reproductor y el de descargas). No identifican la cuenta (la decisión 6 habla de la URL de la cuenta, el secreto, el número de cuenta y la llave), pero si el humano los considera datos de la cuenta, el orquestador los puede generalizar en esos dos documentos.

## §E7. Enmienda 7 (2026-11-25): la enmienda de arranque de 01g1 («Próximas clases en vivo»)
Base: **`75dc22e`** (01f cerrada). **§E7 manda sobre lo anterior en lo que toca a 01g1** (§D-5 «Próximas clases en vivo», §E6.1, §E6.B.11 y la fila «Próximas (01g)» de la "Matriz"). Búsquedas con la exclusión de §E1.4. 01g1 no toca `backend/`, `shared/` ni `infra/`: consume la ruta 12 (`GET /api/envivo/proximas`, roles estudiante y maestro, hasta 20, `proximasRespuestaSchema`) y las entradas de las rutas 5 y 11.

**Lo que el humano aprueba, en llano:** en el inicio del alumno y del maestro aparece «Próximas clases en vivo»: las clases en vivo y las salas de la administración de los próximos 7 días, cada una con su fecha y hora, la marca «En vivo hoy» si es hoy y el botón para entrar (el maestro, «Iniciar» en sus clases). Si no hay ninguna, el bloque no aparece; si no se pudo cargar, lo dice en el bloque. Apruebas sus textos en bloque (§E7.6). No hay decisiones nuevas.

| Punto | Qué fija | Dónde |
|---|---|---|
| 1 | Diseño del bloque y lo que se comparte con `features/envivo` | §E7.1 |
| 2 | "Se toca" (19, con L-01), "No se toca", lista cerrada, C-27 y C-28, vigiladas | §E7.2 |
| 3 | Los seis inventarios contra `75dc22e` | §E7.3 |
| 4 | Errores, aviso tardío, foco y matriz | §E7.4 |
| 5 | Frases de recuperación y sus caminos; `VALIDACION` | §E7.5 |
| 6 | Textos y `DESIGN.md`, literal | §E7.6 |
| 7 | Pruebas `VIVO-1G01` a `VIVO-1G15`, comprobación humana y lecciones de 01f | §E7.7 |

### §E7.1. Diseño
- **Dónde vive (regla 9: un módulo no importa de otro).** El bloque es de `features/clases` (`components/proximas-clases-en-vivo.tsx`, como §E6.1), y lo que comparte con `features/envivo` **sube a `components/en-vivo/`**:
  - `components/en-vivo/lib.ts` recibe, movidas tal cual desde `features/envivo/lib.ts`, `esHoy`, `textoDeLaInsignia` y `textoDeFechaDeLaSesion` (con su `FORMATO_DE_HORA` y `horaDe`, privados) y `rutaDeEntradaDeSesion` (que pasa a armar la ruta completa `/api/clases/{claseId}/sesiones-en-vivo/{id}/entrada`), y suma `rutaDeEntradaDeSala(salaId)` (`/api/envivo/salas/{salaId}/entrada`). `features/envivo/lib.ts` las reexporta con el mismo nombre. **Sigue con un solo `_blank`** (C-26 y VIVO-1F27 (f)); ningún comentario lo nombra.
  - `components/en-vivo/data.ts` (nuevo): `TEXTOS_DE_LA_ENTRADA` (`entrar`, `iniciar`, `entrarOculto`, `fechaYHora`, `insignia`, y el genérico T-29), y `MENSAJES_DE_LA_ENTRADA`, un objeto con dos mapas de códigos, `clase` (T-30, T-31, T-32, T-35, T-36, T-37 de §E6.B.7) y `sala` (G-06 a G-09 de §E7.6 y T-32), más los `textosPorCampo` de cada tipo (`claseId` → T-37, `sesionEnVivoId` → T-35; `salaId` → G-08). `features/envivo/data.ts` toma de ahí esos valores (`TEXTOS_EN_VIVO.entrar: TEXTOS_DE_LA_ENTRADA.entrar`, `…MENSAJES_DE_LA_ENTRADA.clase` dentro de `mensajesPorCodigo`, el genérico `entrar`): **los valores no cambian**, solo dónde se escriben.
  - `services/envivoService.ts` no cambia (`CLAVE_PROXIMAS` ya existe).
- **`features/clases`:**
  - `hooks.ts`: `useProximasClasesEnVivo()` (`useQuery`, `queryKey: CLAVE_PROXIMAS`, `GET /api/envivo/proximas`, `schema: proximasRespuestaSchema`); y en `useUnirseAClase`, `onSuccess` marca vieja `CLAVE_PROXIMAS` (`{ cancelRefetch: false }`).
  - `lib.ts`: `mensajeDeEntradaDesdeProximas(error, tipo)` (`null` ante `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`, que el archivo ya importa; si no, `mensajeDeErrorDeApi` con `MENSAJES_DE_LA_ENTRADA[tipo]` y el genérico T-29), `rutaDeEntradaDeProxima(proxima)` (por `tipo`: la de la sesión con `proxima.clase.id`, o la de la sala), `renuevaProximas(error)` (`SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA`, `SIN_ACCESO_A_LA_CLASE`, `SIN_ACCESO_A_LA_SALA`) y `estadoDeProximas({ data, isError, error })` (`"nada"` cargando o vacío sin haber tenido filas; `"error"` sin datos, o con datos y un error que no es de red ni `5xx`; `"datos"` con filas, también con un fallo de red o `5xx` de la recarga). La regla «red o `5xx`» se escribe en este archivo con la forma de una línea de las demás (`esApiError`, `SIN_CONEXION`, `estado >= 500`; la subida a `lib/` ya tiene su fila en `ESTADO.md` §3).
  - `data.ts`: `TEXTOS_PROXIMAS` (G-01 a G-05). `types.ts`: reexporta `ProximaClaseEnVivo` de `@campus/shared` y declara `EstadoDeProximas`.
  - `components/proximas-clases-en-vivo.tsx`: `ProximasClasesEnVivo` con la prop `rol: "estudiante" | "maestro"`. Una `Card` con una `section` (`aria-labelledby` de su `h2` «Próximas clases en vivo», `tabIndex={-1}` en la `section` para el foco); la lista con divisores de 1 px; cada fila: el título (texto en `--text-body`, peso 700, **no** encabezado), debajo el nombre de la clase o G-02 y `textoDeFechaDeLaSesion` (`--text-small`, `--muted-foreground`), la insignia de evento (`Badge variant="evento"`, `textoDeLaInsignia`) si `esHoy` con `new Date()` del render, y a la derecha (debajo a 360 px) `BotonEntrar` (`outline`, `size="sm"`): «Iniciar» si `rol === "maestro"` y `tipo === "clase"`; «Entrar» en los demás casos (el maestro invitado a una sala entra como asistente). `mensajeDeError={(error) => mensajeDeEntradaDesdeProximas(error, proxima.tipo)}`; `alFallar` marca vieja `CLAVE_PROXIMAS` si `renuevaProximas(error)`; `alEntrar`, con «Iniciar», marca vieja `clavePrefijoDeSesiones(proxima.clase.id)`. El bloque llama `useRecargarAlPulsarLaSeccion(proximas)` y `useMarcarViejaSiQuedoEnError(CLAVE_PROXIMAS)` y `useFocoAlPerderseElControl(seccionRef, clave)` con la clave de los ids de las filas. Sin duración en la fila ni agrupación por fecha (el texto ya lleva la fecha; corrige el «agrupa por fecha local» de N-21, §E1.8: decisión técnica).
  - `inicio-estudiante-view.tsx` e `inicio-maestro-view.tsx`: `<ProximasClasesEnVivo rol=… />` entre `BloqueDestacado` y `PanelMisClases` (§D-5 decía «después de "Próximas entregas"», que no existe). Nada más cambia en las vistas.
- **Sin «Ver más»** (la ruta da hasta 20) **ni botón propio**: no hay `enEspera=` nuevo (V-06 no cambia: `boton-entrar.tsx` sigue en 1).

### §E7.2. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**"Se toca": 19 archivos** (por `rg -n "useClasesInscritas|useClasesImpartidas|useUnirseAClase|vi\.mock\(\"\./hooks\"|ESPERADOS|esHoy|textoDeLaInsignia|textoDeFechaDeLaSesion|rutaDeEntradaDeSesion" frontend/src` y, por L-01 del manager, `rg -l "inesperadas" frontend/src` cruzado con las pruebas que montan los inicios): 14 del programador, 2 de la lista cerrada, 2 C-n del tester y `docs/DESIGN.md`. No pasa de 30.
1. `frontend/src/components/en-vivo/data.ts` (nuevo)
2. `frontend/src/components/en-vivo/lib.ts`
3. `frontend/src/features/envivo/lib.ts` (las cuatro salen y se reexportan)
4. `frontend/src/features/envivo/data.ts` (los textos de la entrada y de la fecha, desde `components/en-vivo/data.ts`, mismos valores)
5. `frontend/src/features/clases/components/proximas-clases-en-vivo.tsx` (nuevo)
6. `frontend/src/features/clases/hooks.ts`
7. `frontend/src/features/clases/lib.ts`
8. `frontend/src/features/clases/data.ts`
9. `frontend/src/features/clases/types.ts`
10. `frontend/src/features/clases/inicio-estudiante-view.tsx`
11. `frontend/src/features/clases/inicio-maestro-view.tsx`
12. `frontend/src/features/clases/proximas-01g1.test.tsx` (nuevo)
13. `frontend/src/features/clases/caminos-01g1.test.tsx` (nuevo)
14. `frontend/src/features/clases/traduccion-01g1.test.ts` (nuevo)
15. `frontend/src/features/envivo/estatico-01f.test.ts` (**lista cerrada**: `ESPERADOS` suma `"/src/components/en-vivo/data.ts"` en su orden, y el título de la precondición pasa de «los doce archivos de producción de 01f» a «los trece archivos de producción de 01f y 01g1»; ninguna otra aserción cambia)
16. `frontend/src/features/clases/consultas-ch3.test.tsx` (**lista cerrada, L-01**: monta los dos inicios con un `fetch` falso que anota toda ruta sin respuesta preparada en `inesperadas` y afirma que no hay ninguna, líneas 449 y 462, en CH3-B09 de cada inicio; el `GET /api/envivo/proximas` nuevo pondría en rojo 4 casos. **El cambio exacto:** en `respuestaNormal` (línea 86), después de la rama de `/api/clases/impartidas` (líneas 97-103), una rama `if (pathname === "/api/envivo/proximas") return respuestaJson(200, { proximas: [] })`. Con la lista vacía el bloque no se pinta. **No se tocan** las aserciones de las líneas 449 y 462 ni ninguna otra)
17. `frontend/src/features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx` (**C-27**)
18. `frontend/src/features/clases/inicio-sin-datos-r2.ataque.test.tsx` (**C-28**)
19. `docs/DESIGN.md` (§E7.6; lo transcribe el orquestador)

**"No se toca"** (base `75dc22e`): todo `backend/`, `shared/`, `infra/`, `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, ESSENTIALS, ARCHITECTURE, PRD; en `frontend/src`, todo lo que no está arriba, en particular `components/en-vivo/boton-entrar.tsx` y `hooks.ts`, `services/`, `components/seccion/`, `components/foco/`, `app/`, los componentes y la vista de `features/envivo`, `components/ui/badge.tsx` y toda prueba existente salvo las cuatro de arriba (dos de la lista cerrada y los dos C-n). Una prueba normal no inventariada en rojo en la ronda 0: **PARADA**.

**C-n (los aplica el tester, ronda 0, texto fijo):** los dos inicios montan el bloque, que llama a `useProximasClasesEnVivo` de `./hooks`; estas dos pruebas doblan `./hooks` con una fábrica que no lo trae, y con Vitest 4 leer ese export lanza un error.
- **C-27:** `features/clases/inicio-sin-datos-02c-r1.ataque.test.tsx:32-38`. La fábrica suma, después de `useListaConservadaTrasLaPagina: () => false,`, la línea `useProximasClasesEnVivo: () => ({ data: undefined, error: null, isError: false, isLoading: false, isFetching: false, isStale: false, refetch: () => Promise.resolve() }),`, y el comentario de arriba suma: «ENVIVO-01g1 ronda 0 (C-27, §E7.2): el inicio pinta «Próximas clases en vivo», que llama a useProximasClasesEnVivo de ./hooks; la fábrica suma un doble inerte sin datos ni error (el bloque no se pinta). Ninguna aserción cambia. Sigue protegiendo lo mismo: los inicios sin error, sin carga y sin datos no afirman vacío ni total.».
- **C-28:** `features/clases/inicio-sin-datos-r2.ataque.test.tsx:39-47`, la misma línea después de `useListaConservadaTrasLaPagina: () => false,` y el mismo comentario con «C-28».
- **No cambian:** C-22 (V-06: ningún `enEspera=` nuevo), C-23 (`features/clases/lib.ts` ya importa la lista de códigos), C-24 (los inicios no llaman a `perspectivaDeRuta(`: cada vista sabe su rol), C-25 y C-26 (ningún `_blank` nuevo).

**Vigiladas que aplican a lo nuevo** (además de §D-R0 y de las restricciones de §E6.B.3, que siguen): `_blank` y `window.open(` solo en `components/en-vivo/lib.ts`, una vez (C-26, VIVO-1F27 (f)); `components/en-vivo/` no importa de `features/` (VIVO-1F27 (d), `refactor-01c-r1:419`); textos solo en `data.ts` y `lib.ts`/`hooks.ts` sin frases (VIVO-1F27 (b), que ahora alcanza `components/en-vivo/data.ts`); ningún tipo fuera de `types.ts` (VIVO-1F27 (a), `tareas-01d-r3:391` no aplica); `features/clases` sin `?? []` ni ternarios anidados en JSX (`features/clases/estatico-r1.ataque.test.ts`), sin la expresión de ruta ni `.split(":")` (`errores-ch3-r1.ataque`), sin leer `.puedeBorrar`/`.administracion` ni llamar a `perspectivaDeRuta(` (`estatico-02c-r1`); `features/clases/lib.ts` sigue siendo el único lector de `.message` aprobado del módulo y el bloque no lee `.message` (`estatico-ch3-r1:96`); ningún `isFetchingNextPage` ni `.refetch(` sin `{ cancelRefetch: false }` (CH4-03, CH4-04, ATQ-CH4-34); la mutación de la entrada solo dentro de `BotonEntrar` (ATQ-CH4-31/32). Una sola `primary` por inicio (`inicio-estudiante-view.test.tsx` PR-A18c, `clases-r3.ataque:122-131`): el bloque no tiene ninguna.

### §E7.3. Los seis inventarios (contra `75dc22e`)
1. **Pruebas que leen el código** (las 52: las 49 de antes de 01f más `estatico-01f` y las tres `envivo-01f-r1/r2/r3.ataque`, que no leen código): cambia `estatico-01f.test.ts` (lista cerrada, arriba). Las reglas de C-26 (`entregas-01d-r1:896-908`: `_blank` solo en dos archivos, uno en `components/en-vivo/lib.ts` con `opener` anulado) y de VIVO-1F27 se cumplen con las funciones movidas, que no escriben `_blank`. `features/tareas/entregas-01d-r1:866` y `ver-mas-01e-r3:296-337` leen `features/clases/lib.ts` y `hooks.ts` con reglas sin lista (`?? []`, `disabled`, `console.`, importar de otro módulo de `features`): importar de `@/components/en-vivo/…` no lo es. `features/clases/errores-ch3.test.ts:272-287` (CH3-B15 (4)) no cambia: el bloque no llama a `erroresDeFormularioClases(`. `estatico-03c1-r1:78-82` (CL3-R1-34) sigue: `features/clases/hooks.ts` no declara tipos.
   - **Las que vigilan peticiones con una lista de rutas inesperadas (L-01 del manager).** Por `rg -l "inesperadas" frontend/src` (49 archivos) cruzado con las que montan `InicioEstudianteView`, `InicioMaestroView` o las rutas `/estudiante` y `/maestro`:
     - **`features/clases/consultas-ch3.test.tsx` cambia** (lista cerrada, número 16 de "Se toca"). Su `fetch` falso anota en `inesperadas` toda ruta sin respuesta en `respuestaNormal` (línea 86) y los dos casos CH3-B09 lo afirman vacío (líneas 449 y 462), con los dos inicios entre sus vistas (líneas 395-407): con el bloque, `GET /api/envivo/proximas` caería ahí y pondría en rojo 4 casos. Se suma la rama que responde `{ proximas: [] }`; las aserciones no cambian.
     - **No cambian:** `features/clases/recargas-ch6b-r1.ataque.test.tsx` (monta `/estudiante` y `/maestro`, pero `inesperadas` solo aparece en títulos de ATQ-CH6-44, sin una lista de rutas, y sus conteos filtran por la ruta de cada lista, `deLaLista`, línea 652); `recursos-03d-r1/r2/r3.ataque.test.tsx` (anotan rutas inesperadas, pero no montan los inicios: `/maestro` solo es el valor de `rutaActual` doblado). Las otras 44 no montan los inicios.
2. **Conducta con la vista desmontada o por conteo de peticiones:** las pruebas que montan los inicios (`inicio-estudiante-view.test.tsx`, `inicio-maestro-view.test.tsx`, `consultas-ch3.test.tsx` (que sí cambia, arriba), `clases-r1/r2/r3.ataque`, `ventana-02c-r2.ataque`, `cargar-mas-02c-r2.ataque`, `clase-archivada-01d2-r3.ataque`, `guardas-ch4.test.tsx` de `features/clases` y de `features/auth`, y `app/marco-r1`, `router.ataque`, `fondo-r1`, `fondo-de-la-app`, `contrasena-visible`, `cambiar-contrasena-view`) reciben una petición más, `GET /api/envivo/proximas`, que su `fetch` falso responde con su rama por omisión (un `500` en las que lo revisé). Por eso el error del bloque **no lleva `role="alert"` ni aviso** (G-03 es una nota en línea, como la de los temas de §7.30): `inicio-estudiante-view.test.tsx:178` (`findByRole("alert")`, en singular), `guardas-ch4.test.tsx:327-532` (cuentan `alert`) y los conteos de `aviso.error` siguen igual. Ninguna de esas pruebas cuenta todas las peticiones (`router.ataque:253` cuenta en `/registro`; `marco-r1:444`, solo `/api/auth/logout`). `inicio-maestro-view.test.tsx:100` (`queryAllByRole("button")` vacío) sigue: con el `500`, el bloque no pinta botones.
3. **Mutaciones que cambian lo que muestra el bloque:** programar, «Iniciar ahora», editar y cancelar (01f) ya marcan viejas `CLAVE_PROXIMAS`. **Suma 01g1:** unirse a una clase (`useUnirseAClase`, alumno) ⇒ `CLAVE_PROXIMAS`. La entrada fallida con `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA` o `SIN_ACCESO_*` ⇒ `CLAVE_PROXIMAS`; «Iniciar» con éxito ⇒ `clavePrefijoDeSesiones(claseId)`. **No suman (decisión técnica, corrige §E6.B.11):** archivar y restaurar una clase, crear, editar o borrar una sala, inscribir o quitar alumnos, dar de baja o restringir: las hace el administrador (o el maestro sobre otra persona), y el administrador no tiene «Próximas» (la ruta 12 le responde 403); la caché es de quien navega, así que esas acciones nunca tienen esta clave en su caché. La persona afectada la ve renovada por `staleTime` (30 s), por volver al inicio o por la siguiente entrada (que da el código y renueva).
4. **Claves nuevas:** ninguna (`CLAVE_PROXIMAS` y `CLAVE_ENTRADA_AL_AULA` son de 01f).
5. **Listas paginadas que escriben la respuesta de una mutación:** ninguna (no hay paginación ni escritura en la caché).
6. **El foco:** la `section` del bloque lleva `tabIndex={-1}` y `useFocoAlPerderseElControl` con la clave de los ids: si una recarga quita la fila cuyo botón tenía el foco (cancelada, empezó y terminó, `404`), el foco va a la `section`, nunca a `<body>`. Si el bloque se queda sin filas **después de haberlas mostrado en este montaje**, no desaparece: dice G-04 y conserva la `section` (si nunca tuvo filas, no se pinta). Los avisos que se excluyen (los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`): la persona ve la pantalla a la que la llevó `apiClient`.

### §E7.4. Errores, aviso tardío y matriz
- **El aviso tardío (nota de las rondas 1 a 3 de 01f):** **aviso completo, sin filtro**, como recomienda el manager. El inicio no vive bajo `ClaseLayout`, no tiene el contexto de solo lectura y casi nunca tiene el detalle de la clase en la caché, y «Próximas» no lista clases archivadas. Si la clase se archivó o el aula ya no existe, el servidor responde `CLASE_ARCHIVADA` o `SESION_NO_ENCONTRADA`, cuyos textos no prometen nada, y la fila sale. No cambia la decisión del humano sobre el aviso sin promesa: esa aplica cuando la página ya sabe que la clase está archivada, y aquí no lo sabe.
- **Matriz de 01g1** (el primer resumen del programador la trae completa y el manager la contrasta):

| Disparador | Reemplaza (R) | Redirige (D) | 409 / 404 / 403 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| Consulta de «Próximas», primera carga | el bloque dice G-03 (nota, sin `alert` ni aviso); el resto del inicio sigue | sin nada; `apiClient` saca a la persona | G-03 | G-03 | una petición (`cancelRefetch: false`) | — |
| ídem, recarga con datos | otro error: G-03 en lugar de las filas | ídem | G-03 | conserva las filas, sin aviso | ídem | sin aviso; al volver, una petición si está vieja |
| «Entrar» / «Iniciar» | — | sin aviso; pestaña cerrada | clase: T-30, T-31, T-35, T-36, T-37; sala: G-06, G-07, G-08, G-09; un aviso, pestaña cerrada; `404`, `CLASE_ARCHIVADA` y `SIN_ACCESO_*` renuevan `CLAVE_PROXIMAS` | T-32 o T-29; pestaña cerrada | la guarda con ref y la caché de mutaciones por ruta: una petición | la pestaña recibe el enlace; si falla, se cierra y un aviso |

### §E7.5. Frases de recuperación y `VALIDACION`
Con `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx` (`caminos-01g1.test.tsx`, VIVO-1G12); en cada camino la acción vuelve a pedir lo prometido y el texto desaparece:
1. **G-03** («Revisa tu conexión e inténtalo de nuevo.»): (a) pulsar «Inicio» de la barra estando en el inicio (otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a una clase y volver antes de 30 s (`useMarcarViejaSiQuedoEnError`); (c) atrás y adelante del historial. El inicio no tiene id de ruta: no hay «otra clase y vuelta».
2. **T-30, T-32, T-29 y G-06** («Inténtalo en unos minutos.», «Inténtalo de nuevo…»): (a) repetir «Entrar» en la misma fila (otro `POST`); (b) ir a la clase › «Clases en vivo» y pulsar «Entrar» ahí (clases en vivo; las salas no tienen página hasta 01h); (c) ir a otra sección, volver al inicio y pulsar «Entrar». Suma el camino «Entrar desde Próximas» a la frase 4 de §E6.B.6.
3. **T-31 y G-07** («Avisa a tu maestro.», «Avisa a administración.»): sin camino que probar; el caso afirma el texto.
- **`VALIDACION`:** no hay formulario. La entrada puede recibir un `400 VALIDACION` de un id (`sesionEnVivoId`, `salaId`, `claseId`): da el texto fijo del tipo (T-35, G-08, T-37); `traduccion-01g1.test.ts` recorre `ENTRADAS_FUERA_DE_CONTRATO` con `mensajeDeEntradaDesdeProximas` para los dos tipos (un solo aviso legible; `null` solo ante los tres códigos que redirigen).

### §E7.6. Textos y `DESIGN.md`
**Ya aprobados (se reutilizan):** T-20 (fecha y hora, insignia), T-21 («Entrar», «Iniciar», con el nombre oculto), T-29 a T-32 y T-35 a T-37. **Para aprobar en bloque** (en `features/clases/data.ts`, `TEXTOS_PROXIMAS`, y G-06 a G-09 en `components/en-vivo/data.ts`; G-06 a G-09 son los del servidor de 01c, copiados como fijos y nuevos en la interfaz):

| Id | Dónde | Texto |
|---|---|---|
| G-01 | `h2` del bloque | Próximas clases en vivo |
| G-02 | Fila de una sala, en lugar del nombre de la clase | Sala de la administración |
| G-03 | El bloque, si no se pudo cargar (nota en línea) | No pudimos cargar tus próximas clases en vivo. Revisa tu conexión e inténtalo de nuevo. |
| G-04 | El bloque que se quedó sin filas mientras se veía | No tienes clases en vivo en los próximos 7 días. |
| G-05 | Mientras carga | (ningún texto: el bloque no se pinta) |
| G-06 | `CLASE_EN_VIVO_NO_INICIADA` de una sala | La administración todavía no inicia esta sala. Inténtalo en unos minutos. |
| G-07 | `SALA_LLENA` de una sala | La sala está llena. Avisa a administración. |
| G-08 | `SESION_NO_ENCONTRADA` de una sala (y `salaId`) | Esa sala ya no existe. |
| G-09 | `SIN_ACCESO_A_LA_SALA` | No tienes acceso a esta sala. |

**`docs/DESIGN.md`, literal (lo transcribe el orquestador con la autorización del humano):**
- **(1) §7.35, al final, una viñeta nueva:**
  > - **«Próximas clases en vivo» en los inicios (ENVIVO-01g1):** en el inicio del alumno y del maestro, entre el bloque destacado (§7.5) y «Mis clases», una `Card` con el `h2` «Próximas clases en vivo» y las clases en vivo y salas de la administración de hoy y los próximos 7 días (hasta 20), de la más cercana a la más lejana, con divisores de 1 px en `--border`. Cada fila lleva el título (`--text-body`, 700), debajo el nombre de la clase o «Sala de la administración» y la fecha larga con año y la hora en 24 h (`--text-small`, `--muted-foreground`), la insignia de evento de §7.8 si es hoy y, a la derecha (debajo, a 360 px), «Entrar» o, para el maestro en sus clases, «Iniciar» (`outline`, `sm`, el `BotonEntrar` de arriba). Ninguna es la acción principal del inicio. Sin elementos, el bloque no se pinta, y mientras carga, tampoco. Si no se pudo cargar, dice en el bloque «No pudimos cargar tus próximas clases en vivo. Revisa tu conexión e inténtalo de nuevo.» (nota en línea, sin aviso); si se queda sin filas mientras se ve, «No tienes clases en vivo en los próximos 7 días.». Si una fila sale con el foco en su botón, el foco va al bloque, nunca a `<body>`. Los motivos de una sala son los suyos («La administración todavía no inicia esta sala. Inténtalo en unos minutos.», «La sala está llena. Avisa a administración.»).
- **(2) §7.5, "Reglas", al final:** «- Debajo del bloque destacado de los inicios de alumno y maestro va «Próximas clases en vivo», cuando hay alguna (§7.35).»

### §E7.7. Pruebas, comprobación humana y lecciones de 01f
**Pruebas requeridas** (reloj fijo donde haya fechas; `window.open` falso; ninguna llama a la API):
- **VIVO-1G01** (`proximas-01g1.test.tsx`) El bloque en los dos inicios, entre el bloque destacado y «Mis clases», con su `h2`; las filas en el orden del servidor, con título, clase o G-02, fecha y hora, e insignia solo hoy (23:59 y 00:00 locales); ninguna `primary`; el título de la fila no es encabezado.
- **VIVO-1G02** (ídem) Estados: cargando y vacío no pintan nada; error sin datos ⇒ G-03 sin `role="alert"` ni aviso; con datos, una recarga que falla por red o `5xx` conserva las filas sin aviso y una que falla con `403` o `404` pinta G-03; la fila que sale deja G-04 si el bloque se veía.
- **VIVO-1G03** (ídem) Botón y ruta: alumno, clase ⇒ «Entrar» a `…/sesiones-en-vivo/{id}/entrada`; maestro, clase ⇒ «Iniciar» a la misma; alumno y maestro, sala ⇒ «Entrar» a `/api/envivo/salas/{id}/entrada`; la pestaña recibe el enlace, `opener` es `null`; el enlace nunca va al DOM.
- **VIVO-1G04** (ídem) Errores de la entrada por tipo: cada código da su texto de clase o de sala (aunque el servidor mande otro), un solo aviso, la pestaña cerrada; los tres que redirigen, sin aviso.
- **VIVO-1G05** (ídem) `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA` y `SIN_ACCESO_*` ⇒ «Próximas» se pide otra vez, la fila sale y el foco va a la `section`; con la última fila, G-04 con el foco en la `section`.
- **VIVO-1G06** (ídem) «Iniciar» con éxito ⇒ la lista de sesiones de esa clase queda vieja: al abrir «Clases en vivo» de la clase antes de 30 s, se pide otra vez.
- **VIVO-1G07** (ídem) Doble clic en «Entrar» ⇒ una petición; con el bloque montado de nuevo mientras vuela ⇒ una (la caché de mutaciones por ruta); la guarda se comprueba quitándola.
- **VIVO-1G08** (ídem) Vista desmontada (se navega a una clase con la entrada en vuelo): la pestaña recibe el enlace; si falla, se cierra y hay un aviso.
- **VIVO-1G09** (ídem) Unirse a una clase pide «Próximas» otra vez (una petición).
- **VIVO-1G10** (`caminos-01g1.test.tsx`) Programar, editar o cancelar en «Clases en vivo» y volver al inicio antes de 30 s ⇒ «Próximas» se pide otra vez.
- **VIVO-1G11** (`traduccion-01g1.test.ts`) La traducción por tipo con `ENTRADAS_FUERA_DE_CONTRATO`; los `VALIDACION` de los ids; `null` solo ante los que redirigen; `estadoDeProximas` por cada combinación; `rutaDeEntradaDeProxima` por tipo; las funciones movidas son la misma desde `@/components/en-vivo/lib` y desde `features/envivo/lib`, y los valores de `features/envivo/data.ts` no cambian (T-21, T-29 a T-32, T-35 a T-37, tomados de `components/en-vivo/data.ts`).
- **VIVO-1G12** (`caminos-01g1.test.tsx`) Las frases de §E7.5, un caso por camino.
- **VIVO-1G13** (`proximas-01g1.test.tsx`) Alumno restringido (`403 ACCESO_RESTRINGIDO` en «Próximas»): sin G-03 ni aviso; `apiClient` lo lleva a la pantalla de acceso restringido.
- **VIVO-1G14** (ídem) El administrador no monta el bloque (su inicio es `InicioAdminView`) y nada pide `/api/envivo/proximas` en `/admin`.
- **VIVO-1G15** (`traduccion-01g1.test.ts`) Estático: `features/clases` no importa de `@/features/envivo`; `esHoy`, `textoDeLaInsignia`, `textoDeFechaDeLaSesion`, `rutaDeEntradaDeSesion` y `rutaDeEntradaDeSala` se definen una sola vez, en `components/en-vivo/lib.ts`; los textos de la entrada se escriben una sola vez, en `components/en-vivo/data.ts`.

**Comprobación humana:** 01g1 deja listos el **punto 2** (el alumno entra desde «Próximas clases en vivo») y la otra mitad del **punto 4** (el bloque a 360 px). Sigue dentro de los 7 puntos de ENVIVO; la tanda va al cerrar 01h (DH-19 a).

**Lecciones de 01f, desde el primer paso:** las pruebas se escriben y se ven en rojo antes del código; cada guarda declarada se comprueba quitándola (mutación real, restaurada); los dobles clics se prueban con `fireEvent` reales, y un `submit` con `fireEvent.submit`; el aviso de una respuesta tardía se decide al llegar la respuesta, nunca con lo capturado al empezar (aquí, completo: §E7.4); la guarda de doble clic lee además la caché de mutaciones; nada se declara redundante sin la mutación que lo pruebe; la matriz va en el primer resumen.

**Pasos:** (1) el orquestador lleva G-01 a G-09 al humano y transcribe §E7.6; (2) programador: la subida a `components/en-vivo/` con sus reexportaciones y la lista cerrada de `estatico-01f`, y corre `npx vitest run src/features/envivo src/components/en-vivo`; (3) `features/clases` (data, types, lib, hooks, el bloque y los dos inicios) con sus tres pruebas y la rama de `consultas-ch3.test.tsx` (L-01); (4) `npm run lint` y `npx vitest run src/features/clases src/features/envivo src/components/en-vivo src/app`, con la pregunta de "Trabajo en paralelo" antes; (5) tester: ronda 0 (C-27 y C-28) y ataques; manager: suite completa y `build`; commit.

## §E6. Enmienda 6 (2026-11-24)

Por la PARADA de la comprobación 3 (el proveedor de prueba no entrega el MP4; `comprobaciones.md` y `aprobacion.md`, "Comprobaciones 2 y 3 del paso cero" y "Decisión del humano sobre la PARADA de la comprobación 3", 2026-11-24) y la decisión del humano, literal: "Preguntar al proveedor y avanzar lo demás (Recomendada)". Base: **`c4b0c03`** (01c2 cerrada). Copia previa: 1625 líneas, `3f61fe34…0ca5`. **§E6 manda sobre lo anterior en lo que toca** (el orden de las subentregas, el reparto de 01g y la nota de Recursos de 01f). **Parte A** (esta pasada): el orden nuevo, lo que espera al proveedor, las salidas de la PARADA, las preguntas al proveedor y la grabación de prueba. **Parte B** (la enmienda de arranque de 01f, con sus inventarios, textos y pruebas) **va en una segunda pasada** (§E6.B), antes de que 01f arranque. Búsquedas con la exclusión de §E1.4.

**Lo que el humano aprueba, en llano:** como el proveedor no entrega las grabaciones en video, seguimos con todo lo que no depende de ellas: primero la página de clases en vivo de cada clase, después «Próximas clases en vivo» en los inicios y luego las salas del administrador. Las grabaciones (y lo que se apoya en ellas: clases vinculadas, el bloque de Recursos y las pantallas del administrador para grabaciones) esperan la respuesta del proveedor. Tu decisión del 2026-11-11 de copiar las grabaciones sigue en pie. Además decides si, al terminar las salas, conviene publicar en `main` lo ya hecho sin esperar a las grabaciones (DH-19).

**Estado del plan:** **LISTO** para 01f (con la parte B, §E6.B, ya escrita; la verifica el manager antes de que arranque), 01g1 y 01h. **01d, 01e, 01g2 y 01i, EN ESPERA del proveedor** (§E6.3). Decisiones para el humano: DH-19 y, de la parte B, DH-20 y los textos de §E6.B.7 en bloque. Corregida con K-01 a K-09 de la verificación del manager (fila K de §E6.B; K-01 con un desacuerdo razonado que decide el manager) y con las decisiones del humano sobre grabaciones (§E6.8, 2026-11-24), que no cambian 01f, 01g1 ni 01h.

| Punto | Qué cambia | Dónde |
|---|---|---|
| A1 | Qué no depende de las grabaciones, verificado contra el código: 01f (rutas 1 a 5 de 01b), 01g1 «Próximas» (ruta 12 de 01c) y 01h (rutas 6 a 11 de 01c) | §E6.1 |
| A2 | 01g se parte en **01g1** (Próximas, ~14) y **01g2** (bloque «Grabaciones» de Recursos, ~15), por dependencia, no por tamaño; la nota «Las grabaciones de esta clase están en Recursos» sale de 01f y va a 01g2 | §E6.1 |
| A3 | El orden nuevo y lo que espera; la condición para reanudar | §E6.2, §E6.3 |
| A4 | Las salidas de la PARADA cuando el proveedor responda, sin decidir | §E6.4 |
| A5 | Las preguntas al proveedor, en un solo texto | §E6.5 |
| A6 | La grabación de prueba: cuándo se borra | §E6.6 |
| A7 | DH-19: PR intermedio o un solo PR | §E6.7 |
| A8 | **(Decisión del humano, 2026-11-24)** El orden se mantiene aunque llegue el MP4; la consulta `state=any` (sin `video`: sigue la PARADA); los hallazgos del panel y las decisiones a) a d) sobre grabaciones (b reemplaza a DH-11 a); el análisis del plan B (no hace falta cambiar la migración) | §E6.2, §E6.3, §E6.4, §E6.8 |
| B | La enmienda de arranque de 01f (segunda pasada, escrita) | §E6.B |

### §E6.1. Qué no depende de las grabaciones (verificado contra `3b70f0f` y `c4b0c03`)
- **01f, «Clases en vivo» de la clase:** consume las rutas 1 a 5 (`/api/clases/:claseId/sesiones-en-vivo…`, 01b: están en `handlers/envivo/sesiones.ts` y en la lista de `sesiones-y-cadena.ataque`) y los esquemas de `shared/src/envivo.ts` de 01b. **No depende de grabaciones**, salvo una frase: la nota final «Las grabaciones de esta clase están en Recursos.» de §D-5, que **sale de 01f** y entra con 01g2 (sin el bloque, la frase diría algo falso).
- **01g se parte por dependencia** (no por tamaño; `AGENTS.md`, "Tamaño de subentregas", no lo prohíbe y cada parte queda bajo 30):
  - **(Enmienda 7: manda §E7, con 19 archivos.)** **01g1 · «Próximas clases en vivo» en los inicios** (ruta 12 `GET /api/envivo/proximas`, de 01c; la entrada a clases y salas con «Entrar» de `components/en-vivo/`, de 01f). Conteo estimado **~14**: `features/clases/components/proximas-clases-en-vivo.tsx`, `features/clases/{hooks,data,types}.ts`, `inicio-estudiante-view.tsx`, `inicio-maestro-view.tsx`, `services/envivoService.ts` (su clave), `docs/DESIGN.md`, dos pruebas nuevas (`proximas-01g1.test.tsx`, `caminos-01g1.test.tsx`), el C-n de V-06 si suma `enEspera=`, y la lista cerrada de las pruebas de los inicios que enumeran sus bloques (`inicio-estudiante-view.test.tsx`, `inicio-maestro-view.test.tsx`, a fijar por grep en su enmienda de arranque).
  - **01g2 · bloque «Grabaciones» de Recursos** (rutas 13 y 14, de 01d). Conteo estimado **~15**: `bloque-de-grabaciones.tsx`, `reproductor-de-grabacion.tsx`, `features/clases/{hooks,data,types,lib}.ts`, `recursos-view.tsx`, la nota de la página de 01f (`features/envivo/en-vivo-view.tsx` y su texto), `services/envivoService.ts`, `docs/DESIGN.md`, pruebas nuevas y sus C-n.
  - **Por qué «Próximas» no viaja con 01f ni con 01h:** 01f (~28) más «Próximas» (~14) pasa de 40; lo mismo 01h (~28). Va sola, entre las dos.
- **(Enmienda 8: manda §E8; sin control segmentado en 01h.)** **01h, «En vivo» del admin: salas:** consume las rutas 6 a 11 (01c) y el «Entrar» de 01f. No depende de grabaciones. **Su control segmentado de §D-5** («Salas», «Grabaciones», «Clases vinculadas») **se pinta en 01h solo con «Salas»** mientras 01i espera; su enmienda de arranque decide si el destino se llama «En vivo» con una sola página o si el control llega completo con 01i.
- **Dependen de las grabaciones** (o de lo que solo tiene sentido con ellas): **01d** (copia, sondeo, listas, reproducción y gestión del admin), **01e** (vínculos, que reparten grabaciones; el borrado con grabaciones y su conteo; y los recursos compartidos de PB-2 a, que no dependen del MP4 pero viajan con los vínculos que los disparan), **01g2** e **01i**.

### §E6.2. El orden nuevo
**(Decisión del humano, 2026-11-30: después de 01h, 01d → 01g2 → 01e → 01i, luego la Enmienda 10 y el adaptador del MP4; manda §E-01d.)**
**01f → 01g1 → 01h**, cada una con su enmienda de arranque (la de 01f es §E6.B), su commit y sus rondas. Después, **en espera** (§E6.3): **01d → 01e → 01g2 → 01i**. El cierre de ENVIVO (documentos, comprobación humana y PR) sigue DH-19.
- **(Decisión del humano, 2026-11-24), literal:** «Mantén el orden de la Enmienda 6, con las pantallas primero, aparezca o no el video: no dependen del MP4 y evita otra enmienda.» Así, **el orden 01f → 01g1 → 01h no cambia aunque el proveedor habilite el MP4 antes**: las grabaciones (01d → 01e → 01g2 → 01i) van después de 01h en cualquier caso.

### §E6.3. Lo que espera y cuándo se reanuda
**(Decisión del humano, 2026-11-25: el proveedor respondió; 01d, 01e, 01g2 e 01i dejan de esperar y van después de 01h, con el reproductor provisional por omisión. Manda §E8.9.)**
- **En espera:** 01d, 01e, 01g2 e 01i.
- **Se reanuda** cuando el proveedor responda (§E6.4) y el humano decida con esa respuesta. Si el proveedor habilita el MP4, antes de 01d se **repite la comprobación 3** (y, si el MP4 vive en otro host, la enmienda de arranque de 01d agrega la lista de hosts admitidos de §D-1). La enmienda de arranque de 01d trae además sus notas pendientes (§E3.4, §E4.7, §E5.4: D-1, D-2, O-06, O-14, O-19, O-17, T-11 y el C-n de M-02).
- **La consulta con `state=any` (2026-11-24; `comprobaciones.md`, "Comprobación 3", y `aprobacion.md`):** una sola llamada a `getRecordings` sobre la grabación de prueba, pedida por el humano. Lista **un solo formato, `presentation`** (el reproductor web, en `player.bmeet.net`, sin firma); **no hay `video` ni `podcast`**, aunque el panel del proveedor los muestra como listos (§E6.8). No es tiempo de procesamiento (publicada, unos 58 s de proceso) ni el filtro de estado: **el MP4 se publica por otra vía que `getRecordings` no expone.** **Sigue la PARADA de §D-1**; el humano redacta la pregunta al proveedor (sustituye o completa la 1 de §E6.5).
- **Mientras tanto, el código de 01b y 01c sigue grabando** (`record=true`, grabación automática): las grabaciones de desarrollo quedan en el proveedor. Nadie las sondea hasta 01d; el sondeo de 01d mira 30 días hacia atrás (S-08).

### §E6.4. Las salidas de la PARADA cuando responda el proveedor (sin decidir por el humano)
**(Decisión del humano, 2026-11-25: resuelta por las seis decisiones de §E8.9: ni MP4 por la API estándar ni otro proveedor por ahora; el MP4, detrás de un puerto propio sin implementación.)**
**(Decisión del humano, 2026-11-24: con la consulta `state=any` y los hallazgos del panel, las salidas se leen con §E6.8.)** El MP4 **existe** en el plan gratuito (lo genera el panel), pero la API no lo lista: la salida 1 pasa a ser «el proveedor documenta la vía de la API para pedir la URL firmada del MP4» (y su host de descargas entra como host admitido por configuración, §E6.8 (d)); la salida 3 ya tiene el plan B del humano para cada grabación sin MP4 (§E6.8 (c)), que no reemplaza la decisión entre PB-1 (c) y otro proveedor si el MP4 nunca llega por la API.
1. **El proveedor habilita el MP4 por la API** (en este plan, en otro, o con una opción de la cuenta): se repite la comprobación 3 con una grabación nueva; si pasa, **sigue PB-1 (a)** tal como el humano la decidió. Si el MP4 vive en otro host del proveedor, la enmienda de arranque de 01d agrega la lista de hosts admitidos (§D-1, fila 3), con los límites de §E1.8. Si el MP4 solo existe en un plan de pago, el gasto es del cliente: entra en la decisión del plan de pago (DEPLOY, pregunta 7 del PRD).
2. **El proveedor ofrece entregar las grabaciones directo a un almacén S3 nuestro:** es PB-1 (b); vuelve al humano como decisión, con sus consecuencias (una credencial nuestra en el proveedor; no es portable).
3. **El proveedor no habilita el MP4 de ninguna forma:** **decisión del humano** entre **PB-1 (c)** (el reproductor web del proveedor: contradice su decisión del 2026-11-11 de copiar, las grabaciones quedan en el proveedor y mueren con la cuenta) y **otro proveedor** (repetir el paso cero completo con la cuenta nueva; el código no cambia, salvo lo que revele su paso cero, como pasó con el espacio y `<root>`). En los dos casos, el arquitecto escribe la enmienda que corresponda; 01d se replanea.

### §E6.5. Preguntas para el proveedor, en un solo texto listo para enviar
> Hola. Estamos integrando nuestra plataforma con su servicio de BigBlueButton por API, con la cuenta de prueba gratuita. Tenemos estas preguntas:
> 1. **Grabaciones en video (MP4):** hoy `getRecordings` solo lista el formato `presentation`. ¿Algún plan, o una opción de la cuenta, habilita el formato `video` (MP4) en las grabaciones? Si es así, ¿cómo se obtiene el archivo por la API (la URL que da `getRecordings` o otra vía documentada), en qué dominio queda y si responde con redirecciones? ¿Se puede generar el MP4 de una grabación que ya existe?
> 2. **Entrega a nuestro almacenamiento:** ¿pueden dejar las grabaciones directamente en un almacén compatible con S3 que nosotros indiquemos?
> 3. **Firma de las llamadas:** notamos que su servicio rechaza la suma de verificación cuando un espacio viaja como `%20` y la acepta como `+`. ¿Es el comportamiento esperado, y hay otros caracteres con alguna regla especial?
> 4. **Formato de respuesta:** `getRecordings` responde con la etiqueta raíz `<root>` en lugar de `<response>`. ¿Será siempre así, y la lista de grabaciones siempre va en `recordings/recording`?
> 5. **Límites del plan gratuito:** ¿cuántas salas y personas a la vez, cuánto espacio para grabaciones y cuánto tiempo se conservan? ¿Algún parámetro de `create` (grabación automática, `maxParticipants`) tiene límites?
> 6. **Para contratar a nombre del colegio:** ¿dónde están sus servidores y qué versión de BigBlueButton ofrecen? ¿Cuál es el máximo de personas por sala, y "usuarios simultáneos" es el total entre todas las salas? ¿Cuáles son sus términos de servicio, su política de privacidad y su política de retención de grabaciones? ¿El aviso automático de grabación lista (`meta_bbb-recording-ready-url`) está disponible?
>
> Gracias.

(Las preguntas 1 y 2 son las de la bitácora y PB-1 (b); la 3 y la 4, las de §E5.5; la 5, los límites del plan gratuito; la 6, la pregunta 22 del PRD. El humano la envía; ningún agente contacta al proveedor.)

### §E6.6. La grabación de prueba
La grabación de la comprobación 2 (`recordID` en `comprobaciones.md`; una presentación de 3 min 52 s, pequeña frente a los 100 MB del plan gratuito) **se conserva hasta que el proveedor responda**: si habilita el MP4 y puede generarlo para una grabación existente, sirve para repetir la comprobación 3 sin crear otra sala. **Se borra** con `npm run envivo:comprobar -- borrar <recordID>` (lo corre el programador; ya se conoce la forma de la lista dentro de `<root>`, que era lo que se esperaba) **en cuanto pase la comprobación 3 repetida, o en cuanto el proveedor responda que no hay MP4** (cualquiera de las dos salidas de §E6.4, 1 o 3). Si el espacio del plan gratuito se acerca al límite antes, se borra ya.

### §E6.7. Para el humano: DH-19 · ¿publicar en `main` lo ya hecho mientras se esperan las grabaciones?
- **Qué se decide.** El plan aprobado dice «un solo PR a `main` al cerrar 01i» (DH-16). Con las grabaciones en espera, 01i podría tardar. Lo ya terminado (01a a 01c2) más las pantallas que siguen (01f, 01g1, 01h) son una parte completa y usable: programar y dar clases en vivo, «Próximas» en los inicios y las salas del administrador.
- **(a) Recomendada: un PR intermedio al cerrar 01h, si para entonces el proveedor no ha respondido.** Entra a `main` todo lo de clases en vivo **sin grabaciones**; las grabaciones (01d, 01e, 01g2, 01i) van en un PR posterior. **Qué ve la persona:** puede programar, entrar y dar clases en vivo, y el admin, sus salas; las grabaciones siguen guardándose en el proveedor, pero todavía no se ven en la plataforma (la página no las menciona). **Qué cuesta:** la revisión en el navegador se hace en dos tandas (K-05): al cerrar 01h, **dos comprobaciones de hasta 7 puntos y 10 minutos cada una** (`AGENTS.md`, "Trabajo visual"), no una de 13: la de FORO-01 (sus 7 puntos) y la de ENVIVO sin grabaciones (los puntos 1 a 6 de §E1.9); y al cerrar 01i, lo que falta de ENVIVO (el punto 7, vincular clases, y la segunda parte, ver una grabación). Los documentos de cierre se escriben también en dos partes. Permite que el retiro de compatibilidad y la preparación de DEPLOY avancen, aunque DEPLOY con clases en vivo sigue esperando las grabaciones (la hoja de ruta las pide) o una decisión tuya de salir sin ellas.
- **(b) Un solo PR al cerrar 01i** (DH-16 tal cual). `main` nunca tiene clases en vivo a medias, pero nada de ENVIVO llega a `main` hasta que el proveedor responda y se terminen las grabaciones.
- **(c) Decidirlo al cerrar 01h**, con lo que haya respondido el proveedor.

### §E6.8. Decisiones del humano sobre grabaciones (2026-11-24)
**(Decisión del humano, 2026-11-25: el plan B (c) pasa a ser el comportamiento por defecto; los puntos 3 y 4 son del adaptador futuro del MP4; manda §E8.9.)**
**(Decisión del humano, 2026-11-24.)** Literal en `aprobacion.md`, "Hallazgos del humano en el panel del proveedor y decisiones sobre grabaciones", y en `docs/ESTADO.md` §4. El humano pidió: «regístralas en el plan de ENVIVO». **No rediseñan nada todavía:** 01d, 01e, 01g2 e 01i siguen en espera (§E6.3), y lo que aquí se anota lo resuelve la enmienda de arranque de cada una.

**Hallazgos del humano en el panel del proveedor** (revisado con la grabación de prueba):
- El plan gratuito **ya genera tres formatos**: Presentación, Video (MP4, 1280x720, con la pantalla compartida) y Podcast (audio); el panel los notificó como listos. La API (`getRecordings`, también con `state=any`, §E6.3) solo lista `presentation`.
- El MP4 vive en un dominio de descargas del proveedor (`download.bmeet.net`), distinto del de la API y del reproductor (`player.bmeet.net`). Su URL tiene una forma fija (la cuenta, el mes, el `recordID` y `video-0.mp4`) y lleva `expires` y `signature`, que genera el panel. Sin firma responde 403; con firma, 200 `video/mp4`, sin redirecciones y con `Accept-Ranges`. **La firma dura minutos.** Los ajustes de API del panel no tienen ninguna opción de formatos. (El plan no copia ninguna URL con la cuenta ni ninguna firma.)
- **Medida:** 4.27 MB en 209 s (unos 70 MB por hora con una pantalla compartida casi quieta; con cámaras, más).

**Las cuatro decisiones, literales:**
- **a)** «Nuestro almacenamiento es el archivo de largo plazo: el MP4 se copia ahí y se conserva al menos 2 años; nada se borra automáticamente y solo el administrador borra (como ya estaba decidido). Las clases vinculadas leen de esa copia.»
- **b)** «La copia del proveedor es un respaldo temporal: una vez copiado y verificado el MP4 (tamaño y tipo), se conserva 30 días en el proveedor y después el worker la borra con deleteRecordings. Esto sí es automático y solo toca la copia del proveedor, nunca la nuestra. Si la copia nuestra falla, no se borra nada en el proveedor.» **b) reemplaza a DH-11 (a)** (confirmado por el humano: «La decisión b) reemplaza a DH-11, como dices.»).
- **c)** «Plan B: si una grabación no tiene MP4 disponible, la clase muestra el enlace del reproductor (formato presentation) mientras tanto, marcado como provisional. Si esto exige cambiar la migración de 01b (hoy grabaciones.clave_objeto es NOT NULL), es PARADA con el SQL propuesto.»
- **d)** «La descarga corre en el worker, por flujo, sin cargar el video en memoria, y usa la URL firmada inmediatamente después de pedirla a la API; si la firma vence, se vuelve a pedir.»
- (a) confirma DH-10 y PB-1 (a); (c) y (d) son nuevas.

**Para DEPLOY (instrucción 3 del humano, literal):** «el volumen de video se dimensiona para acumular 2 años, no para rotar. Estimación inicial de 45 a 300 GB al mes según el contenido; se ajusta con el tamaño medido de las primeras clases reales. Cotizar almacenamiento de objetos para eso.» Va a la fila de DEPLOY de `docs/ESTADO.md` §3 (ya la registró el orquestador) y a "Documentos a actualizar" al cierre.

**Lo que cambia para 01d, 01e, 01g2 e 01i (en espera); lo resuelve su enmienda de arranque:**
1. **El borrado en el proveedor a 30 días (b):** `BORRAR_GRABACION_DEL_PROVEEDOR` deja de encolarse «al terminar» `GRABACION_LISTA` (la tabla de trabajos de §D-4 y DH-11) y pasa a un trabajo diferido a **30 días**, encolado en la misma transacción que marca la grabación `lista` (regla 5), solo después de la verificación del punto 2. Si la copia falla (`fallida`), no se encola. Como `grabaciones` no guarda el id de ese trabajo, el trabajo debe ser idempotente: si el administrador borró antes la grabación (lo que ya borra en el proveedor), el trabajo diferido encuentra la lápida o el `notFound` del proveedor y termina sin error. La enmienda decide si eso basta o si hace falta cancelarlo (regla 8), lo que pediría una columna (PARADA).
2. **La verificación de tamaño y tipo (b):** antes de marcar `lista`, el tamaño subido coincide con el `Content-Length` del proveedor (y con el del objeto en nuestro almacén) y el `Content-Type` es `video/mp4`. Si no, la copia es `fallida` y nada se borra en el proveedor.
3. **El host de descargas (d):** el host del MP4 no es el de `BBB_URL`; entra como **host admitido por configuración** (una variable nueva en `config/env.ts` y en `.env.example`, por ejemplo `BBB_HOSTS_DE_DESCARGA`; carril sensible por `.env.example`), con los límites de §E1.8 (solo `https` en production, sin seguir redirecciones a otro host). Hoy el MP4 responde sin redirecciones.
4. **La URL firmada que caduca (d):** la vía de la API para pedirla **no existe todavía** (§E6.3: PARADA hasta que el proveedor la documente). Cuando exista, el worker la pide justo antes de descargar, no la guarda ni registra su consulta, y si recibe un 403 por vencimiento la vuelve a pedir (con un tope de intentos; con `Accept-Ranges`, la enmienda decide si reanuda con `Range` o empieza de cero). La copia sigue en flujo, por partes de 16 MiB (§E1.8, N-05).
5. **La conservación de 2 años (a) y el borrado definitivo de una clase (DH-10) y la lápida (§E2.3):** «nada se borra automáticamente» se cumple (solo el administrador borra, también al borrar una clase definitivamente, que es su acción). Lo que la enmienda de 01d y 01e debe resolver: si el borrado definitivo de una clase borra una grabación que todavía muestra una **vinculada** (hoy DH-10 a la borra con sus referencias) o solo quita la referencia de esa clase; la lápida sigue igual (conserva `record_id`, `titulo` y `grabada_en` para que el sondeo no la vuelva a traer).
6. **El espacio del proveedor:** con 30 días de respaldo y unos 70 MB por hora, el espacio del plan gratuito se llena pronto (R-24, abajo); en `dev`, las grabaciones de prueba se borran a mano con `envivo:comprobar -- borrar` como hasta ahora.
7. **El plan B (c), con el análisis de abajo:** la lista de una clase (ruta 13), su URL (ruta 14), el bloque de Recursos (01g2) y la tabla del administrador (01i) muestran también la grabación sin MP4, con su enlace al reproductor y la marca «Provisional».

**Análisis de (c): ¿hace falta cambiar la migración de 01b? No.** (verificado contra `backend/prisma/migrations/20261118190710_envivo_01_clases_en_vivo/migration.sql` y `schema.prisma:658-671`):
- `clave_objeto` es `NOT NULL` y única, pero **no depende de que el objeto exista**: es `grabaciones/{id}.mp4`, fija desde que la grabación se registra (§D-4, `schema.prisma:658`). Una grabación provisional se registra igual, con su clave ya asignada y sin objeto en el almacén; no hace falta una clave en blanco (que no cabría, por `NOT NULL` y por la unicidad).
- **El estado provisional ya existe:** es `pendiente` (registrada, sin copia). El `CHECK grabaciones_lista_con_tamano` solo obliga a tener tamaño a una `lista`, y el índice parcial de uso (`grabaciones_listas_uso_idx`) solo cuenta las `lista`: una provisional no ocupa espacio en nuestra cuenta, que es lo correcto.
- **El enlace del reproductor no se guarda:** el formato `presentation` responde sin firma; la ruta 14, ante una grabación `pendiente`, lo pide al proveedor por su `record_id` (`getRecordings`) y lo devuelve marcado como provisional, en lugar de firmar una URL del almacén. Así no hace falta una columna para la URL.
- **Lo que sí cambia es código** (en 01d, 01g2 e 01i, con su enmienda): las referencias de `grabaciones_de_clase` se crean al registrar la grabación (hoy, al marcarla `lista`); las rutas 13 a 16 y la copia de referencias de una vinculada (E-03 de §E2.3) admiten `pendiente` además de `lista`, con la marca provisional en la respuesta (un campo nuevo en `shared/`, sin columna); cuando llega el MP4 y la copia pasa la verificación, la grabación pasa a `lista` y deja de ser provisional; una provisional nunca encola el borrado a 30 días (b), porque la copia del proveedor es la única.
- **Solo si la enmienda de arranque de 01d decide distinguir «sin video del proveedor» de «copiando»** (por ejemplo, para el texto del administrador; con `pendiente` las dos se ven como «Provisional»), haría falta un valor nuevo del enum. Es **PARADA para el humano en el arranque de 01d; no se aplica nada ahora.** SQL propuesto, compatible hacia atrás (solo agrega un valor):
  ```sql
  -- Propuesta para el arranque de 01d (PARADA; no se aplica en ENVIVO-01f):
  -- una grabación registrada para la que el proveedor no ofrece MP4.
  ALTER TYPE "estado_grabacion" ADD VALUE IF NOT EXISTS 'sin_video' BEFORE 'lista';
  ```
  (En PostgreSQL 12 o más, `ADD VALUE` corre dentro de la transacción de la migración, pero el valor nuevo no se puede usar en esa misma transacción; la migración solo lo agrega.) **Recomendación: no hace falta**; con `pendiente` alcanza.

**Riesgo nuevo:**
- **R-24. El respaldo de 30 días llena el espacio del proveedor.** Con unos 70 MB por hora de clase (más con cámaras), el plan gratuito se llena con pocas horas; en producción, el plan de pago lo dimensiona el cliente (DEPLOY, pregunta 7 del PRD). Si se llena, el proveedor puede dejar de grabar: la enmienda de 01d decide si el worker avisa al administrador (por `notifier`) o si basta con el registro.

### §E6.B. Enmienda de arranque de 01f («Clases en vivo» de la clase, frontend)
Segunda pasada de la Enmienda 6 (2026-11-24). Base: el árbol de **`c4b0c03`**. **§E6.B manda sobre §D-5 (primera viñeta y «Entrar»), sobre la sección "ENVIVO-01f" de "Subentregas" y sobre las filas de 01f de "Pruebas requeridas" y de la "Matriz"** en lo que toca a 01f. Búsquedas con la exclusión de §E1.4 (`--glob '!**/.env' --glob '!**/.env.*'`); ninguna lee un `.env`. 01f no toca `backend/`, `shared/` ni `infra/`: consume las rutas 1 a 5 de 01b tal como están en `backend/src/handlers/envivo/sesiones.ts` y los esquemas de `shared/src/envivo.ts`. Sin la nota de Recursos (§E6.1; va con 01g2).

| Punto | Qué fija | Dónde |
|---|---|---|
| B1 | Decisiones y suposiciones de 01f; **DH-20** (qué ofrece «Anteriores») | §E6.B.1 |
| B2 | El diseño de la página, archivo por archivo, y el flujo de cada acción | §E6.B.2 |
| B3 | "Se toca" (31: 25 del programador, 5 C-n del tester y `docs/DESIGN.md`), "No se toca", lista cerrada (vacía), C-22 a C-26 (C-26 por P-01 de la ronda 0, 2026-11-24) y las restricciones vigiladas | §E6.B.3 |
| B4 | Los seis inventarios de `AGENTS.md` | §E6.B.4 |
| B5 | Errores, avisos y foco; las notas acumuladas (O-23, O-24, decisión 5 de 01b, §E3.1, códigos de la entrada, DH-01) | §E6.B.5 |
| B6 | `VALIDACION` fuera de contrato, frases de recuperación con sus caminos y la matriz de 01f | §E6.B.6 |
| B7 | Los textos nuevos, para aprobar en bloque | §E6.B.7 |
| B8 | `DESIGN.md` §7.35 (primera parte) y las remisiones de §7.16, literal | §E6.B.8 |
| B9 | Pruebas `VIVO-1F01` a `VIVO-1F28` | §E6.B.9 |
| K | Correcciones de la verificación del manager (K-01 a K-09, 2026-11-24): K-01 en §E6.B.2 (con desacuerdo razonado), §E6.B.4, §E6.B.5, la matriz y VIVO-1F28; K-02 en T-16, §E6.B.6 (frase 0), §E6.B.8 y VIVO-1F24; K-03 y K-04 en "Restricciones" e inventario (1); K-05 en §E6.7; K-06 en §E6.B.2; K-07 en §E6.B.2 y "Se toca"; K-08 en "No se toca"; K-09 en el inventario (1) | §E6.B y §E6.7 |
| B10 | La comprobación humana que habilita 01f; lo que queda para 01g1, 01g2 y 01h; riesgos R-22 y R-23; pasos | §E6.B.10 a §E6.B.12 |

#### §E6.B.1. Decisiones y suposiciones de 01f
- **DH-20 (nueva, no bloquea; el plan está escrito con (a)). Qué ofrece una clase en vivo de «Anteriores».** «Anteriores» son las que ya terminaron (su hora de fin programada pasó; §E2.2). El servidor no impide entrar a una de ellas, y si el aula ya se cerró el alumno leería «Tu maestro todavía no inicia esta clase en vivo…», que es falso para una clase que ya pasó (el código es el mismo, §E3.1).
  - **(a) Recomendada:** en «Anteriores» no hay «Entrar» ni «Iniciar». Una clase en curso sigue en «Próximas» hasta su hora de fin, con su botón. Si el maestro se pasa de la hora, el aula sigue abierta para quien está dentro; para seguir después de la hora, el maestro usa «Iniciar ahora».
  - (b) «Entrar» e «Iniciar» también en «Anteriores». Contra: el mensaje engañoso de arriba, y veinte botones por página de historia.
  - (c) Solo en las anteriores que terminaron hace menos de 60 minutos. Contra: una regla de reloj en el navegador, con sus pruebas de frontera.
  - Si el humano elige (b) o (c), cambian `fila-de-sesion.tsx`, VIVO-1F05 y un texto; nada más.
- **O-23 (del manager), adoptada:** «Editar» solo en «Próximas»; en «Anteriores», una clase en vivo que nunca se abrió (`puedeGestionar` verdadero) muestra solo «Cancelar clase», para quitarla de la historia. El servidor no lo exige (editar una anterior a una fecha futura sería reprogramarla); es una decisión de la interfaz, sin seguridad en juego.
- **O-24 (del manager), adoptada:** «Programar», «Iniciar ahora», «Guardar cambios», «Sí, cancelar clase», «Entrar» e «Iniciar» llevan la guarda síncrona con ref en un manejador con nombre (`CLAUDE.md` › Componentes) y `enEspera`. «Programar», «Iniciar ahora», «Entrar» e «Iniciar» envían con un solo clic, así que su guarda lee además la caché de mutaciones por su `mutationKey` (el patrón `useGestionEnVuelo` de `features/clases/hooks.ts:574`: `enVuelo` para pintar, `sigueEnVuelo()` en el manejador).
- **Decisión 5 de 01b (la clase archivada), por el contexto de solo lectura:** en una clase archivada, la página no pinta la tarjeta de programar, la nota del aula vacía, «Iniciar», «Editar» ni «Cancelar clase» (`useSoloLecturaDeLaClase`); las dos listas se leen. El enlace «Clases en vivo» del encabezado **sí** sigue en una archivada (es lectura; el servidor responde `GET` como `lectura`, §"Subentregas" de 01b, la matriz de ADM-1A09). El alumno nunca la ve: `ClaseLayout` lo lleva a su clase anterior antes de que la página pida nada.
- **Suposición S-1F1 (corrige el detalle de §D-5): un solo campo «Fecha y hora»** (`Input type="datetime-local"`), no dos. El servidor valida `inicio` con un solo mensaje («Elige la fecha y la hora»), y la única fecha con hora que ya pide la interfaz (la fecha límite de una tarea) usa ese mismo control. La conversión a UTC ISO 8601 (regla 7) es la de tareas: `fechaLocalAIso` e `isoAFechaLocal` **suben** de `features/tareas/lib.ts` a `lib/fecha-local.ts` (regla 5 de `CLAUDE.md`: código de dos módulos), y `features/tareas/lib.ts` las reexporta con el mismo nombre (sus pruebas no cambian).
- **Suposición S-1F2: «Duración» es un `NativeSelect`** con diez opciones (15, 30 y 45 minutos; 1 hora, 1 hora 30 minutos, 2 horas, 2 horas 30 minutos, 3, 4 y 5 horas), 1 hora por omisión. Al editar una clase en vivo cuya duración no está en la lista (otra forma de crearla), la opción de su duración se agrega a la lista (`opcionesDeDuracion(actual)` de `lib.ts`), para no cambiarla sin querer.
- **Suposición S-1F3: «Iniciar ahora» usa el mismo formulario:** toma el título y la duración y no lee «Fecha y hora» (va `inicio: null`). Valida el título y la duración en local, y solo si pasan abre la pestaña (DH-01), programa la clase en vivo y pide la entrada como moderador. Si el título falta, no se abre ninguna pestaña.
- **Suposición S-1F4: la insignia de evento de §7.8** («En vivo hoy · 18:00», fondo `--brand`) se pinta con una sexta variante de `Badge`, `evento` (`bg-brand text-brand-foreground`, 7.9:1), solo en las filas de «Próximas» cuyo inicio cae hoy en la hora local. No es un patrón nuevo (§7.8 ya lo describe); es su primer uso.
- **Suposición S-1F5: avisos de éxito** con `toast.success` («Clase en vivo programada.», «Cambios guardados.», «Clase en vivo cancelada.»), porque la fila nueva o la que sale puede quedar fuera de la vista y el lector de pantalla no la anuncia. «Iniciar ahora» no avisa éxito: la pestaña del aula es la confirmación.
- **Suposición S-1F6: la nota del aula vacía** (§E3.1, primer estado límite) va para el maestro y el administrador, bajo el `h2`, en una clase activa. La comprobación 2 no midió cuánto tarda el proveedor en cerrar un aula vacía (`comprobaciones.md` no lo registra), así que el texto no da una cifra: «Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».».
- **Suposición S-1F7 (corrige §D-5): «Entrar» e «Iniciar» son siempre `outline`** (`size="sm"`). §D-5 hacía `primary` el «Iniciar» sin formulario y, por analogía, el «Entrar» del alumno; con una fila por clase en vivo serían varias acciones principales en la misma vista (`CLAUDE.md` › Componentes: una sola). La única `primary` de la página es «Programar»; la del alumno no tiene.
- **Suposición S-1F8: el enlace del encabezado no cuenta la página como sección** y se pinta igual en las tres perspectivas; no lleva `aria-current` (como «Editar clase»).

#### §E6.B.2. Diseño de la página
**Archivos y responsabilidad** (estructura de módulos de `CLAUDE.md`; ningún módulo importa de otro):
- `services/envivoService.ts` (nuevo, compartido con 01g1 y 01h): `CLAVE_PREFIJO_EN_VIVO = ["envivo"]`; `clavePrefijoDeSesiones(claseId) = ["envivo", "sesiones", claseId]`; `claveSesiones(claseId, momento) = ["envivo", "sesiones", claseId, momento]`; `CLAVE_PROXIMAS = ["envivo", "proximas"]` (la consulta llega con 01g1; 01f ya la marca vieja); y las claves de mutación `claveProgramarSesion(claseId) = ["envivo", "programar", claseId]`, `claveEditarSesion(sesionEnVivoId) = ["envivo", "editar", sesionEnVivoId]`, `claveCancelarSesion(sesionEnVivoId) = ["envivo", "cancelar", sesionEnVivoId]` y `CLAVE_ENTRADA_AL_AULA = ["envivo", "entrada"]` (la ruta viaja como variable de la mutación; "Flujo", punto 3). Sin consultas: solo claves (como `calificacionesService.ts`).
- `components/en-vivo/` (nuevo, compartido: 01f, 01g1 y 01h):
  - `boton-entrar.tsx`: `BotonEntrar` con props `ruta` (la de la entrada en la API), `texto`, `nombreAccesible`, `variant`, `mensajeDeError: (error: unknown) => string | null` (`null`: no avisar; lo da el módulo, como `AdjuntosDePublicacion` recibe sus mensajes), `alEntrar?: () => void` y `alFallar?: (error: unknown) => void`. Su manejador con nombre `handleEntrar` hace, en orden: guarda (`if (entrandoRef.current || sigueEnVuelo()) return`); toma la ref; **abre la pestaña en el mismo clic** (`abrirPestanaDelAula()` de `lib.ts`, síncrono, antes de cualquier `await`); `await entrar.mutateAsync(ruta)`; con éxito, `llevarAlAula(pestana, url)` y `alEntrar?.()`; con error, `cerrarPestana(pestana)`, `alFallar?.(error)` y, si `mensajeDeError(error)` no es `null`, **un** `toast.error`; en `finally`, suelta la ref y llama `entrar.reset()` (§E6.B.5, DH-01). `enEspera={enVuelo}`. Nunca pinta ni registra la URL.
  - `hooks.ts`: `useEntrarAlAula()` (`useMutation` con `mutationKey: CLAVE_ENTRADA_AL_AULA` y `mutationFn: (ruta: string) => api(ruta, { method: "POST", schema: entradaAlAulaSchema })`, sin cuerpo, por `services/apiClient`; **sin** `onError` ni avisos: los da quien la llama) y `useEntradaEnVuelo(ruta)` (`{ enVuelo, sigueEnVuelo }`, filtrando por la clave **y** por `ruta` como variable: `useIsMutating` y `queryClient.isMutating` con `{ mutationKey: CLAVE_ENTRADA_AL_AULA, predicate: (m) => m.state.variables === ruta }`).
  - `lib.ts`: `abrirPestanaDelAula()` (`window.open("", "_blank")`, el único `_blank` de 01f, revisado por C-26; si no es `null`, `pestana.opener = null`; devuelve la pestaña o `null`), `llevarAlAula(pestana, url)` (con pestaña, `pestana.location.replace(url)`; sin ella, es decir, con la ventana bloqueada, `window.location.assign(url)` en la misma pestaña, DH-01) y `cerrarPestana(pestana)` (`pestana?.close()`).
  - Sin `data.ts` ni `types.ts`: el botón recibe todos sus textos por props (cada módulo los tiene en su `data.ts`) y no declara tipos fuera de sus Props.
- `features/envivo/` (nuevo):
  - `types.ts`: reexporta `SesionEnVivo`, `MomentoDeSesiones`, `ProgramarSesion`, `EditarSesion`, `ListaDeSesionesRespuesta` de `@campus/shared`; `ValoresDelFormularioDeSesion` (`titulo`, `fechaHora` en la forma de `datetime-local`, `duracionMinutos` como texto del select); `ModoDelFormulario = "programar" | "editar"`; `AccionEnVivo = "guardar" | "cancelar" | "entrar"` (§E6.B.5).
  - `data.ts`: `TEXTOS_EN_VIVO` (§E6.B.7), `OPCIONES_DE_DURACION`, `TRADUCCION_DE_ERRORES_EN_VIVO` y `GENERICOS_POR_ACCION` (§E6.B.5), `ID_DEL_AVISO_DE_RECARGA = "envivo-recarga"`, `LIMITE_POR_PAGINA = 20`.
  - `lib.ts`: `mensajeDeErrorEnVivo(error, accion: AccionEnVivo)` (acciones; arma la traducción con el genérico de la acción y llama a `mensajeDeErrorDeApi`; manda §E6.B.5), `mensajeDeConsultaEnVivo(error)` (consultas; envoltorio de `mensajeDeErrorDeConsulta` con el texto fijo de la lista), `mensajeDeEntradaEnVivo(error)` (`null` ante `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`, importada de `@/services/apiClient`; si no, `mensajeDeErrorEnVivo(error, "entrar")`), `erroresDelFormularioDeSesion(error)` (`erroresDeFormularioDeApi` con los campos pintados `titulo`, `inicio`, `duracionMinutos`, y `mensajeDeErrorEnVivo(…, "guardar")`), `validarFormularioDeSesion(valores, modo, ahora)` (el esquema de `shared` más «La fecha y hora deben ser futuras.» con `ahora` explícito; las incidencias de zod pasan por `erroresPorCampo` de `@/lib/errores-de-api`, sin leer `.message` de nada que no sea una incidencia, K-04), `cuerpoDeProgramar(valores, { ahora: boolean })`, `cuerpoDeEditar(valores, version)`, `valoresDeLaSesion(sesion)`, `opcionesDeDuracion(actual)`, `textoDeDuracion(minutos)`, `esHoy(iso, ahora)`, `textoDeLaInsignia(iso)` y `textoDeFechaDeLaSesion(iso)` (fecha larga con año de `lib/format.ts` y la hora en 24 h).
  - `hooks.ts`: `useSesionesEnVivo(claseId, momento)` (`useInfiniteQuery`, `GET /api/clases/{claseId}/sesiones-en-vivo?momento=…&limite=20` y, para la siguiente, `cursor` y `cursorInicio` de la página anterior; `initialPageParam: null`; `getNextPageParam` devuelve `{ cursor, cursorInicio }` o `undefined`); `useProgramarSesion(claseId)`, `useEditarSesion(claseId, sesionEnVivoId)`, `useCancelarSesion(claseId, sesionEnVivoId)` (cada una con su `mutationKey`; en `onSuccess` marcan viejas `clavePrefijoDeSesiones(claseId)` y `CLAVE_PROXIMAS` con `{ cancelRefetch: false }`; en `onError` solo marcan viejo el detalle de la clase ante `CLASE_ARCHIVADA` (como `marcarViejoElDetalleAnteClaseArchivada` de `features/tareas/hooks.ts:266`) y la lista ante `SESION_NO_ENCONTRADA`, `SESION_YA_INICIADA` y `SESION_MODIFICADA`; ningún aviso en los ganchos); `useProgramacionEnVuelo(claseId)`; `useAvisoDeRecargaFallidaDeSesiones(proximas, anteriores, claseId)` (un aviso por fallo nuevo de una recarga con datos, con el id `ID_DEL_AVISO_DE_RECARGA`, uno solo aunque fallen las dos; montar con un fallo ya ocurrido no avisa; con otra `claseId`, empieza de cero). Es propio del módulo, como `useAvisoDeRecargaFallidaDelForo` de `features/tareas`: junta dos consultas en un aviso.
  - `en-vivo-view.tsx`: `EnVivoView` = `<ConClaseDeLaRuta>{(claseId) => <PaginaEnVivo key={claseId} claseId={claseId} />}</ConClaseDeLaRuta>` (CH6-A30 (a): la `key` por `claseId`; todo lo abierto, el formulario, la edición, la confirmación y la memoria del aviso, es de la clase). `PaginaEnVivo` lee la perspectiva con `perspectivaDeRuta(useLocation().pathname)` (de `lib/ruta-de-clase.ts`) y la solo lectura con `useSoloLecturaDeLaClase()`; su raíz es un `div` con `tabIndex={-1}` para `useFocoAlPerderseElControl`; llama `useRecargarAlPulsarLaSeccion(proximas, anteriores)` y `useMarcarViejaSiQuedoEnError` con cada clave; pinta, en este orden: la `Card` del `h2` «Clases en vivo» (con la nota del aula vacía si gestiona y no es de solo lectura), `FormularioSesion` en modo «programar» (si gestiona y no es de solo lectura) y `ListaDeSesiones` dos veces («proximas» y «pasadas»). Gestiona = perspectiva `maestro` o `admin` (el servidor lo exige de todas formas: `requireOwnership` en las rutas 2 a 4).
  - `components/formulario-sesion.tsx`: `FormularioSesion` (modo «programar»: «Título», «Fecha y hora», «Duración», «Programar» `primary` e «Iniciar ahora» `outline`; modo «editar», en la fila: los tres campos, «Guardar cambios» `outline` y «Cancelar» `ghost`). El error del servidor vive en el estado del formulario (`errores` por campo y `errorGeneral`), **nunca** con `if (m.isError) m.reset()` (lista cerrada de `lib/estatico-ch3-r2.ataque.test.ts:173`): cada envío lo reemplaza o lo limpia antes de validar en local. `autoComplete="off"` en los tres campos. «Iniciar ahora» es un botón de `FormularioSesion` (no un `BotonEntrar`): su manejador usa `useProgramarSesion(claseId)` y `useEntrarAlAula()` con la ruta de la sesión recién creada, y las funciones de pestaña de `components/en-vivo/lib.ts` (ver "Flujo", punto 3).
  - `components/lista-de-sesiones.tsx`: `ListaDeSesiones` (`momento`): una `Card` con el `h3` («Próximas» o «Anteriores», `tabIndex={-1}`), los estados de su consulta (error → cargando → vacío → datos), la lista con divisores, «Ver más clases próximas» o «Ver más clases anteriores» (`outline`, `enEspera={isFetching}`, `fetchNextPage({ cancelRefetch: false })`, foco de `useFocoAlCargarMas`) y las filas unidas con `unirPaginasSinRepetidas`. Guarda qué fila se edita (`editandoId`, una a la vez) y cuál se confirma (`confirmandoId`).
  - `components/fila-de-sesion.tsx`: `FilaDeSesion`: título en `h4`, fecha y hora, duración, la insignia de evento (solo «Próximas» y hoy) y los controles de §E6.B.5; la confirmación en línea de cancelar (§7.14) vive aquí.
- `features/clases/components/encabezado-clase.tsx` (cambia): el enlace «Clases en vivo» (`Link` con `buttonVariants({ variant: "link", size: "enlace" })` y el icono `Video` de `lucide-react` con `aria-hidden`) hacia `${baseDeClase(perspectiva, clase.id)}/en-vivo`, en las tres perspectivas y **también en una archivada**, antes de «Editar clase». Su texto en `features/clases/data.ts` (`TEXTOS_CLASE.enVivo`).
- `app/router.tsx` (cambia): `{ path: "en-vivo", element: <EnVivoView /> }` bajo `ClaseLayout` en las tres perspectivas (estudiante, maestro y admin), junto a las demás rutas de la clase. No entra a `SECCIONES_DE_CLASE`: ninguna sección queda activa (§7.16; `indiceDeSeccionActiva` ya da «ninguna» para un segmento que no es de sección).
- `components/ui/badge.tsx` (cambia): la variante `evento: "bg-brand text-brand-foreground"` (S-1F4), con su comentario del porqué.
- `lib/fecha-local.ts` (nuevo) y `features/tareas/lib.ts` (cambia): S-1F1. **(K-07)** `lib/fecha-local.ts` lleva `fechaLocalAIso`, `isoAFechaLocal` y su ayudante privado `dosDigitos` (línea 75 de `tareas/lib.ts`; no se exporta). `features/tareas/lib.ts` las **importa** de `@/lib/fecha-local` para su uso interno (líneas 144 y 270) **y** las reexporta con el mismo nombre (`export { fechaLocalAIso, isoAFechaLocal } from "@/lib/fecha-local"`); si `dosDigitos` tiene otro uso en `tareas/lib.ts`, se queda también ahí (el programador lo dice en su resumen).
- **(K-01) Cuándo una lista con datos se conserva, y por qué basta el estado de la consulta.** `ListaDeSesiones` decide con una función pura de `features/envivo/lib.ts`, `estadoDeLaListaDeSesiones({ data, isError, error })`, que lee **solo** el estado de la consulta en la caché (no el del componente), y por eso da lo mismo con la vista montada de nuevo:
  - sin datos y con error → el error de la lista (T-16, o T-18 si es el cursor);
  - con datos y error por el cursor vencido (`esErrorDeCursor(error, ["cursor", "cursorInicio"])`) → T-18 en lugar de la lista, sin «Ver más»;
  - con datos y error de red o `5xx` (`esFalloDeRedOServidor(error)`: no es un `ApiError`, o su código es `SIN_CONEXION`, o su estado es 500 o más; la misma regla de una línea que `conservaLaListaTrasLaPagina` de `features/clases/lib.ts:745` y `avisoDeRecargaFallidaDelRecurso` de `:734`, y que `features/tareas/lib.ts:321` y `:329` repiten en su módulo) → **se conserva** la lista, con «Ver más» a la vista para repetir; vale para un «Ver más» fallido y para una recarga fallida, también con la vista montada de nuevo mientras una recarga la recupera (el error sigue en la consulta hasta que llega la respuesta);
  - con datos y cualquier otro error (`403`, `404`, `409`, un `4xx` no previsto) → la lista se reemplaza por su error (`mensajeDeConsultaEnVivo`).
  - **Por qué no `useListaConservadaTrasLaPagina`** (la recomendación de K-01; desacuerdo razonado, decide el manager): esa memoria por consulta (`WeakMap`) existe porque las listas de Avisos, Dudas, Foro y Personas **reemplazan** la lista ante el fallo de una recarga y la **conservan** ante el de «Ver más», y la recarga borra la dirección del fallo (`isFetchNextPageError`); sin la memoria, al montarse de nuevo no sabrían cuál de los dos fue. La página de clases en vivo conserva la lista en los dos casos (la fila aprobada de la "Matriz": «recarga con datos: conserva y un aviso por fallo»), como Recursos (`seccion-de-recursos.tsx:66`, que tampoco usa la memoria), así que no tiene nada que recordar fuera de la consulta: `data` y `error` ya son memoria por consulta y sobreviven al montaje. Subir las dos funciones a `components/seccion/` sumaría 4 archivos (34) sin cambiar la conducta. Si el manager prefiere la memoria de todas formas, el cambio es el de su recomendación y el conteo pasa a 34 (corte posible: 01f0 con las seis piezas que suben, 6 archivos, y 01f con 28).

**Flujo de cada acción** (las rutas son las de 01b; `api` de `services/apiClient` en cada gancho):
1. **Listas:** `GET /api/clases/{claseId}/sesiones-en-vivo?momento=proximas|pasadas&limite=20[&cursor=…&cursorInicio=…]` → `listaDeSesionesRespuestaSchema`. «Próximas» ascendente; «Anteriores» descendente (el orden lo da el servidor).
2. **Programar:** validación local → `POST /api/clases/{claseId}/sesiones-en-vivo` con `{ titulo, inicio: <UTC ISO>, duracionMinutos }` → 201 `{ sesion }` → marca viejas las listas y «Próximas» → `toast.success` → el formulario se vacía (duración, a 1 hora) y el foco queda en «Programar».
3. **Iniciar ahora:** validación local del título y la duración → guarda → `abrirPestanaDelAula()` → `POST …/sesiones-en-vivo` con `inicio: null` → con la `sesion`, `POST …/sesiones-en-vivo/{sesion.id}/entrada` → `llevarAlAula`. Si falla el primer `POST`, cierra la pestaña y el error va al formulario como en «Programar». Si falla la entrada, cierra la pestaña y da **un** aviso (`mensajeDeEntradaEnVivo`); la clase en vivo ya existe y aparece en «Próximas» con «Iniciar». En los dos casos el formulario se vacía solo si la clase en vivo se creó. Las dos peticiones viven en el mismo manejador con nombre (`handleIniciarAhora`), con una sola ref; la segunda usa `mutateAsync` de `useEntrarAlAula()` con la ruta armada en `features/envivo/lib.ts` (`rutaDeEntradaDeSesion(claseId, sesionEnVivoId)`). La guarda de «Iniciar ahora» lee `useProgramacionEnVuelo(claseId)`: con la programación en vuelo, un segundo clic (también sobre el formulario montado de nuevo) no hace nada.
4. **Editar:** «Editar» abre el formulario en la fila con los valores de la sesión (`valoresDeLaSesion`) y lleva el foco a «Título»; «Guardar cambios» → validación local → `PUT …/sesiones-en-vivo/{id}` con `{ titulo, inicio, duracionMinutos, version }` → 200 `{ sesion }` → marca viejas las listas y «Próximas» → `toast.success` → cierra el formulario y el foco va a «Editar» de esa fila (o, si la fila ya no lo tiene tras la recarga, a la regla de §E6.B.5). «Cancelar» cierra sin pedir nada y devuelve el foco a «Editar».
5. **Cancelar clase:** «Cancelar clase» abre la confirmación en línea; el foco va a «No cancelar»; «No cancelar» la cierra y devuelve el foco a «Cancelar clase»; «Sí, cancelar clase» → `DELETE …/sesiones-en-vivo/{id}` → 204 → marca viejas las listas y «Próximas» → `toast.success` → la fila sale y el foco sigue §E6.B.5.
6. **Entrar / Iniciar:** `BotonEntrar` con `ruta = rutaDeEntradaDeSesion(claseId, sesion.id)`; `alEntrar`, si `sesion.puedeIniciar` (moderador), marca vieja la lista de la clase (la sesión pasa a abierta y pierde «Editar» y «Cancelar clase»); `alFallar` marca viejo el detalle ante `CLASE_ARCHIVADA` y las listas ante `SESION_NO_ENCONTRADA`.

#### §E6.B.3. "Se toca", "No se toca", lista cerrada, C-n y vigiladas
**Cómo se armó.** Por lectura del árbol de `c4b0c03` y estos greps sobre `frontend/src` (con la exclusión de §E1.4): `rg -n "import\.meta\.glob|readFileSync|\?raw"` (las 48 pruebas que leen el código); `rg -n "toHaveLength\(99\)|enEspera="` (V-06); `rg -n "CODIGOS_QUE_REDIRIGE_EL_CLIENTE"` en pruebas; `rg -n "perspectivaDeRuta\("` en pruebas; `rg -n "badge\.tsx"` en pruebas; `rg -n "AllByRole\(\"link\""` (las pruebas que cuentan enlaces); `rg -n "\"Editar clase\""` en pruebas; `rg -n "fechaLocalAIso|isoAFechaLocal"`; `rg -n "useAvisoDeRecargaFallida\b"` en pruebas; `rg -n "\.tab\(|toMatchSnapshot"` (ninguna).

**"Se toca" de 01f: 31 archivos** (corrección P-01 de la ronda 0, 2026-11-24): 25 del programador (18 de producción y 7 pruebas nuevas), 5 C-n del tester (C-22 a C-26) y `docs/DESIGN.md`, que transcribe el orquestador. K-01 no suma archivos (§E6.B.2: la regla vive en `features/envivo/lib.ts`).
- **No se parte (justificación con el conteo, `AGENTS.md`, "Tamaño de subentregas").** Pasa de 30 por los 5 C-n, que son líneas sueltas de pruebas existentes que aplica el tester, y por `DESIGN.md`, ya transcrito por el orquestador; el programador escribe 25. El único corte con sentido sería **01f0** (`lib/fecha-local.ts` y `features/tareas/lib.ts`: 2 archivos, un movimiento con reexportación y sin pruebas nuevas) y **01f** (29): una ronda completa (tester, manager y commit) para mover dos funciones, sin nada que atacar; y C-26 no se puede separar de 01f, porque lo exige el archivo nuevo `components/en-vivo/lib.ts`. Si el manager prefiere la memoria de K-01 (§E6.B.2, desacuerdo), el conteo pasa a 35 y el corte sería 01f0 con 6 archivos (los dos de arriba más `components/seccion/hooks.ts`, `components/seccion/lib.ts`, `features/clases/hooks.ts` y `features/clases/lib.ts`) y 01f con 29.
1. `frontend/src/services/envivoService.ts` (nuevo)
2. `frontend/src/components/en-vivo/boton-entrar.tsx` (nuevo)
3. `frontend/src/components/en-vivo/hooks.ts` (nuevo)
4. `frontend/src/components/en-vivo/lib.ts` (nuevo)
5. `frontend/src/features/envivo/types.ts` (nuevo)
6. `frontend/src/features/envivo/data.ts` (nuevo)
7. `frontend/src/features/envivo/lib.ts` (nuevo)
8. `frontend/src/features/envivo/hooks.ts` (nuevo)
9. `frontend/src/features/envivo/en-vivo-view.tsx` (nuevo)
10. `frontend/src/features/envivo/components/formulario-sesion.tsx` (nuevo)
11. `frontend/src/features/envivo/components/lista-de-sesiones.tsx` (nuevo)
12. `frontend/src/features/envivo/components/fila-de-sesion.tsx` (nuevo)
13. `frontend/src/features/clases/components/encabezado-clase.tsx` (el enlace)
14. `frontend/src/features/clases/data.ts` (`TEXTOS_CLASE.enVivo`)
15. `frontend/src/app/router.tsx` (la ruta `en-vivo` en las tres perspectivas)
16. `frontend/src/components/ui/badge.tsx` (la variante `evento`)
17. `frontend/src/lib/fecha-local.ts` (nuevo: `fechaLocalAIso` e `isoAFechaLocal`, movidas tal cual)
18. `frontend/src/features/tareas/lib.ts` (las dos salen con `dosDigitos`; se importan para su uso interno y se reexportan de `@/lib/fecha-local`, con el mismo nombre; K-07)
19. `frontend/src/features/envivo/lib-01f.test.ts` (nuevo)
20. `frontend/src/features/envivo/en-vivo-01f.test.tsx` (nuevo)
21. `frontend/src/features/envivo/formulario-sesion-01f.test.tsx` (nuevo)
22. `frontend/src/features/envivo/filas-01f.test.tsx` (nuevo)
23. `frontend/src/features/envivo/caminos-01f.test.tsx` (nuevo)
24. `frontend/src/features/envivo/estatico-01f.test.ts` (nuevo)
25. `frontend/src/components/en-vivo/entrar-01f.test.tsx` (nuevo)
26. `frontend/src/styles/clases-r1.ataque.test.ts` (**C-22**, del tester)
27. `frontend/src/services/apiClient-ch3-r1.ataque.test.ts` (**C-23**, del tester)
28. `frontend/src/features/clases/estatico-02c-r1.ataque.test.ts` (**C-24**, del tester)
29. `frontend/src/components/ui/badge-03b-r1.ataque.test.ts` (**C-25**, del tester)
30. `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx` (**C-26**, del tester; P-01 de la ronda 0)
31. `docs/DESIGN.md` (§E6.B.8, literal; lo transcribe el orquestador con la autorización del humano al aprobar los textos)

**"No se toca"** (base: `c4b0c03`): todo `backend/`, `shared/`, `infra/`, `eslint.config.mjs`, los `.env*`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE*.md`, `docs/PRD.md`; en `frontend/src`, todo lo que no está arriba, en particular `services/apiClient.ts`, `services/clasesService.ts`, `app/providers.tsx`, `components/seccion/`, `components/foco/`, `components/clase/`, `components/layout/`, `lib/errores-de-api.ts`, `lib/errores-de-api-fuera-de-contrato.ts`, `lib/unir-paginas.ts`, `lib/format.ts`, el resto de `features/clases/` (incluidos `hooks.ts` y `lib.ts`) y de `features/tareas/`, `features/admin/`, `features/calificaciones/` y toda prueba existente salvo los cuatro C-n. Si hace falta tocar uno, **PARADA** y autorización. `CLAUDE.md` ("Ubicaciones compartidas": `components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`, y la fila de `envivo`; y, en `services/navegacion.ts`, «único punto de redirección fuera del router», la segunda excepción: `llevarAlAula` con la ventana bloqueada, como la descarga de `adjuntos`, K-08) se actualiza al cierre de ENVIVO con los documentos de §E1.10, no en 01f.

**Lista cerrada de pruebas normales que el programador puede cambiar: vacía.** Por grep: ninguna prueba llama a una función cuya firma cambie (`fechaLocalAIso` e `isoAFechaLocal` se reexportan con la misma firma desde `features/tareas/lib.ts`: `features/tareas/lib.test.ts:15-51,172`, `editar-tarea-view.test.tsx:10,157` y `tareas-01d-r1.ataque.test.tsx:12,260-276` siguen igual); ningún tipo de `shared/` gana ni pierde campos; ningún texto existente cambia. Las pruebas que cuentan enlaces sobre toda la pantalla de una clase no cuentan los del encabezado (`personas-02d-r1.ataque.test.tsx:125` monta solo la vista; `clase-layout.test.tsx:309,383,425` y `secciones-03c1.test.tsx:159` cuentan dentro de la lista de secciones; `clases-r3.ataque.test.tsx:129` filtra los `primary`, y el enlace es `link`); las que exigen el contexto opaco del administrador (`app/contexto-r1.ataque.test.tsx:75-117`, `clases-admin-02c-r1.ataque.test.tsx:444-478`) siguen en verde porque el enlace vive dentro del mismo `ContenedorRol`. Si una prueba normal no inventariada se pone roja en la ronda 0, **PARADA** (§D-R0).

**C-n (los aplica el tester; ninguno lo toca el programador):**
- **C-22, ronda 0 bis** (la cifra sale del código nuevo): `frontend/src/styles/clases-r1.ataque.test.ts`, V-06. El título y la línea 230 pasan de `99` a `99 + n`, con `n` los `enEspera=` nuevos; se suma el bloque de comentario «ENVIVO-01f ronda 0 bis (C-22, §E6.B.3): de 99 a {99 + n} enEspera=. Entran …» con cada archivo y su cifra, y las filas en `fijos`. **Lo esperado con el diseño de §E6.B.2: `n = 5`, de 99 a 104**: `/src/features/envivo/components/formulario-sesion.tsx`: 2 («Programar» o «Guardar cambios», un solo botón por modo, e «Iniciar ahora»); `/src/features/envivo/components/fila-de-sesion.tsx`: 1 («Sí, cancelar clase»); `/src/features/envivo/components/lista-de-sesiones.tsx`: 1 (el «Ver más» de la lista, uno por instancia); `/src/components/en-vivo/boton-entrar.tsx`: 1; y `/src/features/envivo/en-vivo-view.tsx`: 0. Si el código del programador da otra cifra o otro reparto, el tester lo escribe tal como está y lo dice en su reporte; el manager lo contrasta con este diseño.
- **C-23, ronda 0** (texto fijo): `frontend/src/services/apiClient-ch3-r1.ataque.test.ts:63-88`. El título pasa de «… y solo admin, tareas, calificaciones y clases importan la lista, de @/services/apiClient» a «… y solo admin, tareas, calificaciones, clases y envivo importan la lista, de @/services/apiClient»; la lista `usan` suma, en orden alfabético por ruta, `["/src/features/envivo/lib.ts", true, false],` después de `["/src/features/clases/lib.ts", true, false],`; y el comentario de arriba suma «ENVIVO-01f ronda 0 (C-23, §E6.B.3): features/envivo/lib.ts importa la lista para no avisar de lo que redirige el cliente (mensajeDeEntradaEnVivo). Sigue protegiendo que nadie más la importe, la declare ni copie sus tres códigos.».
- **C-24, ronda 0** (texto fijo): `frontend/src/features/clases/estatico-02c-r1.ataque.test.ts:132-143`. La lista suma `"/src/features/envivo/en-vivo-view.tsx",` entre `"/src/features/clases/trabajo-view.tsx",` y `"/src/features/tareas/hooks.ts",` (orden alfabético), y el comentario suma «ENVIVO-01f ronda 0 (C-24, §E6.B.3): en-vivo-view.tsx la llama como foros-view.tsx, para decidir si pinta el formulario de programar; sus componentes reciben lo que necesitan por props. Sigue protegiendo que nadie más la llame ni compare el pathname con un prefijo.».
- **C-25, ronda 0** (texto fijo): `frontend/src/components/ui/badge-03b-r1.ataque.test.ts:44-65`. El título pasa de «se leyeron las cinco variantes de badge.tsx; institucional es accent-soft con link y el rojo solo está en danger» a «se leyeron las seis variantes de badge.tsx; institucional es accent-soft con link, evento es brand con brand-foreground y el rojo solo está en danger»; la lista ordenada suma `"evento",` entre `"danger",` e `"institucional",`; se suma `expect(variantes.find((v) => v.nombre === "evento")).toEqual({ nombre: "evento", fondo: "brand", texto: "brand-foreground" })`; y el comentario suma «ENVIVO-01f ronda 0 (C-25, §E6.B.3; DESIGN.md §7.8): badge.tsx suma la sexta variante, `evento` = `bg-brand text-brand-foreground` (la insignia «En vivo hoy · 18:00»). No es un estado ni pinta rojo. Sigue protegiendo lo mismo: se leen todas las variantes, el caso siguiente mide el contraste de las seis, y el rojo solo en `danger`.». El caso del contraste no cambia (mide la nueva sola: `--brand-foreground` sobre `--brand` es 7.9:1).
- **C-26, ronda 0** (texto fijo; corrección P-01 de la ronda 0 de 01f, 2026-11-24): `frontend/src/features/tareas/entregas-01d-r1.ataque.test.tsx:896-908`.
  - **Por qué (a) y no (b).** La regla protege que toda apertura de una ventana nueva esté en una lista revisada, con el `opener` cortado. La pestaña del aula **es** una ventana nueva, por decisión del humano (DH-01): tiene que abrirse en el clic, antes de la petición, para que el navegador no la bloquee. Ninguna forma de abrirla sin `_blank` es un diseño distinto: `window.open()` sin argumentos o con otro nombre de destino abre lo mismo y solo esquivaría el texto que busca la prueba. Un `<a target="_blank">` no sirve, porque el enlace no existe hasta que responde la API y nunca se muestra (§D-6). Y abrir el aula en la misma pestaña cambiaría DH-01, que aprobó el humano. Por eso la lista revisada suma el archivo, con la misma protección: `opener` anulado.
  - **El título** pasa de «fetch( solo en services/apiClient.ts y services/almacenService.ts; target=_blank solo en lista-de-enlaces.tsx, en todo src/» a «fetch( solo en services/apiClient.ts y services/almacenService.ts; _blank solo en lista-de-enlaces.tsx y en components/en-vivo/lib.ts, que anula opener, en todo src/».
  - **El cambio, literal** (con el formato de Prettier que dé la herramienta del paquete), en lugar de las líneas 905 a 907:
    ```ts
    // ENVIVO-01f ronda 0 (C-26, §E6.B.3; DH-01): components/en-vivo/lib.ts abre la pestaña del aula
    // en el mismo clic, antes de pedir la entrada, le anula opener y le asigna el enlace con
    // location.replace; no es un enlace con target. Sigue protegiendo lo mismo: cada apertura de una
    // ventana nueva está en esta lista revisada, con el opener cortado, y ningún otro archivo de
    // producción escribe _blank, tampoco en un comentario.
    expect(
      deProduccion
        .filter(([, texto]) => /_blank/.test(texto))
        .map(([ruta]) => ruta)
        .sort(),
    ).toEqual([
      "/src/components/en-vivo/lib.ts",
      "/src/features/tareas/components/lista-de-enlaces.tsx",
    ])
    const pestanaDelAula = fuentes["/src/components/en-vivo/lib.ts"] ?? ""
    expect(pestanaDelAula.match(/_blank/g), "un solo _blank en la pestaña del aula").toHaveLength(1)
    expect(pestanaDelAula).toMatch(/\.opener = null/)
    ```
  - **Qué afirma después:** `_blank` aparece en **exactamente** esos dos archivos de producción (también en comentarios; las pruebas quedan fuera, como antes); en `components/en-vivo/lib.ts`, una sola vez, y ese archivo anula `opener`. Ningún otro archivo de 01f (`boton-entrar.tsx`, `hooks.ts`, `features/envivo/**`, `services/envivoService.ts`) escribe `_blank`. La parte de `fetch(` no cambia.

**Restricciones que vigilan pruebas existentes y aplican a lo nuevo de 01f** (además de §D-R0, "Frontend"):
- Toda mutación se llama como `x.mutate(` o `x.mutateAsync(` (sin desestructurar ni renombrar; `lib/guardas-ch4-r1.ataque.test.ts`, ATQ-CH4-30), dentro de un manejador con nombre a dos espacios del cuerpo del componente (ATQ-CH4-32; nunca en un efecto, un `useCallback`, un `.then` ni una flecha en línea: `lib/guardas-de-doble-clic-estatico.test.ts`, CH4-02), con su guarda `if (<x>Ref.current …) return` antes de tomar la ref (CH4-01) y nunca negada (ATQ-CH4-33). Ninguna mutación se pasa como valor (ATQ-CH4-31).
- Los «Ver más» con `fetchNextPage({ cancelRefetch: false })` y `enEspera={isFetching}` (CH4-03); **ningún archivo de 01f lee `isFetchingNextPage`** (K-03: CH4-04 de `lib/guardas-de-doble-clic-estatico.test.ts:248-263` fija sus tres lectores exactos, y `useFocoAlCargarMas` no lo necesita); ningún `.refetch(` sin `{ cancelRefetch: false }` (ATQ-CH4-34).
- Ningún archivo nuevo lee `.message` de un error ni recorta el mensaje (`lib/errores-de-api-estatico.test.ts` CH3-C07); toda traducción pasa por `lib/errores-de-api.ts`. **(K-04)** `lib/estatico-ch3-r1.ataque.test.ts:96-116` aprueba solo tres lectores de `.message` (`components/adjuntos/lib.ts`, `features/tareas/lib.ts` y `features/clases/lib.ts`); en los demás solo se admite el de una incidencia de zod con la forma `incidencia.message` o `issues[i].message`. `validarFormularioDeSesion` no lee `.message`: pasa las incidencias a `erroresPorCampo`. `esFalloDeRedOServidor` (K-01) lee `codigo` y `estado`, nunca `.message`.
- **(K-04)** `features/clases/refactor-01c-r1.ataque.test.tsx:427-471`: cada símbolo de su tabla se define una sola vez, en su destino, en todo `src/` salvo `features/auth` y `features/admin`. `features/envivo` y `components/en-vivo` no declaran `perspectivaDeRuta`, `baseDeClase`, `BASES_POR_PERSPECTIVA`, `Perspectiva`, `erroresPorCampo`, `esErrorDeCursor`, `ErroresFormulario`, `IncidenciaValidacion`, `clavePublicaciones` ni los demás de esa tabla: los importan de `lib/` o `services/`. La misma prueba (línea 419) exige que nada de `components/`, `lib/` ni `services/` importe de `features/`: vale para `components/en-vivo/`, `lib/fecha-local.ts` y `services/envivoService.ts`.
- Ningún `if (<m>.isError) <m>.reset()` (`lib/estatico-ch3-r2.ataque.test.ts:173`); ningún `disabled` en JSX ni `aria-busy`/`aria-disabled` fuera de `Button` (V-06).
- La vista lleva `key={claseId}` en el render prop de `ConClaseDeLaRuta` (`lib/estado-por-id-estatico-ch6.test.ts`, CH6-A30 (a)).
- Tipos solo en `types.ts` y textos solo en `data.ts` (reglas de `CLAUDE.md`; las vigila `estatico-01f.test.ts`, VIVO-1F27); ningún `?? []`, `fixed`, `animate-`, valor arbitrario entre corchetes, color, tamaño o radio suelto, vidrio suelto ni «Ocultar» en un `.tsx` (`components/layout/estatico-r1.ataque.test.ts`).
- Ninguna prueba nueva compara un texto relativo al día sin fijar el reloj (`features/clases/reloj-01e-r4.ataque.test.tsx` vigila «Vence …»; VIVO-1F06 fija el reloj para «En vivo hoy»).
- El código nuevo no escribe en ningún comentario las palabras prohibidas de §E1.7.
- **(P-01)** `_blank` solo en `components/en-vivo/lib.ts`, una vez, en `abrirPestanaDelAula` (C-26); ningún otro archivo de producción de 01f lo escribe, tampoco en un comentario (los comentarios dicen «pestaña nueva»). `window.open(` solo ahí (VIVO-1F27). Nadie escribe `target=` ni `rel=` (01f no pinta enlaces externos; `features/tareas/tareas-01d-r1.ataque.test.tsx:504-525` lo exigiría con `rel="noopener noreferrer"` en `features/tareas`).
- **(P-01, repaso)** `features/tareas/lib.ts`, que 01f cambia, está en las listas de `features/tareas/estatico-01c.test.ts:43` (CAL-1C13: sus comentarios no dicen «vidrio», «data-material», «disabled», «?? []», «fetch(», «console.», «_blank», «perspectivaDeRuta(», «correo», «estadoPago», «"Sin tema"» ni «"Sin categoría"») y `estatico-01c-r1.ataque.test.ts:28` (CAL-T-94: sin vidrio suelto, escalas anuladas, colores sueltos ni emojis, comentarios incluidos), de `lib/estatico-ch3-r1.ataque.test.ts:99` (sigue siendo lector aprobado de `.message`) y de `features/tareas/entregas-01d-r1.ataque.test.tsx:861` (sin `?? []`, `disabled`, valores por defecto, almacenamiento del navegador ni `console.`): la reexportación y el comentario que la acompañe cumplen todo eso. `app/router.tsx` no nombra «Fondo» ni «orbe» (`components/layout/estatico-r1.ataque.test.ts:93`) y no lleva a `/maestro/clases/nueva` ni a un `/editar` del maestro (`features/clases/estatico-02c-r1.ataque.test.ts:146-167`).

#### §E6.B.4. Los seis inventarios (`AGENTS.md`, "Inventarios del plan, por subentrega")
1. **Pruebas que leen el código** (las 48 de `rg -n "import\.meta\.glob|readFileSync|\?raw" frontend/src`; entre ellas `styles/tokens-r1.ataque.test.ts`, que lee `docs/DESIGN.md`; K-09): cambian solo las cinco de C-22 a C-26. **(P-01)** `features/tareas/entregas-01d-r1.ataque.test.tsx:896-908` recorre todo `src/` de producción y fija la lista exacta de archivos con `_blank` (comentarios incluidos): `components/en-vivo/lib.ts` entra por C-26. Repaso con el mismo criterio, por `rg -n "_blank|window\.open|opener|location\.replace|location\.assign|noreferrer|rel=|target=" frontend/src --glob '*.test.*'` y por las reglas en expresiones de las 48: no hay otra regla que el diseño toque sin inventariar. `window.open`, `opener` y `location.replace` no los vigila ninguna prueba existente; `window.location.assign` solo lo usan como espía `features/clases/adjuntos-de-publicacion.test.tsx:87,145` (precedente, K-08); `target=_blank` con `rel` lo vigilan `features/tareas/tareas-01d-r1.ataque.test.tsx:504-525` (solo `features/tareas`) y `features/clases/refactor-01c-r1.ataque.test.tsx:411` (solo sus doce archivos movidos); `_blank` en comentarios lo vigilan `features/calificaciones/estatico-01d.test.ts:185`, `estatico-02b.test.ts:134,154` y `features/tareas/estatico-01c.test.ts:135`, cada una sobre sus archivos (de ellos, 01f solo toca `features/tareas/lib.ts`, sin `_blank`). `setTimeout` solo aparece en pruebas, como espera; 01f no lo usa en producción. **Suman a las restricciones (K-04):** `lib/estatico-ch3-r1.ataque.test.ts:96` (lectores de `.message`) y `features/clases/refactor-01c-r1.ataque.test.tsx:419` y `:427` (nada de `components/`, `lib/` ni `services/` importa de `features/`; cada símbolo movido, definido una vez). **K-01 no toca ninguna prueba existente** (la regla vive en `features/envivo/lib.ts`). Si el manager eligiera la memoria de `features/clases` (§E6.B.2, desacuerdo), estas son las que leen o importan esas funciones y seguirían en verde por la reexportación, por `rg -n "useListaConservadaTrasLaPagina|conservaLaListaTrasLaPagina|fallosDePaginaConservados|WeakMap" frontend/src`: `features/clases/recargas-ch6.test.tsx:45` (importa de `./hooks`; CH6-B16 (c) y CH6-B18 (e)); `recargas-ch6b-r1.ataque.test.tsx` y `-r2.ataque.test.tsx` (por las vistas); `inicio-sin-datos-02c-r1.ataque.test.tsx:37` e `inicio-sin-datos-r2.ataque.test.tsx:46` (simulan `./hooks`); `estatico-03c1-r1.ataque.test.ts:67-82` (CL3-R1-33: `components/seccion/hooks.ts` sin tipos ni importaciones de `features/`); `ver-mas-01e-r3.ataque.test.tsx:296-337` y `features/tareas/entregas-01d-r1.ataque.test.tsx:866` (reglas sobre `features/clases/{lib,hooks}.ts` sin lista de símbolos). Las que recorren `/src/**` con una regla y sin lista cerrada aplican a lo nuevo (arriba, "Restricciones"). Las que tienen lista cerrada y **no** cambian, con su porqué: `lib/estado-por-id-estatico-ch6.test.ts` (la vista lleva la `key`); `lib/estatico-ch3-r2.ataque.test.ts:173` y `lib/errores-de-api-estatico.test.ts` CH3-C13 (ningún `reset()` condicionado); `lib/guardas-de-doble-clic-estatico.test.ts` (`EXCEPCIONES` no cambia: «Iniciar ahora» toma su ref en el mismo manejador); `lib/guardas-ch4-r1.ataque.test.ts` ATQ-CH4-34 (ningún `.refetch(` sin la opción); `services/apiClient-ch3.test.ts` CH3-B11 (nadie más declara la lista); `components/layout/estatico-r1.ataque.test.ts` (ningún `CampoContrasena`); `features/calificaciones/estatico-01d*.test.ts` y `estatico-02b.test.ts` y `features/clases/estatico-03c1-r1.ataque.test.ts` (sus alcances son de su módulo o de archivos que 01f no toca); `features/tareas/estatico-01c.test.ts` y `estatico-01c-r1.ataque.test.ts` (incluyen `features/tareas/lib.ts`, que 01f cambia: sus reglas van en "Restricciones", P-01, y la reexportación las cumple); `features/tareas/tareas-01d-r3.ataque.test.tsx:391` y `participar-01d.test.tsx:441` (la reexportación no declara tipos); `styles/tokens-r1.ataque.test.ts` (§7.35 no toca las tablas de §3 a §5). Ninguna consulta `alert` sobre todo el documento en una prueba existente monta la página nueva.
2. **Conducta con la vista desmontada, sin observador o por conteo de peticiones:** ninguna prueba existente cambia: el enlace del encabezado no pide nada, y la página solo pide en su ruta. Las nuevas fijan (VIVO-1F16 y VIVO-1F21): guardar, cancelar o programar con la vista desmontada avisa el error (uno) o el éxito y no navega; «Entrar» con la vista desmontada lleva la pestaña al aula y, si falla, la cierra y da **un** aviso; una recarga con la vista desmontada no avisa; con la vista desmontada, las listas marcadas viejas se piden al volver (una petición por lista, contadas). Ninguna de 01f depende de un observador para marcar vieja una clave: `invalidateQueries` marca viejas las inactivas y vuelve a pedir solo las activas.
3. **Mutaciones que cambian lo que muestra la página** (con la clave que marcan viejas y su alcance):
   - De 01f: programar, «Iniciar ahora», editar y cancelar ⇒ `clavePrefijoDeSesiones(claseId)` (las dos listas de esa clase) y `CLAVE_PROXIMAS` (todas las «Próximas»; desde 01g1 la lee el inicio); entrar como moderador ⇒ `clavePrefijoDeSesiones(claseId)`; entrar como alumno ⇒ nada. Un `409 SESION_*` o un `404 SESION_NO_ENCONTRADA` ⇒ `clavePrefijoDeSesiones(claseId)`; un `409 CLASE_ARCHIVADA` ⇒ solo `claveClaseDetalle(claseId)`, exacta.
   - De otros módulos: archivar o restaurar la clase (`features/clases`) cambia la solo lectura por el detalle de la clase, que `ClaseLayout` ya escucha; las listas de sesiones no cambian de contenido (el servidor las da igual en una archivada), así que 01f no suma nada a `features/clases`. Borrar la clase definitivamente: la página la reemplaza `ClaseLayout` con su error de acceso. Quitar a un alumno de la clase, darlo de baja o restringirlo: la siguiente petición del alumno recibe `403` y `apiClient` o `ClaseLayout` lo sacan. **Archivar o restaurar sí cambia «Próximas» (01g1):** lo suma la enmienda de arranque de 01g1, no 01f.
4. **Claves nuevas** (§E6.B.2): todas empiezan por `"envivo"` y un segmento fijo (`"sesiones"`, `"proximas"`, `"programar"`, `"editar"`, `"cancelar"`, `"entrada"`); el id va siempre después de su segmento fijo y nunca en la posición de uno; `momento` es un segmento fijo de valores cerrados (`"proximas"`, `"pasadas"`), después del id. El `claseId` es el que entrega `ConClaseDeLaRuta`, el mismo con que se arma `claveClaseDetalle`; el `sesionEnVivoId` es el `id` de la fila del servidor (minúsculas, `z.uuid()`). `clavePrefijoDeSesiones(claseId)` es prefijo exacto de las dos listas de esa clase y de ninguna de otra clase.
5. **Listas paginadas y respuestas de mutaciones:** ninguna mutación escribe su respuesta en la caché: todas marcan viejas las listas y la recarga trae todas las páginas cargadas (TanStack Query vuelve a pedir cada página desde la primera). Con páginas pendientes («Ver más» sin pulsar), la fila nueva aparece en su lugar si cae dentro de lo cargado y, si cae más allá, al pulsar «Ver más». La unión es `unirPaginasSinRepetidas` (se queda la primera aparición por `id`): una fila que la recarga movió de página aparece una sola vez (VIVO-1F18 y VIVO-1F19). **(K-01)** Con un «Ver más» o una recarga fallidos por red o `5xx`, la lista se conserva (`estadoDeLaListaDeSesiones`, que lee solo el estado de la consulta), también si la vista se monta de nuevo mientras una recarga la recupera. El cursor vencido da T-18; cualquier otro error reemplaza la lista por su error (VIVO-1F28).
6. **El foco cuando un control desaparece** (lo detalla §E6.B.5): al cancelar, al mismo control de la fila vecina, o a la vecina, o al `h3` de su lista; si una recarga o un `409 SESION_YA_INICIADA` quita «Editar» y «Cancelar clase» (la clase en vivo se abrió), a «Iniciar» de esa fila; si un `404` o una recarga saca la fila, al `h3` de su lista; tras un `409 SESION_MODIFICADA`, a «Título» de la edición cuando llegan los datos nuevos; si la clase pasa a solo lectura, al control vecino de la misma lista o al `h1` de la clase (§7.32; `useGeneracionDeSoloLectura` para lo que llega tarde); tras «Ver más», `useFocoAlCargarMas`; si una lista se reemplaza por su error, al `h3` de esa lista. Nunca a `<body>`. Avisos excluidos y lo que la persona ve en su lugar: los de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (ve la pantalla a la que la llevó `apiClient`: el login, el acceso restringido o el cambio de contraseña) y, en «Entrar», la pestaña que el navegador bloqueó (la página va al aula en la misma pestaña, sin aviso).

#### §E6.B.5. Errores, avisos y foco; las notas acumuladas
**La traducción del módulo** (`features/envivo/data.ts` y `lib.ts`; envoltorios de una línea de `lib/errores-de-api.ts`):
- `TRADUCCION_DE_ERRORES_EN_VIVO`: `codigosConMensajeDelServidor: []` (todo texto es fijo, copiado de los de 01b, para no depender del servidor); `mensajesPorCodigo`: `CLASE_EN_VIVO_NO_INICIADA`, `SALA_LLENA`, `ENVIVO_NO_DISPONIBLE`, `SESION_YA_INICIADA`, `SESION_MODIFICADA`, `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA`, `SIN_ACCESO_A_LA_CLASE` y `ROL_NO_PERMITIDO`, con los textos de §E6.B.7 (T-30 a T-38); `textosPorCampo`: `claseId` → T-37 y `sesionEnVivoId` → T-35. El genérico depende de la acción: `mensajeDeErrorEnVivo(error, accion)`, con `accion` de tipo `AccionEnVivo = "guardar" | "cancelar" | "entrar"` (`types.ts`) y `GENERICOS_POR_ACCION` en `data.ts` (T-27, T-28, T-29): arma la `TraduccionDeErrores` con ese genérico y llama a `mensajeDeErrorDeApi`.
- `mensajeDeConsultaEnVivo(error)`: el cursor vencido (`esErrorDeCursor(error, ["cursor", "cursorInicio"])`) → T-18; cualquier otro, `mensajeDeErrorDeConsulta` con el respaldo T-16 (una consulta nunca muestra texto del servidor: ante `VALIDACION`, T-16).
- `mensajeDeEntradaEnVivo(error)`: `null` si el código está en `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`; si no, `mensajeDeErrorEnVivo(error, "entrar")`.

**Por disparador** (con la vista montada; con la vista desmontada, todo mensaje va en **un** `toast.error` y nada navega ni mueve el foco):
- **Primera carga de una lista:** error → la `Card` de esa lista muestra `MensajeError` con `mensajeDeConsultaEnVivo` (sin aviso); la otra lista sigue. Cargando: T-15. Vacío: T-13 o T-14.
- **Recarga de una lista con datos (K-01):** con red o `5xx`, se conserva lo que se ve y hay **un** aviso por fallo nuevo, T-17, con el id `ID_DEL_AVISO_DE_RECARGA` (si fallan las dos, se ve uno). Con el cursor vencido, la lista se reemplaza por T-18 sin «Ver más». Con cualquier otro error, la lista se reemplaza por su error, sin aviso.
- **«Ver más» (K-01):** con red o `5xx`, la lista se queda, hay un aviso (T-17) y el botón sigue a la vista para repetir; con el cursor vencido, T-18 en lugar de la lista; con otro error, la lista se reemplaza por su error. Si la vista se monta de nuevo mientras una recarga recupera la lista conservada, la lista sigue a la vista (sin T-16) hasta que llega la respuesta; si esa recarga vuelve a fallar por red o `5xx`, se queda y avisa una vez.
- **Programar, «Iniciar ahora» (su primer paso) y «Guardar cambios»:** `VALIDACION` de un campo pintado (`titulo`, `inicio`, `duracionMinutos`) → `ErrorDeCampo` bajo ese campo («Título», «Fecha y hora», «Duración»); cualquier otro `VALIDACION`, red o `5xx` → `MensajeError` dentro del formulario, después de los botones (`errorGeneral`), con `mensajeDeErrorEnVivo(error, "guardar")`. Nunca los dos ni ninguno. Lo escrito se conserva y el botón sale de la espera. El siguiente envío limpia el mensaje antes de validar en local, y la validación local lo reemplaza si falla (un solo mensaje: el del envío que se acaba de hacer).
- **`409 SESION_MODIFICADA` al guardar:** T-34 en el `errorGeneral` del formulario, que sigue abierto; la lista se marca vieja. Cuando llega la fila con otra `version`, los valores del formulario se reemplazan por los del servidor y el foco va a «Título»; T-34 sigue a la vista hasta el siguiente envío. Si esa recarga falla, el mensaje pasa a T-39 y, mientras se ve T-39, «Guardar cambios» **vuelve a pedir la lista** (`refetch({ cancelRefetch: false })`, sin `PUT`); cuando llega, los valores se reemplazan, T-39 desaparece y el foco va a «Título».
- **`409 SESION_YA_INICIADA` al guardar o cancelar:** el formulario o la confirmación se cierran, hay **un** aviso T-33 y la lista se marca vieja; el foco va a «Iniciar» de esa fila (o, si la fila ya no está, al `h3` de su lista).
- **`404 SESION_NO_ENCONTRADA` al guardar, cancelar, entrar o iniciar:** el formulario o la confirmación se cierran, hay **un** aviso T-35, la lista se marca vieja y la fila sale; el foco va al mismo control de la fila vecina, o a la vecina, o al `h3` de su lista.
- **`409 CLASE_ARCHIVADA` en cualquier escritura o entrada:** **un** aviso T-36 y se marca viejo solo el detalle de la clase; al llegar, `ClaseLayout` provee la solo lectura y la página deja de pintar el formulario y los controles; el foco sigue §7.32 (el control vecino o el `h1`); un efecto que llega después no mueve el foco (`useGeneracionDeSoloLectura`).
- **`403 SIN_ACCESO_A_LA_CLASE` o `ROL_NO_PERMITIDO`:** un aviso (T-37 o T-38); nada más (la siguiente lectura de `ClaseLayout` decide).
- **Cancelar (confirmación) con red o `5xx`:** un aviso T-28; la confirmación sigue abierta y «Sí, cancelar clase» sale de la espera, para repetir.
- **Entrar / Iniciar:** con cualquier error, la pestaña se cierra. `CLASE_EN_VIVO_NO_INICIADA` → T-30; `SALA_LLENA` → T-31; `ENVIVO_NO_DISPONIBLE` → T-32; `SESION_NO_ENCONTRADA`, `CLASE_ARCHIVADA`, `SIN_ACCESO_A_LA_CLASE`: arriba; red u otro `5xx` → T-29. Siempre **un** aviso. Los códigos que redirigen el cliente (`ACCESO_RESTRINGIDO` del alumno restringido, `CAMBIO_DE_CONTRASENA_REQUERIDO` y el `401` sin refresco): sin aviso; `apiClient` saca a la persona de la página.
- **Éxitos:** T-24, T-25 y T-26 (`toast.success`); «Iniciar ahora», «Entrar» e «Iniciar» no avisan éxito.
- **Una recarga que quita la fila o un control mientras su formulario o su confirmación están abiertos** (otra persona canceló o abrió la clase en vivo, o terminó su hora): el formulario o la confirmación se cierran sin aviso y el foco sigue §E6.B.4 (6); la persona ve la lista ya renovada.

**Notas acumuladas para 01f:**
- **O-23, O-24 y la decisión 5 de 01b:** §E6.B.1.
- **Los dos estados límite de §E3.1:** (1) el aula vacía se cierra sola: la nota T-10 para quien gestiona, en una clase activa (S-1F6); volver a pulsar «Iniciar» abre el aula otra vez (la apertura es idempotente en el proveedor, VIVO-1A05) y es un camino de VIVO-1F24. (2) El alumno que cae en la página «la reunión terminó» del proveedor: esa página está en la pestaña del aula, que es del proveedor; la interfaz no la ve ni puede actuar sobre ella. La pestaña de la plataforma sigue abierta donde estaba (la entrada abrió otra). Si el alumno vuelve a pulsar «Entrar» y el aula ya no existe, lee T-30 («Tu maestro todavía no inicia…»), que el servidor no distingue de «todavía no empieza» (§E3.1). Queda como conducta conocida (R-22, abajo); cambiarla es del backend (un código propio o el `logoutURL` del proveedor hacia la página de la clase) y no entra en 01f.
- **`CLASE_EN_VIVO_NO_INICIADA`, `SALA_LLENA` y `ENVIVO_NO_DISPONIBLE`:** arriba; sus textos son los de 01b (§E6.B.7, T-30 a T-32), con su frase de recuperación y sus caminos en §E6.B.6.
- **El alumno restringido:** el `403 ACCESO_RESTRINGIDO` de cualquier petición lo redirige `apiClient` a la pantalla de acceso restringido; la página no avisa ni pinta nada propio (VIVO-1F20).
- **DH-01 (la pestaña nueva):** se abre en el clic, antes de cualquier petición (`window.open` síncrono); se le anula `opener`; recibe el enlace con `location.replace` (no queda en su historial la página vacía); si la entrada falla, se cierra; si el navegador la bloqueó (`window.open` devuelve `null`), la página va al aula en la misma pestaña con `window.location.assign`. **El enlace nunca se muestra**: no va al DOM, a un `toast`, a un `title`, a `console` ni a la caché de consultas (la mutación lo devuelve y nadie lo guarda: `useEntrarAlAula` lleva `gcTime: 0` y cada manejador que la usa llama `entrar.reset()` en su `finally`, así el enlace sale de la caché de mutaciones en cuanto se usa, porque es un dato sensible: entra con ese nombre mientras el aula esté abierta, R-05). No se usa `sacarDeLaCacheAlAsentar` de `lib/cache-de-mutaciones.ts`: saca todas las mutaciones de la clave, y las entradas de otras filas en vuelo la comparten.

#### §E6.B.6. `VALIDACION` fuera de contrato, frases de recuperación y la matriz de 01f
**`VALIDACION` fuera de contrato** (dos formularios: programar, con sus dos botones, y editar). Por cada uno, con la vista montada (`formulario-sesion-01f.test.tsx`, VIVO-1F22), y en cada caso: **un solo** mensaje legible (un `ErrorDeCampo` con texto o el `MensajeError` del formulario, nunca los dos ni ninguno), lo escrito se conserva y el botón sale de la espera:
- (i) Un campo que el formulario no pinta: `"cuerpo: No es válido"` y `"claseId: debe ser un identificador válido"` (este, con su texto fijo T-37) → `MensajeError`.
- (ii) Mensaje vacío y de solo espacios (`"   "`, `""`, `"titulo: "`) → el genérico T-27, en `MensajeError` (o bajo «Título» si el prefijo nombra un campo pintado y el resto queda vacío: el genérico bajo ese campo, nunca un `ErrorDeCampo` vacío).
- (iii) Prefijo con ruta: `"titulo.0: Escribe el título de la clase en vivo"`, `"inicio.fecha: Elige la fecha y la hora"` y `"x.1.y: Algo"` → el texto sin la ruta (`quitarRutaDelMensaje`) en el `MensajeError` del formulario, sin marcar ningún campo: `campoDeErrorDeApi` (`lib/errores-de-api.ts:23`) solo reconoce un nombre simple, así que una ruta nunca cae en un `ErrorDeCampo`.
- (iv) Un campo que el formulario pinta solo en otro modo: en «programar», `"version: La versión de la clase en vivo no es válida"` (solo existe al editar) → `MensajeError`, nunca un `ErrorDeCampo` fantasma. En «editar» no hay campo exclusivo del otro modo (los dos pintan título, fecha y hora y duración; «Iniciar ahora» no es un campo): se registra así y el caso se sustituye por `"inicio: La fecha y hora deben ser futuras."` enviado al guardar, bajo «Fecha y hora».
- (v) Un rechazo del servidor seguido de un envío que la validación local rechaza (por ejemplo, `"duracionMinutos: …"` del servidor y luego el título vacío): se lee solo T-01 bajo «Título»; el mensaje del servidor ya no está.
- Además, `lib-01f.test.ts` recorre `ENTRADAS_FUERA_DE_CONTRATO` de `lib/errores-de-api-fuera-de-contrato.ts` con `mensajeDeErrorEnVivo` (las tres acciones), `mensajeDeConsultaEnVivo` y `mensajeDeEntradaEnVivo` (que da `null` solo ante los tres códigos que redirigen).
- «Iniciar ahora» repite (i) a (v) en su primer paso; la pestaña ya abierta se cierra en cada caso (VIVO-1F08).

**Frases de recuperación** (`caminos-01f.test.tsx`, VIVO-1F24; con `rutas` de `app/router` y el `QueryClient` de `app/providers.tsx`, `staleTime` 30 s y `retry` 1; en cada camino, la acción vuelve a pedir lo prometido, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece):
0. **T-16, la primera carga fallida (K-02)** («Revisa tu conexión e inténtalo de nuevo.»), en «Próximas» y en «Anteriores»: (a) pulsar «Clases en vivo» del encabezado estando en la página (`useRecargarAlPulsarLaSeccion` vuelve a pedir la consulta en error); (b) ir a «Avisos» y volver antes de los 30 s (`useMarcarViejaSiQuedoEnError` la dejó vieja); (c) saltar a «Clases en vivo» de otra clase y volver; (d) atrás y adelante del historial. En cada uno, `GET` de la primera página y, con éxito, la lista sin T-16. La otra lista, si estaba bien y fresca, no se vuelve a pedir.
1. **T-18, cursor vencido** («Vuelve a abrir Clases en vivo…»), en «Próximas» y en «Anteriores»: (a) pulsar «Clases en vivo» del encabezado estando en la página (misma ruta, otra `location.key`; `useRecargarAlPulsarLaSeccion`); (b) ir a «Avisos» y volver antes de los 30 s (`useMarcarViejaSiQuedoEnError` la dejó vieja); (c) saltar a «Clases en vivo» de otra clase y volver (la vista va con `key={claseId}`); (d) atrás y adelante del historial. En cada uno, `GET` de la primera página sin `cursor` y la lista vuelve sin T-18.
2. **T-34, `SESION_MODIFICADA`** («Revisa los datos y vuelve a guardar.»): (a) volver a guardar después de la recarga (`PUT` con la `version` nueva; 200; el formulario se cierra); (b) «Cancelar» y volver a abrir «Editar» (abre con los datos de la recarga; T-34 no está); (c) ir a otra sección y volver (el formulario ya no está; la lista se pidió otra vez); (d) pulsar «Clases en vivo» estando en la página (la lista no se vuelve a pedir si está fresca; el formulario sigue con T-34 hasta (a)).
3. **T-39, la recarga tras el conflicto falló** («Revisa tu conexión e inténtalo de nuevo.»): (a) repetir «Guardar cambios» (pide la lista, no el `PUT`; al llegar, valores nuevos y sin T-39); (b) pulsar «Clases en vivo» estando en la página (la lista en error se vuelve a pedir; al llegar, igual); (c) ir a otra sección y volver.
4. **T-30 y T-32** («Inténtalo en unos minutos.», «Inténtalo de nuevo en unos minutos.») y **T-29** («No pudimos abrir el aula. Inténtalo de nuevo.»): (a) repetir «Entrar» o «Iniciar» en la misma fila (otro `POST …/entrada`; nunca una entrada guardada); (b) ir a otra sección, volver y pulsar «Entrar»; (c) pulsar «Clases en vivo» estando en la página y pulsar «Entrar». En cada uno, con éxito, la pestaña nueva recibe el enlace y no hay aviso. «Próximas clases en vivo» del inicio suma su camino en 01g1.
5. **T-10, la nota del aula vacía** («vuelve a pulsar «Iniciar»»): pulsar «Iniciar» otra vez en la misma fila después de una primera entrada asentada pide otra entrada.
6. **T-27 y T-28** («Inténtalo de nuevo.» al guardar o cancelar): repetir «Programar», «Iniciar ahora», «Guardar cambios» o «Sí, cancelar clase» (otra petición; con éxito, el mensaje desaparece).
7. **T-31** («Avisa a tu maestro.») pide una acción fuera de la interfaz: sin camino que probar; el caso afirma el texto (DH-04).

**Matriz de 01f** (la esperada; el primer resumen del programador la trae completa, con lo que se renueva, lo que se anuncia y a dónde va el foco, y el manager la contrasta antes del tester; manda sobre la fila de 01f de la "Matriz" general):

| Disparador | Reemplaza (R) | Redirige (D) | 409 / 404 | 5xx o red | En vuelo a la vez | Vista desmontada |
|---|---|---|---|---|---|---|
| «Próximas» / «Anteriores», primera carga | el bloque de esa lista, T-16, sin aviso; la otra sigue; las cuatro combinaciones (una, otra, las dos, ninguna) | sin aviso | cursor: T-18 | igual que R | dos listas independientes | — |
| ídem, recarga con datos | otro `4xx`: la lista se reemplaza por su error, sin aviso | sin aviso | cursor: T-18, sin «Ver más» | conserva; un aviso T-17 por fallo, id único (uno aunque fallen las dos) | `cancelRefetch: false`: ninguna petición se duplica | sin aviso; al volver, una petición por lista vieja |
| «Ver más» | otro `4xx`: la lista se reemplaza por su error | sin aviso | cursor: T-18 | la lista se queda, un aviso T-17, el botón a la vista | `enEspera={isFetching}` | — |
| La vista se monta de nuevo con la lista conservada y su recarga en vuelo (K-01; pulsar «Clases en vivo», volver de «Avisos», la otra clase y vuelta, el historial) | — | — | — | la lista sigue a la vista, sin T-16, hasta la respuesta; si vuelve a fallar por red o `5xx`, se queda y un aviso T-17 | una sola recarga | — |
| Programar | — | sin aviso | `CLASE_ARCHIVADA`: aviso T-36 y solo lectura | `MensajeError` T-27 en el formulario | guarda con ref y caché de mutaciones: una petición | un aviso (error) o T-24 (éxito); no navega |
| «Iniciar ahora» | — | sin aviso; pestaña cerrada | ídem; en la entrada, los de «Entrar» | primer paso: como Programar; entrada: un aviso T-29; pestaña cerrada | ídem | la pestaña recibe el enlace; si falla, se cierra y un aviso |
| «Guardar cambios» | — | sin aviso | `SESION_MODIFICADA`: T-34 en el formulario, recarga y foco a «Título»; `SESION_YA_INICIADA`: aviso T-33, cierra, foco a «Iniciar»; `404`: aviso T-35, foco a vecina o `h3`; `CLASE_ARCHIVADA`: T-36 | `MensajeError` T-27 | una petición | un aviso; no navega |
| «Sí, cancelar clase» | — | sin aviso | `SESION_YA_INICIADA`: T-33; `404`: T-35; `CLASE_ARCHIVADA`: T-36 | un aviso T-28; la confirmación sigue | una petición | un aviso (error) o T-26 |
| «Entrar» / «Iniciar» | — | sin aviso; pestaña cerrada | `CLASE_EN_VIVO_NO_INICIADA` T-30; `SALA_LLENA` T-31; `404` T-35; `CLASE_ARCHIVADA` T-36; pestaña cerrada | `ENVIVO_NO_DISPONIBLE` T-32; otro T-29; pestaña cerrada | guarda con ref y caché de mutaciones por ruta: una petición | la pestaña recibe el enlace; si falla, se cierra y un aviso |

#### §E6.B.7. Textos nuevos de la interfaz, para aprobar en bloque
Tono de `DESIGN.md` §9 (tuteo, 24 h, verbo y objeto en los botones, qué pasó y qué hacer, sin emojis). Viven en `features/envivo/data.ts` (`TEXTOS_EN_VIVO`, `GENERICOS_POR_ACCION` y la traducción), salvo T-06, en `features/clases/data.ts`. **Ya aprobados** (no se votan): T-01, T-02 y T-04 (`shared/src/envivo.ts`, 01b), T-03, T-05 y T-30 a T-35 (los del servidor de 01b, copiados tal cual), T-36 (§7.32) y T-37 (`TEXTOS_DE_LA_CLASE.sinAcceso`). **Para aprobar:** el resto.

| Id | Dónde | Texto |
|---|---|---|
| T-01 | `ErrorDeCampo` de «Título» | Escribe el título de la clase en vivo |
| T-02 | `ErrorDeCampo` de «Fecha y hora» | Elige la fecha y la hora |
| T-03 | ídem (local y servidor) | La fecha y hora deben ser futuras. |
| T-04 | `ErrorDeCampo` de «Duración» | La duración debe ser de 15 a 300 minutos |
| T-05 | `ErrorDeCampo` de «Título» (servidor) | No puede tener más de 120 caracteres |
| T-06 | Enlace del encabezado de la clase (icono `Video`) | Clases en vivo |
| T-07 | `h2` de la página | Clases en vivo |
| T-08 | `h3` de la tarjeta | Programar clase en vivo |
| T-09 | Etiquetas y opciones | Título · Fecha y hora · Duración; opciones: 15 minutos · 30 minutos · 45 minutos · 1 hora · 1 hora 30 minutos · 2 horas · 2 horas 30 minutos · 3 horas · 4 horas · 5 horas (otra duración: «{n} minutos») |
| T-10 | Nota bajo el `h2` (maestro y admin, clase activa) | Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar». |
| T-11 | Botones del formulario | Programar · Iniciar ahora · Guardar cambios · Cancelar |
| T-12 | `h3` de las listas | Próximas · Anteriores |
| T-13 | Vacío de «Próximas» | No hay clases en vivo programadas. |
| T-14 | Vacío de «Anteriores» | Aún no hay clases en vivo anteriores. |
| T-15 | Cargando (cada lista) | Cargando las clases en vivo… |
| T-16 | Primera carga fallida (cada lista; K-02) | No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo. |
| T-17 | Aviso de recarga fallida con datos | No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos. |
| T-18 | Cursor vencido (reemplaza la lista) | Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas. |
| T-19 | «Ver más» | Ver más clases próximas · Ver más clases anteriores |
| T-20 | Fila | «{fecha larga con año}, {HH:mm} · {duración}» (por ejemplo, «martes 2 de diciembre de 2026, 18:00 · 1 hora»); insignia «En vivo hoy · {HH:mm}» |
| T-21 | Botones de entrada (nombre oculto tras el visible) | Entrar (oculto: «a {título}») · Iniciar (oculto: «{título}») |
| T-22 | Botones de la fila (nombre oculto tras el visible) | Editar (oculto: «{título}») · Cancelar clase (oculto: «{título}») |
| T-23 | Confirmación en línea | Nadie podrá entrar a esta clase en vivo y saldrá de la lista. · Sí, cancelar clase · No cancelar |
| T-24 | Éxito al programar | Clase en vivo programada. |
| T-25 | Éxito al editar | Cambios guardados. |
| T-26 | Éxito al cancelar | Clase en vivo cancelada. |
| T-27 | Genérico al guardar (programar, iniciar ahora, editar) | No pudimos guardar la clase en vivo. Inténtalo de nuevo. |
| T-28 | Genérico al cancelar | No pudimos cancelar la clase en vivo. Inténtalo de nuevo. |
| T-29 | Genérico al entrar | No pudimos abrir el aula. Inténtalo de nuevo. |
| T-30 | `CLASE_EN_VIVO_NO_INICIADA` | Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos. |
| T-31 | `SALA_LLENA` | La clase en vivo está llena. Avisa a tu maestro. |
| T-32 | `ENVIVO_NO_DISPONIBLE` | Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos. |
| T-33 | `SESION_YA_INICIADA` | Esta clase en vivo ya se impartió: no se puede cambiar ni cancelar. |
| T-34 | `SESION_MODIFICADA` | Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar. |
| T-35 | `SESION_NO_ENCONTRADA` | Esa clase en vivo ya no existe. |
| T-36 | `CLASE_ARCHIVADA` | Esta clase está archivada: solo se puede consultar. |
| T-37 | `SIN_ACCESO_A_LA_CLASE` | No tienes acceso a esta clase. |
| T-38 | `ROL_NO_PERMITIDO` | No tienes permiso para hacer esto. |
| T-39 | Recarga fallida tras `SESION_MODIFICADA` | No pudimos cargar la clase en vivo actual. Revisa tu conexión e inténtalo de nuevo. |

Dos notas para el humano al aprobar: «No cancelar» (T-23) se aparta del «Cancelar» de §7.14 para no poner «Cancelar» junto a «Cancelar clase»; y T-10 no da una cifra porque no se midió (S-1F6).

#### §E6.B.8. `docs/DESIGN.md`: §7.35 (primera parte) y las remisiones, literal
**Patrón nuevo:** la página «Clases en vivo» (tarjeta de programar, dos listas por momento y la entrada en pestaña nueva). La insignia de evento ya está en §7.8: 01f es su primer uso, no un patrón nuevo. Lo transcribe el orquestador tal cual, con la autorización del humano, al aprobar los textos; si el humano cambia un texto de §E6.B.7, se cambia igual aquí. El manager lo verifica en la revisión final (`AGENTS.md`, "Reglas del equipo").

**(1) Nueva sección, después de §7.34 y antes de "## 8. Densidad por rol":**

> ### 7.35 Clases en vivo (propuesta (ENVIVO-01))
>
> Una clase en vivo se da en el aula de BigBlueButton, que se abre en una pestaña nueva. La plataforma la programa, la lista y firma la entrada de cada persona.
> - **La página «Clases en vivo» de una clase (ENVIVO-01f):** `EnVivoView` (`features/envivo/en-vivo-view.tsx`), en `…/clases/:claseId/en-vivo` de las tres perspectivas, bajo el encabezado de la clase y sin sección activa (§7.16). Se llega por el enlace «Clases en vivo» del encabezado. Arriba, una `Card` con el `h2` «Clases en vivo» y, para el maestro y el administrador en una clase activa, la nota «Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».» (`--text-small`, `--muted-foreground`).
> - **Programar (maestro y administrador):** una `Card` con el `h3` «Programar clase en vivo», los campos «Título», «Fecha y hora» (el control de fecha y hora del navegador, en la hora local) y «Duración» (`NativeSelect`, de 15 minutos a 5 horas, 1 hora por omisión), y debajo «Programar» (`primary`, la acción principal de la página) e «Iniciar ahora» (`outline`), que crea la clase en vivo con la hora actual y abre el aula. El error de un campo va en `ErrorDeCampo`; cualquier otro, en un `MensajeError` dentro de la tarjeta. Un solo mensaje a la vez.
> - **Las listas:** dos `Card`, «Próximas» (de la más cercana a la más lejana; la que está en curso sigue aquí hasta su hora de fin) y «Anteriores» (de la más reciente a la más antigua), cada una con su `h3` y una lista con divisores de 1 px en `--border` (§7.25), de 20 en 20 con «Ver más clases próximas» o «Ver más clases anteriores» (`outline`, `enEspera={isFetching}`, foco de `useFocoAlCargarMas`). Cada fila lleva el título en `h4`; la fecha larga con año, la hora en 24 h y la duración («martes 2 de diciembre de 2026, 18:00 · 1 hora») en `--text-small` y `--muted-foreground`; y, si es hoy, la insignia de evento de §7.8 («En vivo hoy · 18:00»). Los controles van a la derecha y, a 360 px, debajo. En «Próximas»: «Entrar» (alumno) o «Iniciar» (maestro y administrador), `outline` y `size="sm"`, con el título oculto en su nombre; y, mientras nadie la ha abierto, «Editar» y «Cancelar clase» (`ghost`, `sm`). En «Anteriores» no hay «Entrar» ni «Iniciar»; una que nunca se abrió conserva solo «Cancelar clase». Vacíos: «No hay clases en vivo programadas.» y «Aún no hay clases en vivo anteriores.».
> - **Editar:** en la misma fila, el formulario de programar con los datos de la clase en vivo, «Guardar cambios» (`outline`) y «Cancelar» (`ghost`); una fila a la vez. Si otra persona la cambió, el formulario dice «Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.», trae los datos nuevos y lleva el foco a «Título».
> - **Cancelar clase:** la confirmación en línea de §7.14 con «Nadie podrá entrar a esta clase en vivo y saldrá de la lista.», «Sí, cancelar clase» (`destructive`, `enEspera`) y «No cancelar» (`outline`, en lugar de «Cancelar», para no repetir el verbo de la acción). Al pedirla, el foco va a «No cancelar».
> - **«Entrar» (`BotonEntrar`, `components/en-vivo/boton-entrar.tsx`, compartido):** abre una pestaña nueva en el mismo clic y la lleva al aula cuando la plataforma firma la entrada. Si la entrada falla, cierra la pestaña y avisa una vez con el motivo («Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.», «La clase en vivo está llena. Avisa a tu maestro.»). Si el navegador bloquea la pestaña, va al aula en la misma. El enlace del aula nunca se muestra.
> - **Foco:** al cancelar, va al mismo control de la fila vecina, a la vecina o al `h3` de su lista; si la clase en vivo se abre y pierde «Editar» y «Cancelar clase», a su «Iniciar»; si la clase pasa a archivada, §7.32. Nunca a `<body>`.
> - **Errores:** la primera carga fallida de una lista dice «No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.» en su tarjeta, sin aviso, y la otra lista sigue; vuelve a pedirse al pulsar «Clases en vivo» o al volver a la página. Una recarga o un «Ver más» fallidos por la red o el servidor conservan lo que se ve y avisan una vez «No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos.»; otro error reemplaza la lista por su mensaje. Si el cursor ya no sirve, la lista dice «Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.», sin «Ver más».
> - **Clase archivada:** las dos listas se leen, sin la tarjeta de programar, la nota ni ningún control (§7.32).

**(2) §7.16, viñeta "Encabezado", al final** (después de «… y de vuelta a "Regenerar código" al cancelar.»), se agrega: « **Desde ENVIVO-01 (propuesta):** en las tres perspectivas, también en una clase archivada, el enlace «Clases en vivo» (tamaño `enlace`, icono `Video`), antes de "Editar clase" (§7.35).»

**(3) §7.16, viñeta "Secciones (propuesta (DOCS-04)…)",** el texto «las entregas de una tarea y "Editar clase"; "Editar recurso"» pasa a «las entregas de una tarea, "Editar clase" y "Clases en vivo" (§7.35, ENVIVO-01); "Editar recurso"».

**(4) §7.8, viñeta "Insignia de evento",** al final de «… ("En vivo hoy · 18:00").» se agrega: « La pinta la variante `evento` de `Badge` (ENVIVO-01f, §7.35).»

#### §E6.B.9. Pruebas requeridas de 01f (`VIVO-1F01` a `VIVO-1F28`)
Con `rutas` de `app/router` y la configuración de `QueryClient` de `app/providers.tsx` en toda prueba de vista; `fetch` falso (ninguna llama a la API ni al proveedor); `window.open` falso que devuelve una pestaña falsa (`opener`, `location.replace`, `close` espiados) o `null`; reloj fijo en toda prueba que construya fechas o compare «En vivo hoy». Cada caso con al menos una aserción y sin `return` temprano.
- **VIVO-1F01** (`en-vivo-01f.test.tsx`) La ruta `en-vivo` en las tres perspectivas monta la página bajo `ClaseLayout`, con el `h1` de la clase y el `h2` «Clases en vivo»; ninguna sección lleva `aria-current`. El enlace «Clases en vivo» del encabezado está en las tres (también en una archivada, para maestro y admin) y lleva a `{base}/en-vivo`; pulsarlo navega sin pedir nada más que las dos listas.
- **VIVO-1F02** (ídem) Estados de cada lista: error → cargando → vacío → datos, con T-13 a T-16; las cuatro combinaciones de la primera carga (falla «Próximas», falla «Anteriores», fallan las dos, ninguna), cada una con su bloque y sin aviso.
- **VIVO-1F03** (ídem) Alumno: sin la tarjeta de programar ni la nota T-10; «Entrar» en cada fila de «Próximas»; «Anteriores» sin controles (DH-20 a); nunca «Editar», «Cancelar clase» ni «Iniciar»; ninguna `version` en el DOM.
- **VIVO-1F04** (ídem) Maestro y admin: la tarjeta con «Programar» como única `primary` de la página; «Iniciar» `outline` en «Próximas»; «Editar» solo en «Próximas» y con `puedeGestionar`; «Cancelar clase» en las dos listas con `puedeGestionar` (O-23); una abierta, sin los dos; la nota T-10.
- **VIVO-1F05** (ídem) Clase archivada (maestro y admin): las listas se leen; sin tarjeta, nota, «Iniciar», «Editar» ni «Cancelar clase»; nada `disabled`. Alumno en `…/en-vivo` de una archivada: termina en su clase anterior con `replace`, sin pedir las listas (como ADM-1D208).
- **VIVO-1F06** (`lib-01f.test.ts` y `en-vivo-01f.test.tsx`) La insignia «En vivo hoy · HH:MM» con reloj fijo: hoy sí; mañana y ayer no; a las 23:59 y a las 00:00 locales; nunca en «Anteriores». `textoDeFechaDeLaSesion` en 24 h con año; `textoDeDuracion` para cada opción y para una que no está.
- **VIVO-1F07** (`formulario-sesion-01f.test.tsx`) Programar: el cuerpo es `{ titulo, inicio, duracionMinutos }` con `inicio` en UTC ISO 8601 de la hora local escrita; con éxito, las dos listas y «Próximas» se marcan viejas (las activas se piden una vez), T-24, el formulario se vacía y el foco sigue en «Programar». Validación local sin petición: título vacío, de solo espacios o de invisibles (T-01), sin fecha (T-02), fecha pasada (T-03, con `ahora` fijo).
- **VIVO-1F08** (ídem) «Iniciar ahora»: `window.open` se llama antes del primer `fetch`; el primer `POST` lleva `inicio: null`; el segundo es `POST …/{id}/entrada`; la pestaña recibe el enlace con `location.replace` y `opener` es `null`; sin título, ninguna pestaña; si falla el primer paso, la pestaña se cierra y el error va al formulario; si falla la entrada, la pestaña se cierra, hay un aviso y la clase en vivo aparece en «Próximas».
- **VIVO-1F09** (ídem) Editar: abre con los valores de la fila (fecha local) y el foco en «Título»; `PUT` con la `version`; con éxito, T-25, se cierra y el foco va a «Editar» de esa fila; «Cancelar» cierra sin pedir nada y devuelve el foco a «Editar»; abrir «Editar» en otra fila cierra la primera.
- **VIVO-1F10** (ídem) `409 SESION_MODIFICADA`: T-34 en el formulario, la lista se pide una vez, los valores se reemplazan por los nuevos y el foco va a «Título»; volver a guardar manda la `version` nueva. Si la recarga falla: T-39, y «Guardar cambios» pide la lista sin `PUT`.
- **VIVO-1F11** (`filas-01f.test.tsx`) `409 SESION_YA_INICIADA` al guardar y al cancelar: un aviso T-33, la lista se pide, el formulario o la confirmación se cierran y el foco va a «Iniciar» de la fila.
- **VIVO-1F12** (ídem) `404 SESION_NO_ENCONTRADA` al guardar, cancelar, entrar e iniciar: un aviso T-35, la fila sale y el foco va al mismo control de la vecina, a la vecina o al `h3`.
- **VIVO-1F13** (ídem) Cancelar: la confirmación con T-23; el foco va a «No cancelar»; «No cancelar» devuelve el foco a «Cancelar clase»; «Sí, cancelar clase» manda `DELETE`, T-26, la fila sale y el foco va al «Cancelar clase» de la siguiente, de la anterior si era la última, o al `h3`; con red caída, un aviso T-28 y la confirmación sigue.
- **VIVO-1F14** (ídem) `409 CLASE_ARCHIVADA` en programar, «Iniciar ahora», guardar, cancelar y entrar: un aviso T-36, una sola petición del detalle de la clase, la página pasa a solo lectura y el foco va al control vecino o al `h1`; un efecto que llega después no mueve el foco.
- **VIVO-1F15** (`formulario-sesion-01f.test.tsx`, `filas-01f.test.tsx` y `entrar-01f.test.tsx`) Doble clic en «Programar», «Iniciar ahora», «Guardar cambios», «Sí, cancelar clase», «Entrar» e «Iniciar» ⇒ una petición cada uno; para «Programar», «Iniciar ahora» y «Entrar», también con el control montado de nuevo mientras la primera vuela (la caché de mutaciones). Cada guarda se comprueba quitándola (mutación real, restaurada): sin ella, dos peticiones.
- **VIVO-1F16** (`filas-01f.test.tsx` y `entrar-01f.test.tsx`) Vista desmontada (se navega a «Avisos» con la petición en vuelo): guardar, programar y cancelar dan un aviso (el error o el éxito) y no navegan ni mueven el foco; «Entrar» lleva la pestaña al aula y, si falla, la cierra y da un aviso; una recarga fallida no avisa.
- **VIVO-1F17** (`en-vivo-01f.test.tsx`) Recarga con datos: si falla una lista o las dos, un solo aviso T-17 (mismo id) y las listas se conservan; montar con un fallo ya ocurrido no avisa; en A → B → A (otra clase y vuelta), la memoria del aviso empieza de cero.
- **VIVO-1F18** (ídem) «Ver más» de cada lista: pide con `cursor` y `cursorInicio` de la última página; `enEspera` mientras vuela; el foco a la primera fila nueva; si falla por red o `5xx`, la lista se queda, un aviso y el botón a la vista; con el cursor vencido, T-18 sin «Ver más»; con un `403` o un `404`, la lista se reemplaza por su error; una fila repetida entre páginas aparece una vez.
- **VIVO-1F19** (`filas-01f.test.tsx`) Con dos páginas de «Próximas» cargadas, programar una clase en vivo que cae en la primera: la recarga pide las dos páginas y la nueva aparece una sola vez, en su lugar.
- **VIVO-1F20** (`entrar-01f.test.tsx`) El alumno restringido (`403 ACCESO_RESTRINGIDO` en la lista o en «Entrar»): sin aviso, la pestaña se cierra y `apiClient` lo lleva a la pantalla de acceso restringido. Lo mismo con `CAMBIO_DE_CONTRASENA_REQUERIDO`.
- **VIVO-1F21** (ídem) `BotonEntrar`: con `window.open` → `null`, `window.location.assign` recibe el enlace y no hay aviso; el enlace nunca aparece en el DOM, en un `toast` ni en `console` (espías), ni en la caché de mutaciones después de asentarse; `CLASE_EN_VIVO_NO_INICIADA`, `SALA_LLENA`, `ENVIVO_NO_DISPONIBLE` y la red caída: un aviso cada uno (T-30, T-31, T-32, T-29) y la pestaña cerrada; `mensajeDeError` en `null`: sin aviso.
- **VIVO-1F22** (`formulario-sesion-01f.test.tsx`) `VALIDACION` fuera de contrato, (i) a (v) de §E6.B.6, en programar, «Iniciar ahora» y editar.
- **VIVO-1F23** (`lib-01f.test.ts`) La traducción: `mensajeDeErrorEnVivo` (tres acciones), `mensajeDeConsultaEnVivo` y `mensajeDeEntradaEnVivo` recorren `ENTRADAS_FUERA_DE_CONTRATO`; cada código de la tabla da su texto fijo, aunque el servidor mande otro; `mensajeDeEntradaEnVivo` da `null` solo ante los tres códigos que redirigen; `erroresDelFormularioDeSesion` solo marca los tres campos pintados. `fechaLocalAIso` e `isoAFechaLocal` desde `@/lib/fecha-local` y desde `features/tareas/lib` son la misma función.
- **VIVO-1F24** (`caminos-01f.test.tsx`) Las frases de recuperación de §E6.B.6, un caso por camino, desde la 0 (T-16, K-02) hasta la 7.
- **VIVO-1F25** (`en-vivo-01f.test.tsx`) Lo abierto es de la clase: con la edición o la confirmación abiertas en la clase A, ir a «Clases en vivo» de la clase B las cierra; al volver a A, siguen cerradas.
- **VIVO-1F26** (ídem) Administrador: en `/admin/clases/:id/en-vivo`, cada botón, enlace y encabezado está dentro de un solo contexto con `data-material="opaco"` y `data-densidad="densa"` (como `clases-admin-02c-r1.ataque.test.tsx:444-478`).
- **VIVO-1F27** (`estatico-01f.test.ts`) `features/envivo` y `components/en-vivo`: tipos solo en `types.ts` (los componentes, solo sus Props); textos solo en `data.ts` (ningún texto suelto en JSX ni en atributos de texto); sin `fetch(`, `console.`, `?? []`, `disabled`, vidrio, valores arbitrarios ni colores sueltos; `components/en-vivo` no importa de `features/`; ningún archivo de producción nombra `url` en un `toast`, un `title` ni un `aria-`; nadie fuera de `components/en-vivo/lib.ts` llama a `window.open(`; ningún archivo de 01f lee `isFetchingNextPage` (K-03).
- **VIVO-1F28** (`caminos-01f.test.tsx` y `lib-01f.test.ts`; K-01) La lista conservada y la vista montada de nuevo. En `lib-01f.test.ts`, `estadoDeLaListaDeSesiones` por cada combinación: sin datos con error; con datos y cursor vencido; con datos y red caída, `500`, `502`, `503`; con datos y `403`, `404`, `409`, `429`. En `caminos-01f.test.tsx`, con «Próximas» conservada tras un «Ver más» fallido por red: por cada camino (pulsar «Clases en vivo» estando en la página, ir a «Avisos» y volver antes de 30 s, saltar a la misma página de otra clase y volver, atrás y adelante), con la recarga retenida en vuelo, la lista sigue a la vista y T-16 no aparece; al soltarla con éxito, la lista es la nueva; al soltarla con otro fallo de red, la lista se queda y hay **un** aviso T-17; al soltarla con un `403`, la lista se reemplaza por su error. Lo mismo con una recarga fallida (no un «Ver más») como origen.

#### §E6.B.10. La comprobación humana que habilita 01f
La de ENVIVO tiene máximo 7 puntos y 10 minutos (§E1.9), aparte de la de FORO-01; con DH-19 (a), sus puntos 1 a 6 se revisan al cerrar 01h y el 7 con la segunda parte al cerrar 01i (K-05). Con 01f quedan listos: el **punto 1** (maestro: «Clases en vivo» › «Iniciar ahora» abre el aula en una pestaña, como moderador), el **punto 3** (alumno: «Entrar» de una clase en vivo no iniciada dice T-30 y no abre el aula; desde la página «Clases en vivo»), el **punto 5** (el maestro cierra la sala) y la mitad del **punto 4** (la página a 360 px). El **punto 2** (el alumno entra desde «Próximas clases en vivo») y la otra mitad del 4 esperan a 01g1; el **punto 6**, a 01h; el **punto 7** y la segunda parte, a 01i y 01g2 (en espera). Mientras 01g1 no exista, el punto 2 se puede hacer desde la página «Clases en vivo»; no cambia el número de puntos. Nada de 01f abre un navegador: la comprobación la hace el humano.

#### §E6.B.11. Lo que 01f deja para 01g1, 01g2 y 01h
- **01g1 («Próximas clases en vivo») (Enmienda 7: manda §E7; la traducción usa textos compartidos en `components/en-vivo/data.ts` y no se suma la invalidación al archivar y restaurar, §E7.3 (3)):** usa `BotonEntrar` y `useEntrarAlAula` de `components/en-vivo/` y la clave `CLAVE_PROXIMAS` de `services/envivoService.ts` (01f ya la marca vieja al programar, editar y cancelar); su traducción de la entrada va en `features/clases` (no importa de `features/envivo`), con los mismos textos T-29 a T-37; suma el camino «Entrar desde Próximas» a las frases 4 de §E6.B.6; suma la invalidación de `CLAVE_PROXIMAS` al archivar y restaurar una clase (`features/clases/hooks.ts`); y la otra mitad de los puntos 2 y 4.
- **01g2 (bloque «Grabaciones» de Recursos, en espera):** la nota «Las grabaciones de esta clase están en Recursos.» al final de la página de 01f (§E6.1), con su enlace; y §7.35 su parte.
- **01h (salas del admin) (Enmienda 8: manda §E8; formulario propio, no `FormularioSesion`):** `BotonEntrar` con la ruta de la sala y los textos de la sala (los de `TEXTOS[sala]` de `core/envivo/entrada.ts` y `sesiones.ts`); reutiliza el formulario solo si su enmienda de arranque lo decide (las salas suman invitados); §7.35 su parte y la remisión de §7.4.
- **Al cierre de ENVIVO (§E1.10):** `CLAUDE.md`, "Ubicaciones compartidas" (`components/en-vivo/`, `services/envivoService.ts`, `lib/fecha-local.ts`) y la fila del módulo `envivo`.

#### §E6.B.12. Riesgos nuevos y pasos de 01f
- **R-22. «Entrar» después de que el aula terminó:** el alumno lee T-30 («todavía no inicia»), que es falso para una clase que ya terminó. El servidor no distingue los dos casos (§E3.1). Mitigación en 01f: DH-20 (a) quita «Entrar» de «Anteriores». Lo que queda (una clase en curso cuyo maestro cerró el aula antes de la hora de fin) se registra como conducta conocida; cambiarla es del backend y no entra en ENVIVO-01 sin decisión del humano.
- **R-23. `window.open` en navegadores que bloquean:** cubierto por la vuelta en la misma pestaña (DH-01); la persona sale de la plataforma y vuelve con el botón Atrás.

**Pasos (01f):**
1. El orquestador confirma con el humano la aprobación en bloque de §E6.B.7 (con DH-20) y transcribe §E6.B.8 en `docs/DESIGN.md` con su autorización.
2. Programador: `lib/fecha-local.ts` y la reexportación de `features/tareas/lib.ts`; corre `npx vitest run src/features/tareas/lib.test.ts src/features/tareas/editar-tarea-view.test.tsx src/features/tareas/tareas-01d-r1.ataque.test.tsx`.
3. `services/envivoService.ts`; `components/ui/badge.tsx` (variante `evento`).
4. `components/en-vivo/` (`lib.ts`, `hooks.ts`, `boton-entrar.tsx`) y `entrar-01f.test.tsx`.
5. `features/envivo/` (`types.ts`, `data.ts`, `lib.ts` y `lib-01f.test.ts`; `hooks.ts`; los tres componentes; `en-vivo-view.tsx`).
6. `app/router.tsx`, `features/clases/data.ts` y `encabezado-clase.tsx`.
7. Las pruebas de vista (`en-vivo-01f`, `formulario-sesion-01f`, `filas-01f`, `caminos-01f`, `estatico-01f`).
8. `npm run lint` y `npx vitest run src/features/envivo src/components/en-vivo src/features/clases src/features/tareas src/app` en `frontend/` (antes, la pregunta de "Trabajo en paralelo"); el resumen verificable con la matriz de §E6.B.6.
9. Tester: ronda 0 (C-23, C-24, C-25 y C-26) y ronda 0 bis (C-22 con la cifra del código), luego ataques. Manager: verificación con la suite completa del frontend y `build`. Commit de 01f.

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
- **01e, pregunta para el humano al arrancarla** **(Enmienda de arranque de 01e, 2026-12-01: es DH-39, §E-01e.2 y §E-01e.9)**: qué reparte `copiarReferenciasDeOrigen` cuando una clase que recibió grabaciones por un vínculo ya quitado pasa después a ser origen de otra. **Ya está fijado en el plan, aunque implícito:** §D-4 ("Vincular") dice que el `INSERT … SELECT` toma `FROM grabaciones_de_clase WHERE clase_id = origen`, es decir, **todo lo que la clase muestra** (también lo que recibió antes), y §E2.3 lo limita a grabaciones `lista`; DH-12 (a), aprobada, dice «recibe también las grabaciones que ya existían». Se le llevará al humano al arrancar 01e como confirmación, con la alternativa (solo lo grabado en las sesiones propias del origen). **Matiz (verificación de la Enmienda 4):** `copiarReferenciasDeOrigen` copia lo que el origen muestra **en el momento de vincular, una sola vez**. Si ese origen recibió antes grabaciones de una primera clase por un vínculo que ya se quitó, esas pasan a la nueva vinculada en ese momento, pero **las grabaciones nuevas de aquella primera clase ya no llegan**, porque ese vínculo ya no existe. El reparto no es "de un solo nivel" por regla: es "lo que el origen muestra al vincular".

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
**(Decisión del humano, 2026-11-24: con el plan B de §E6.8 c), las rutas y la copia de referencias admitirán también `pendiente` como provisional; lo fija la enmienda de arranque de 01d. La lápida no cambia.)**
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
- **DH-11 · La copia que queda en el proveedor.** **(Decisión del humano, 2026-11-24: la reemplaza la decisión b) de §E6.8: la copia del proveedor se conserva 30 días después de copiar y verificar el MP4, y luego el worker la borra; si nuestra copia falla, no se borra nada.)** **(a) Recomendada: después de copiar el video y comprobar su tamaño en nuestro almacén, se borra del proveedor.** Tu regla "nada se borra automáticamente" se refiere a **nuestra** copia, que nunca se borra sola. Sin esto, el espacio del proveedor se llena (el plan gratuito tiene 100 MB). Confírmalo. (b) Se conserva en el proveedor y se borra a mano en su panel.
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
| DH-11 | Tras copiarla, la grabación se borra del proveedor **(Decisión del humano, 2026-11-24: reemplazada por §E6.8 b), a los 30 días)** | (a) | 01d |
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

**DH-11 · La copia que queda en el proveedor.** **(Decisión del humano, 2026-11-24: reemplazada por §E6.8 b).)**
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
**(Enmienda 6: resultado del 2026-11-24: la comprobación 1 cumplida (2026-11-18), la 2 **pasa** y la 3 **no pasa** (el proveedor solo da `presentation`, sin MP4): PARADA. El humano pregunta al proveedor (§E6.5); las salidas, en §E6.4; la grabación de prueba, §E6.6.)**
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
**(Enmienda de arranque de 01d, 2026-11-30: la ruta 14 pasa a `POST /clases/:claseId/grabaciones/:grabacionId/reproduccion`, sin cuerpo, y responde cómo reproducirla; las rutas 16 y 18 van con la copia (DH-27); manda §E-01d.)**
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
- **(Enmienda de arranque de 01e, 2026-12-01: las rutas 19 a 21, su cadena, sus esquemas y los códigos `VINCULO_A_SI_MISMA` y `VINCULO_NO_ENCONTRADO`, nuevos, los fija §E-01e.1.)**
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
- **(Enmienda de arranque de 01d, 2026-11-30: el registro deja la grabación `pendiente` con sus referencias desde el principio, y la copia solo se encola con la fuente del video disponible; manda §E-01d.1.)** **Registrar grabaciones (sondeo, y en DEPLOY el aviso):** `registrarGrabaciones(lista)` en `adapters/db`: una transacción, `createMany … skipDuplicates` por `record_id` (de las que tengan sesión nuestra; las demás se ignoran), y `encolarVarios(COLA_GRABACION_LISTA, …)` con el id de cada grabación nueva como id del trabajo. Idempotente: otro sondeo con la misma lista no crea nada.
- **`GRABACION_LISTA` (worker):** lee la grabación (si no existe o ya está `lista`, termina) → copia el video (PB-1) → `enTransaccion`: toma la grabación `FOR UPDATE` (si ya no existe: después de la transacción borra el objeto copiado y termina), toma la clase de su sesión `FOR SHARE` (si la sesión o la clase ya no existen, la grabación queda `lista` sin referencias; solo la ve el admin), marca `lista` con su tamaño y duración, inserta las referencias de la clase y de sus vinculadas con **un** `INSERT … SELECT` (`ON CONFLICT DO NOTHING`), y encola `BORRAR_GRABACION_DEL_PROVEEDOR` (DH-11). La cola de fallidos (`GRABACION_LISTA_FALLIDO`) marca `fallida` si sigue `pendiente` y lo registra en `warn` (RNF-09).
- **(Enmienda de arranque de 01e, 2026-12-01: vincular, quitar, el reparto al vincular (DH-39), la carrera con el registro y el borrado con grabaciones los fijan §E-01e.1 a §E-01e.4; el borrado deja lápidas y no borra nada del proveedor; las copias de recursos pasan a 01e2.)** **Vincular (01e):** `enTransaccion` → `bloquearClase(origen)` y `bloquearClase(vinculada)` en orden de id (sin interbloqueos) → lee las dos, el vínculo actual de cada una y si la vinculada es origen de alguna → `core/envivo/vinculos.ts` decide → `upsert` del vínculo → **un** `INSERT INTO grabaciones_de_clase … SELECT … FROM grabaciones_de_clase WHERE clase_id = origen ON CONFLICT DO NOTHING` (DH-12). El `FOR SHARE` de `GRABACION_LISTA` sobre la clase de origen choca con el `FOR NO KEY UPDATE` de `bloquearClase`: una grabación que se vuelve lista mientras se vincula llega a la vinculada por una de las dos vías, nunca por ninguna.
- **Borrado definitivo (01e, DH-10):** dentro de la transacción de `borrarClaseDefinitivamente`, después de leer las claves de los archivos: lee las grabaciones de la clase que ninguna otra clase muestra (una consulta) y las `pendiente`/`fallida` de sus sesiones; las borra (`deleteMany`, sus referencias caen en cascada); suma sus `clave_objeto` a `BORRAR_OBJETOS`; cancela los `CLASE_POR_COMENZAR` de sus sesiones con `cancelarVarios` (la cola llega como parámetro, como los recordatorios). El conteo usa las mismas dos consultas en su instantánea única.
- **(Enmienda de arranque de 01e2, 2026-12-01: manda §E-01e2.2 a §E-01e2.5. La transacción toma primero el origen y sus vinculadas (`FOR SHARE`, en orden de `id`), relee y reintenta; copia solo a las vinculadas activas de la relectura; el callback recibe las copias como segundo argumento.)** **Copias de recursos (01e, PB-2 a):** dentro de la transacción de publicar un material del bloque de aprendizaje (la que ya existe en `adapters/db`), después de confirmar los adjuntos: lee las vinculadas de la clase (una consulta), crea las publicaciones copia y las filas de `archivos` con `copia_de` (un `createMany` por tabla), y llama al callback del handler, que encola `COPIAR_OBJETOS` y `MATERIAL_CREADO` de cada copia con `encolarVarios`.

### §D-5. Frontend: vistas, rutas y claves
- **"Clases en vivo" de la clase** (01f; `features/envivo/en-vivo-view.tsx`), ruta `…/clases/:claseId/en-vivo` en las tres perspectivas, bajo `ClaseLayout` (no es una sección: ninguna queda activa; §7.16). Se llega por el enlace «Clases en vivo» del encabezado de la clase (`EncabezadoClase`, tamaño `enlace`, icono `Video`). Contenido: `h2` «Clases en vivo»; para maestro y admin, `Card` «Programar clase en vivo» (título, fecha, hora, duración; «Programar», `primary`, la acción principal) y «Iniciar ahora» (`outline`); dos listas, «Próximas» (ascendente) y «Anteriores» (descendente), de 20 en 20 con «Ver más». Cada fila: título, fecha y hora local, duración, la insignia de evento de §7.8 «En vivo hoy · 18:00» si es hoy, y «Entrar» (alumno) o «Iniciar» (moderador; `primary` solo si no hay formulario, si no `outline`), «Editar» (en línea, el mismo formulario) y «Cancelar clase» (confirmación en línea §7.14, «Sí, cancelar clase») mientras no se haya abierto. Nota final: «Las grabaciones de esta clase están en Recursos.» con enlace. En una archivada, sin controles de escritura (§7.32).
- **«Entrar»** (`components/en-vivo/`, compartido): abre la pestaña en el clic (DH-01), con la guarda síncrona y `enEspera`; los errores se avisan con un solo `toast` traducido.
- **(Enmienda de arranque de 01g2, 2026-11-30: manda §E-01g2; el bloque son tres componentes, `bloque-de-grabaciones.tsx`, `fila-de-grabacion.tsx` y `reproductor-de-grabacion.tsx`; «Ver grabación» se vuelve «Ocultar grabación»; «Descargar» llega con el adaptador del MP4, DH-34.)** **(Enmienda de arranque de 01d, 2026-11-30: el reproductor es el `iframe` del proveedor mientras no hay copia, con el aviso y «Abrir en otra pestaña» siempre a la vista, y `<video>` cuando la API diga `tipo: "video"`; §E-01d.4.)** **Bloque "Grabaciones" de Recursos** (01g; `features/clases/components/bloque-de-grabaciones.tsx`), tercera `section` con `h2` «Grabaciones», de 20 en 20, con «Ver grabación» (despliega el reproductor en la fila: `<video controls preload="metadata">`, con renovación de la URL al vencer, DH-09) y «Descargar». Vacío: «Aún no hay grabaciones de esta clase.».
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
- **El aviso de grabación lista (DEPLOY)** **(Decisión del humano, 2026-11-25: mejora futura; nada depende de él y DEPLOY no lo conecta; §E8.9):** `verificarAvisoDeGrabacion` exige HS256 con `BBB_SECRET`, `meeting_id` y `record_id` de texto, y rechaza otro algoritmo (`alg: none` incluido); queda probada en 01a.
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
| `BORRAR_GRABACION_DEL_PROVEEDOR` | `GRABACION_LISTA` al terminar (DH-11) **(Decisión del humano, 2026-11-24: diferido a 30 días tras la copia verificada; §E6.8 b) y punto 1)** | 3 reintentos, 7 días, su fallida (`warn`) | `deleteRecordings` |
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

**(Enmienda 6: orden nuevo 01f → 01g1 → 01h; 01g se parte en 01g1 («Próximas») y 01g2 (bloque «Grabaciones»); 01d, 01e, 01g2 y 01i en espera del proveedor. Ver §E6.1 a §E6.3.)**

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
**(Decisión del humano, 2026-11-25: ya no espera; sondeo principal, reproductor provisional por omisión y el MP4 detrás de un puerto propio sin implementación; manda §E8.9 hasta su enmienda de arranque.)** **(Enmienda de arranque de 01d, 2026-11-30: manda §E-01d, con 30 archivos, C-33 a C-36, las rutas 13, 14 (ahora `…/reproduccion`), 15 y 17, y la copia según DH-27.)**
**Se toca** (30, con PB-1 a): `shared/src/envivo.ts`, `shared/src/index.ts`; `core/envivo/grabaciones.ts` y su prueba; `core/eventos/envivo.ts` y su prueba; `core/archivos/objetos.ts` (un puerto **nuevo y separado**, `SubidaDeObjetos`, con `subirFlujo`; `AlmacenDeObjetos` y `ClienteDeObjetos` **no cambian**, porque los dobles de `adapters/storage/objetos-r1.ataque.test.ts` y `-r2` implementan esas interfaces y dejarían de compilar); `adapters/storage/index.ts` (`crearSubidaDeObjetos`) y `adapters/storage/objetos.test.ts` (casos nuevos al final); `adapters/live/bbb.ts` y `bbb.test.ts` (`abrirVideo`, `borrarGrabacion`); `adapters/queue/index.ts` (`programar`) y `colas.ts`; `adapters/db/grabaciones.ts`, `adapters/db/index.ts`; `handlers/envivo/grabaciones.ts`, `app.ts`; `workers/envivo.ts`, `worker.ts`; `backend/test/proveedor-de-aula-en-memoria.ts`, `backend/test/ayudas-envivo.ts`; `backend/test/envivo-grabaciones.integracion.test.ts`, `envivo-grabaciones-autorizacion.integracion.test.ts`, `worker-envivo.integracion.test.ts`; C-9 a C-12; `clases-archivadas-matriz.integracion.test.ts` (lista cerrada: rutas 13 y 14, `lectura`).

**No se toca:** `crearAlmacen`, `crearAlmacenDeObjetos`, `workers/objetos.ts`, `adapters/db/archivos.ts`, `adapters/db/copias-de-archivos.ts`, `middleware/`, toda otra `*.ataque`.

**C-n:** **C-9** `sesiones-y-cadena.ataque` (rutas 13 a 18: GET y HEAD de `/api/clases/:claseId/grabaciones`, POST de `…/grabaciones/:grabacionId/url`, GET y HEAD de `/api/admin/grabaciones` y de `/api/admin/grabaciones/uso`, DELETE de `/api/admin/grabaciones/:grabacionId`, POST de `…/:grabacionId/reintentar`; 9 entradas); **C-10** `lecturas-fx-r1` (`"adapters/db/grabaciones.ts:<n>"`); **C-11** `lecturas-fx-r2` (`"grabacion"`, borrar una grabación); **C-12** `errores-ch3-r2` (`"grabacionId"`). Con el mismo formato de comentario de C-1 a C-8.

**Vigiladas:** `adapters/storage/objetos-r1.ataque.test.ts` y `-r2` (las interfaces no cambian), `objetos-reintento-r2.ataque.test.ts`, `borrado-duplicado-r1`/`-r2`, `worker-r1`/`-r2`/`worker-03c-r1` (las colas de correo no cambian), `logs-*` (ninguna línea nueva lleva URL firmadas).

**Inventarios:** (1) además de las del backend, `arquitectura-cuentas-r1.ataque.test.ts:100` (los archivos nuevos de `workers/` y `core/eventos/`, sin `console.` ni `estadoPago`). (2) Conducta por conteo: las pruebas de `worker-consumidor` y `worker-correo-de-cuenta` usan colas propias (N-06): el consumidor nuevo se registra con sus colas como parámetro, como `registrarConsumidores`, para no competir.

### ENVIVO-01e · clases vinculadas, borrado con grabaciones y recursos compartidos (espera PB-2)
**(Enmienda de arranque de 01e, 2026-12-01: manda §E-01e, con su "Se toca" de 30 archivos, C-42 a C-48 y VIVO-1E01 a VIVO-1E15; los recursos compartidos (PB-2 (a)) pasan a 01e2, por conteo, con su enmienda de arranque, según DH-40.)**
**(Enmienda de arranque de 01e2, 2026-12-01: los recursos compartidos los fija §E-01e2, con su "Se toca" de 10 archivos, sin C-n y con VIVO-1E2-01 a VIVO-1E2-12. De la lista de abajo, son de 01e2 `core/envivo/recursos-compartidos.ts` y su prueba, `adapters/db/publicaciones.ts`, `handlers/clases/muro.ts` y `envivo-recursos-compartidos.integracion.test.ts`.)**
**Se toca** (27, con PB-2 a): `shared/src/envivo.ts`, `shared/src/clases.ts` (`conteoDeBorradoRespuestaSchema`), `shared/src/index.ts`; `core/envivo/vinculos.ts` y su prueba; `core/envivo/recursos-compartidos.ts` y su prueba (el tema de la copia por nombre, con `claveDeNombre`); `adapters/db/vinculos.ts`, `adapters/db/borrado-de-clase.ts`, `adapters/db/grabaciones.ts`, `adapters/db/publicaciones.ts` (las copias, dentro de `crearPublicacion` y solo para un material del bloque de aprendizaje de una clase con vinculadas), `adapters/db/index.ts`; `handlers/envivo/vinculos.ts`, `handlers/clases/gestion.ts` (pasa las dos colas nuevas al borrado), `handlers/clases/muro.ts` (encola `COPIAR_OBJETOS` y `MATERIAL_CREADO` de las copias en su callback), `app.ts`; `backend/test/envivo-vinculos.integracion.test.ts`, `envivo-vinculos-autorizacion.integracion.test.ts`, `envivo-borrado-de-clase.integracion.test.ts`, `envivo-recursos-compartidos.integracion.test.ts`; C-13 a C-16; listas cerradas (abajo).

**Lista cerrada (grep `rg -n "archivos: 1,|conteoDeBorradoRespuestaSchema.parse|calificaciones: \d+, archivos" backend/test frontend/src`):**
- `backend/test/borrado-de-clase.integracion.test.ts:213-219` (`toEqual` del conteo): suma `grabacionesQueSeBorran: 0, grabacionesQueSeConservan: 0`.
- `frontend/src/features/clases/clases-admin-01c.test.tsx:82`, `:504` y `:508` (los dobles del conteo): suman los dos campos con 0 (la frase del diálogo no cambia hasta 01i).
- `backend/test/clases-archivadas-matriz.integracion.test.ts` `TABLA`: `PUT /api/admin/clases/:claseId/vinculo` → `cerrada`; `DELETE` → `gestion`.

**C-n:** **C-13** `borrado-duplicado-r1.ataque.test.ts:251-257`: el `toEqual` suma `grabacionesQueSeBorran: 0,` y `grabacionesQueSeConservan: 0,` después de `archivos: 1,`, con «// ENVIVO-01e, C-13 (DH-10): el conteo distingue las grabaciones que se borran de las que se conservan; esta clase no tiene ninguna.»; **C-14** `sesiones-y-cadena.ataque` (rutas 19 a 21: GET y HEAD de `/api/admin/vinculos`, PUT y DELETE de `/api/admin/clases/:claseId/vinculo`; 4 entradas); **C-15** `lecturas-fx-r1` (`"adapters/db/vinculos.ts:<n>"`; `borrado-de-clase.ts` **sigue en 1**: el conteo nuevo va dentro de la misma lectura); **C-16** `lecturas-fx-r2` (`"claseVinculada"`, quitar un vínculo).

**Vigiladas:** las de borrado y duplicado de ADMIN-01 (`borrado-duplicado-*`, `borrado-de-clase`, `objetos-*`), las de recursos y muro de CLASES-03 (`recursos-clases03a-r1`/`-r2`, `muro-c-r1`/`-r2`, `lecturas-fx-r2:918`, que fija que solo `handlers/clases/muro.ts` llama a `listarPublicaciones` y `listarComentarios` con un argumento: 01e no los llama), las de foros que cuentan el borrado (`foros-admin-01`, `foros-01a-r1-tipo-y-validacion`, `foros-01b-r1-borrado-carreras`: usan `toMatchObject`, no les afecta). Suite del frontend completa al cerrar (toca `shared/`).

**Inventarios:** (3) mutaciones que cambian lo que muestra una vista: publicar un recurso de aprendizaje en una clase de origen cambia "Recursos" de sus vinculadas. En el navegador de quien publica (el admin), la caché de la vinculada se renueva al volver a abrirla (`staleTime` de `app/providers.tsx`); no se agrega invalidación en el frontend en este encargo (R-12).

### ENVIVO-01f · "Clases en vivo" de la clase (frontend)
**(Enmienda 6, parte B: manda §E6.B, con su "Se toca" de 31 archivos, C-22 a C-26 y las pruebas VIVO-1F01 a VIVO-1F28.)**
**Se toca** (~28): `features/envivo/{types,data,lib,hooks}.ts`, `features/envivo/en-vivo-view.tsx`, `features/envivo/components/{formulario-sesion,fila-de-sesion,lista-de-sesiones}.tsx`; `components/en-vivo/{boton-entrar.tsx,hooks.ts,data.ts,types.ts}`; `services/envivoService.ts`; `app/router.tsx` (la ruta `en-vivo` en las tres perspectivas); `features/clases/components/encabezado-clase.tsx` y `features/clases/data.ts` (el enlace y su texto); `docs/DESIGN.md` (§7.35, primera parte, y la remisión de §7.16); pruebas nuevas (`features/envivo/en-vivo-01f.test.tsx`, `formulario-sesion-01f.test.tsx`, `entrar-01f.test.tsx`, `errores-01f.test.ts`, `caminos-01f.test.tsx`); C-n de `styles/clases-r1.ataque.test.ts` (V-06: de 99 a 99 + los `enEspera=` nuevos, con su fila en `fijos`); la lista cerrada que dé el repaso de arranque (las pruebas de `features/clases` que cuentan los enlaces del encabezado).

### ENVIVO-01g · grabaciones en Recursos y «Próximas clases en vivo» (frontend)
**(Enmienda 7: «Próximas» es 01g1 y manda §E7; las grabaciones son 01g2, en espera, §E6.1.)** **(Enmienda de arranque de 01g2: manda §E-01g2, con su "Se toca" de 25 archivos, C-37 a C-41 y VIVO-1G2-01 a VIVO-1G2-19.)**
**Se toca** (~27): `features/clases/components/{bloque-de-grabaciones,reproductor-de-grabacion,proximas-clases-en-vivo}.tsx`, `features/clases/{hooks,data,types,lib}.ts`, `features/clases/recursos-view.tsx`, `inicio-estudiante-view.tsx`, `inicio-maestro-view.tsx`; `services/envivoService.ts`; `docs/DESIGN.md` (§7.35 y la remisión de §7.30); pruebas nuevas (`grabaciones-01g.test.tsx`, `reproductor-01g.test.tsx`, `proximas-01g.test.tsx`, `caminos-01g.test.tsx`); C-n de V-06; la lista cerrada del repaso (pruebas de Recursos que enumeran los `h2` de la vista; pruebas de los inicios que enumeran sus bloques).

### ENVIVO-01h · "En vivo" del administrador: salas (frontend)
**(Enmienda 8: manda §E8, con 26 archivos, C-29 a C-32 y las pruebas VIVO-1H01 a VIVO-1H22.)** **(Enmienda 9: la sigue ENVIVO-01h2, §E9: la barra inferior, el foco de los errores de los formularios y el cupo en `backend/.env.example`.)**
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
**(Enmienda de arranque de 01e, 2026-12-01: esta lista la reemplaza §E-01e.8 (VIVO-1E01 a VIVO-1E15); la de recursos compartidos, abajo VIVO-1E06, pasa a 01e2.)**
- **VIVO-1E01** `decidirVinculo`: la misma clase, origen que ya recibe, vinculada que ya es origen, origen archivada, origen inexistente.
- **VIVO-1E02** Vincular: la vinculada recibe las grabaciones que ya tenía el origen (un `INSERT … SELECT`); cambiar de origen conserva las de antes; quitar el vínculo conserva todo.
- **VIVO-1E03** Carrera: una grabación que se vuelve lista mientras se vincula llega a la vinculada (dos transacciones retenidas con `formadasDetrasDe`, `timeout` explícito).
- **VIVO-1E04** Borrar definitivamente una clase de origen con una grabación compartida y otra propia: la compartida se conserva en la vinculada (fila, referencia y objeto); la propia se borra y su clave va a `BORRAR_OBJETOS`; los `CLASE_POR_COMENZAR` de sus sesiones quedan cancelados; el conteo dice 1 y 1 antes del borrado.
- **VIVO-1E05** Borrar la vinculada no toca nada del origen.
- **VIVO-1E06** **(Enmienda de arranque de 01e2, 2026-12-01: la reemplazan VIVO-1E2-01 a VIVO-1E2-12 de §E-01e2.8.)** **(Enmienda 1; N-11: una vinculada archivada no recibe la copia.)** Recursos compartidos (PB-2 a): publicar un recurso de aprendizaje con adjunto en el origen crea la copia en cada vinculada, con `copia_de`, `COPIAR_OBJETOS` y `MATERIAL_CREADO` en la misma transacción; el tema por nombre y, sin él, "Sin tema"; un recurso del docente, un anuncio o un recurso en una clase sin vinculadas no copian nada; editar o borrar el original no toca la copia.
- **VIVO-1E07 a 1E1x** Autorización de las rutas 19 a 21 (plantilla), y la del conteo con los campos nuevos.

### 01f a 01i (frontend; ids `VIVO-1F…` a `VIVO-1I…`, con el router real de `app/router` y la configuración de TanStack Query de `app/providers.tsx`)
- **Estados de cada vista y bloque nuevo:** error → cargando → vacío → datos, con sus textos.
- **«Entrar» (01f, también en 01g y 01h):** abre la pestaña en el clic (`window.open` falso) y le asigna la URL; le quita `opener`; si la API falla, la cierra y hay **un** aviso traducido; dos clics seguidos ⇒ una sola petición (la guarda con ref, comprobada quitándola); con la vista desmontada, la pestaña recibe la URL y no hay aviso; si `window.open` devuelve `null` (bloqueado), la página navega a la URL en la misma pestaña.
- **Formularios (programar/editar sesión, sala, vínculo):** validación local con `ErrorDeCampo`; `409 SESION_MODIFICADA` ⇒ aviso, descarta lo escrito, recarga y foco a «Título»; `409 SESION_YA_INICIADA` ⇒ aviso y la fila sin «Editar» ni «Cancelar clase»; con la vista desmontada, avisa y no navega.
- **`VALIDACION` fuera de contrato** (por cada formulario: programar sesión, editar sesión, sala nueva, editar sala, vincular): (i) un campo que el formulario no pinta (`"version: …"`, `"cuerpo: …"`), (ii) un mensaje vacío o de solo espacios, (iii) un prefijo con ruta (`"invitados.claseIds.0: …"`, `"titulo.0: …"`), (iv) un campo que el formulario pinta solo en otro modo (en "programar", `version`; en "editar", el campo de «Iniciar ahora» si lo hay), y (v) un rechazo del servidor seguido de un envío que la validación local rechaza. En todos: un solo mensaje legible (un aviso o un `ErrorDeCampo`, nunca los dos ni ninguno), lo escrito se conserva y el botón sale de la espera. La traducción del módulo (`mensajeDeErrorEnVivo`) recorre `ENTRADAS_FUERA_DE_CONTRATO`.
- **Frases de recuperación** (abajo, en la matriz): un caso por camino.
- **El reproductor (01g, DH-09 a) (Enmienda de arranque de 01g2: manda §E-01g2.6, VIVO-1G2-11; el aviso es GR-14):** el video falla por vencimiento ⇒ pide otra URL y sigue en el mismo segundo; falla otra vez seguido ⇒ un aviso «No pudimos cargar la grabación. Inténtalo de nuevo.» y el botón «Ver grabación» vuelve; con la vista desmontada, no pide nada.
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
| Bloque Grabaciones (01g) **(Enmienda de arranque de 01g2: manda la matriz de §E-01g2.2; el error del bloque es una nota sin `alert`)** | consulta y «Ver más» | el bloque: «No pudimos cargar las grabaciones.»; el resto de Recursos sigue | cursor vencido: «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.» | ídem | con las listas de Recursos: el aviso de recarga es el de Recursos, uno solo (mismo identificador de §7.30) | sin aviso |
| ídem | «Ver grabación» / «Descargar» (URL) | — | `GRABACION_NO_ENCONTRADA` (404): la fila sale con «Esa grabación ya no existe.» y foco al `h2` | un aviso «No pudimos cargar la grabación. Inténtalo de nuevo.» | una petición | nada |
| Próximas (01g) **(Enmienda 7: manda la matriz de §E7.4; si falla, el bloque dice G-03)** | consulta | el bloque no se pinta (no es bloqueante para el inicio) y no hay aviso | — | ídem | — | — |
| Salas, Grabaciones, Vínculos (01h, 01i) | consultas | la tabla se reemplaza por su error | — | ídem | — | — |
| ídem | crear, editar, borrar sala; borrar o reintentar grabación; vincular, quitar | — | los de §D-3, cada uno con su aviso y recarga | aviso | una petición | avisa y no navega |

**`VALIDACION` fuera de contrato:** los cinco formularios de "Pruebas requeridas" (programar, editar sesión, sala nueva, editar sala, vincular), con los cinco casos cada uno. Función de traducción: `mensajeDeErrorEnVivo` y `mensajeDeConsultaEnVivo` en `features/envivo/lib.ts`, envoltorios de `lib/errores-de-api.ts` sobre `TRADUCCION_DE_ERRORES_ENVIVO` de `features/envivo/data.ts`; el bloque de grabaciones y «Próximas» (en `features/clases`) usan la traducción de `features/clases` con los códigos nuevos agregados a su `TraduccionDeErrores`, sin mostrar texto del servidor en consultas.

**Frases de recuperación** (un caso por camino, con el router real y la configuración de `app/providers.tsx`; en cada uno, la acción vuelve a pedir lo prometido, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece):
1. «Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.» (cursor vencido de las sesiones). Caminos: pulsar «Clases en vivo» del encabezado estando en ella (otra `location.key`; la página usa `useRecargarAlPulsarLaSeccion`); ir a «Avisos» y regresar antes del `staleTime`; saltar a «Clases en vivo» de otra clase y volver (la vista va con `key={claseId}`); atrás y adelante del historial.
2. «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.» Caminos: pulsar «Recursos» estando en ella; ir a otra sección y regresar; saltar a «Recursos» de otra clase y volver; atrás y adelante. La consulta de grabaciones entra en la política de recarga de Recursos (CHORE-06).
3. «… Inténtalo en unos minutos.» y «… Inténtalo de nuevo en unos minutos.» (`CLASE_EN_VIVO_NO_INICIADA`, `ENVIVO_NO_DISPONIBLE`, en avisos). Caminos: repetir «Entrar» en la misma fila (pide otra entrada; nunca se sirve una entrada guardada: la mutación no usa caché); «Entrar» desde «Próximas clases en vivo» del inicio; volver a abrir la página y pulsar «Entrar».
4. «No pudimos cargar la grabación. Inténtalo de nuevo.» Caminos: repetir «Ver grabación» (pide otra URL); «Descargar» (pide otra URL). **(Enmienda de arranque de 01g2: el texto es GR-14 y sus caminos, con los de GR-04, GR-05, GR-15 y GR-12, son los de §E-01g2.2.)**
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
9. **(Enmienda de arranque de 01e2, 2026-12-01: manda la lista de §E-01e2.8.)** **Recursos compartidos (PB-2 a):** publicar con un adjunto que todavía se copia; borrar el original mientras se copian los objetos de la copia; la copia en una vinculada archivada; el tema con nombres que solo difieren en acentos.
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

**(Enmienda 6: después de 01c2, el orden es 01f (con su enmienda de arranque, §E6.B) → 01g1 → 01h; 01d, 01e, 01g2 y 01i esperan la respuesta del proveedor y la decisión del humano (§E6.3 y §E6.4); el cierre y el PR siguen DH-19 (§E6.7).)**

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
