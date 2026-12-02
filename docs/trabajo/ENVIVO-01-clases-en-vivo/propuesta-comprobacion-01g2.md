# Propuesta — tres observaciones de la comprobación humana de 01g2 (A, B y C)
Fecha: 2026-12-01. Autor: arquitecto. **Solo propuesta.** Nadie edita código ni documentos con ella. La verifica el manager y la decide el humano («propón la solución; no la apliques sin mi decisión»). No toca `plan.md`; si el humano decide, la enmienda de arranque de la subentrega elegida la pasa al plan.

Fuentes leídas, contra el árbol de `523c16d`:
- en `frontend/src/features/clases/`: `components/reproductor-de-grabacion.tsx`, `components/fila-de-grabacion.tsx`, `components/bloque-de-grabaciones.tsx`, `recursos-view.tsx`, `data.ts` (`TEXTOS_GRABACIONES` y `ATRIBUTOS_DEL_REPRODUCTOR`) y `hooks.ts` (`useFocoAlTituloDeLaClase`);
- en `frontend/src/features/envivo/`: `en-vivo-view.tsx:63-68` y `data.ts:79-81`;
- `frontend/src/components/seccion/hooks.ts`;
- `docs/DESIGN.md` §5 ("Espaciado"), §6, §7.30, §7.35 y §9;
- §E-01g2 del plan (DH-33 a DH-38, GR-01 a GR-18);
- el resultado de la comprobación, que me pasó el orquestador.

Búsquedas con la exclusión de §E1.4. Ningún dato del proveedor: «el reproductor del proveedor».

**Lo que ya se sabe del navegador** (comprobación del 2026-12-01):
- El `iframe` carga y reproduce con los atributos de hoy; N-01 queda sin ajuste.
- A 360 px, el contenedor 16:9 deja el `iframe` en 277×155.
- El reproductor del proveedor decide su diseño por su ancho:
  - en un ancho angosto abre su sección lateral (cámaras y chat) y la presentación queda detrás de su flecha;
  - con 155 px de alto no cabe ni así;
  - con 420 px de alto se ve completa la sección lateral, y la presentación sigue detrás de la flecha.
- Su botón de pantalla completa no usa la pantalla completa del navegador.

## Resumen

| Obs. | Recomendada | Archivos (solos) | Decisión |
|---|---|---|---|
| A · el reproductor a 360 px | **A1:** debajo de 640 px, el reproductor del proveedor mide 420 px de alto, sin pasar del alto de la ventana. La nota y «Abrir en otra pestaña» van **antes** del reproductor, en todos los anchos. Nuestra copia sigue en 16:9 | 3 | DH-44 |
| B · pantalla completa real | **B1:** un botón nuestro, «Ver en pantalla completa», que pone el `iframe` en la pantalla completa del navegador. Solo donde el navegador la ofrece | 7 | DH-45 |
| C · «Ir a Recursos» llega arriba | **C1:** el enlace lleva un estado de la navegación. Al llegar, el foco va al `h2` «Grabaciones» y la página se desplaza hasta él. El `href` no cambia | 7 | DH-46 |
| Dónde va | **Una subentrega corta, ENVIVO-01g2b,** solo de frontend, después de 01e2 y antes de 01i; carril normal | A1 + B1 + C1 = **11** | DH-47 |

## A · Punto 6: el reproductor en pantallas angostas

### Opciones

**A1 (recomendada): más alto en angosto, y el enlace antes del reproductor.** En la rama del proveedor de `ReproductorDeGrabacion`:
- **El contenedor** (`reproductor-de-grabacion.tsx:64`) pasa de `aspect-video w-full …` a `aspect-video w-full max-sm:aspect-auto max-sm:h-105 max-sm:max-h-svh …`:
  - desde 640 px, 16:9 como hoy;
  - por debajo, 420 px de alto (el valor que probó el humano), sin pasar del alto visible de la ventana.
- **De dónde salen los tamaños:** son de la escala permitida, sin tamaños sueltos ni corchetes.
  - `h-105` es la escala de espaciado de Tailwind (105 × 4 px = 420 px; DESIGN.md §5: «la escala es la de Tailwind, múltiplos de 4 px»).
  - `max-h-svh` y `aspect-auto` son utilidades sin valor arbitrario.
  - La regla de `CLAUDE.md` («ningún color, tamaño de fuente, radio o sombra suelto») no alcanza a los altos. Aun así, no se usa ningún `-[…]`: `components/layout/estatico-r1.ataque:138` fija la lista exacta de valores arbitrarios de todo `src/` y no cambia.
  - Si el manager prefiere un token, sería `--alto-del-reproductor-angosto: 26.25rem` en `tokens.css` y en DESIGN.md §3. Son 2 archivos más; no lo recomiendo, porque no es un color, un radio ni una medida que repitan otros componentes.
- **El orden:** la nota GR-12 y el enlace «Abrir en otra pestaña» salen de debajo del `iframe` y van **antes**, en el DOM y en la pantalla, en todos los anchos.
  - El orden del DOM, el visual y el del foco coinciden: «Ocultar grabación», nota, «Abrir en otra pestaña» y reproductor.
  - No se usa `order-*` ni ningún reordenamiento por CSS.
  - No se duplica el enlace por ancho. Con dos copias y `hidden` por ancho, jsdom (que no aplica las clases) vería dos enlaces y romperían `getByRole("link", …)` de `reproductor-01g2:352` y `caminos-01g2:496`; además, `_blank` saldría dos veces (VIVO-1G2-18 (c) y `entregas-01d-r1.ataque:896`).
- **La rama `video`** (nuestra copia, la línea 53) **sigue en 16:9 en todos los anchos.** El MP4 es 16:9 y el reproductor de video del navegador trae su propia pantalla completa, también en iPhone.
- **El `id` del reproductor** se queda en el `div` exterior. VIVO-1G2-04 (`reproductor-01g2:359`) comprueba que `aria-controls` sea el `id` del ancestro con `id` más cercano al `iframe`; ningún elemento nuevo con `id` puede quedar entre los dos.
- **Lo que vería la persona:**
  - a 360 px: arriba, «Si el reproductor no carga, ábrelo en otra pestaña.» y el enlace, a la vista sin desplazarse; debajo, el reproductor de unos 277×420 con la sección lateral completa. Al tocar la flecha del reproductor, la presentación tiene lugar para verse; esto no está verificado y es el punto 1 de la comprobación;
  - en computadora: el mismo 16:9 de hoy, con la nota y el enlace encima en lugar de debajo.
- **Riesgos:**
  - que con 420 px la presentación, después de la flecha, todavía no se vea bien. Si pasa, queda el enlace, ahora a la vista;
  - que en un teléfono de lado, con menos de 640 px de ancho, el reproductor ocupe todo el alto. Lo limita `max-h-svh`.
- **Textos:** ninguno nuevo; GR-12 y «Abrir en otra pestaña» no cambian. Si el humano quiere que la nota hable del celular, va la variante A1′ (abajo).

**A1′ (variante de A1, con un texto):** igual que A1, y GR-12 pasa a «Si el reproductor no carga o se ve muy pequeño, ábrelo en otra pestaña.» (GR-12′).
- Cambia una frase de recuperación aprobada.
- Su único camino sigue siendo pulsar el enlace, y ya está probado (VIVO-1G2-14).
- Toca 2 pruebas normales (lista cerrada): la constante `GR12` de `reproductor-01g2.test.tsx:326` y la de `caminos-01g2.test.tsx:305`.
- La recomiendo solo si el punto 2 de la comprobación muestra que en otra pestaña se ve mejor; si no, promete algo que no sabemos.

**A2: solo más alto en angosto,** sin mover el enlace.
- Lo que se ve: a 360 px, el reproductor de 420 px, con el enlace 420 px más abajo, fuera de la pantalla.
- Riesgo: quien no ve la presentación no ve tampoco la salida.
- 3 archivos.

**A3: solo el enlace antes del reproductor,** con el 16:9 de hoy.
- Lo que se ve: a 360 px, el enlace a la vista y el reproductor de 155 px, donde la presentación no cabe ni con la flecha.
- 3 archivos.

**A4: en pantallas angostas, «Ver grabación» abre el reproductor en otra pestaña,** sin `iframe`.
- Reutiliza la pestaña que se abre en el mismo clic de `components/en-vivo/lib.ts` (`abrirPestanaDelAula` y `llevarAlAula`), porque la URL llega de un POST.
- Riesgos:
  - dos conductas según el ancho, decididas con `matchMedia` en el clic;
  - casos nuevos: pestaña bloqueada, la vista desmontada, el ancho que cambia con el reproductor abierto;
  - en un teléfono, la página del proveedor en su pestaña puede verse igual de angosta (no verificado).
- Unos 9 archivos. No la recomiendo antes de saber qué se ve en otra pestaña (punto 2).

**A5: no hacer nada; se registra.** En el teléfono el reproductor se escucha, pero la presentación no se ve; queda el enlace, debajo. Fila de `ESTADO.md` con destino «ajustes de interfaz tras el piloto».

### Pruebas que fijan lo que cambia (A1)
Búsquedas:
- `rg -n "aspect-video|ATRIBUTOS_DEL_REPRODUCTOR|Abrir en otra pestaña|Si el reproductor no carga|compareDocumentPosition|closest\(\"\[id\]\"\)" frontend/src -g "*.test.*"`;
- `rg -n "_blank|-\\[" frontend/src -g "*.test.*"`.

Lo que siguen fijando, sin cambiar:
- `reproductor-01g2.test.tsx:351-359` y `caminos-01g2.test.tsx:495-499`: el texto GR-12, el enlace con su `href`, `target` y `rel`, y `aria-controls` con el `id` del contenedor. Ninguna fija el orden.
- `traduccion-01g2.test.ts:299-318` (VIVO-1G2-18 (c) y (d)): `_blank` una sola vez en el reproductor, con `rel` en el mismo elemento, y el `sandbox` de `ATRIBUTOS_DEL_REPRODUCTOR`. Mover el enlace no los cambia; duplicarlo sí.
- `traduccion-01g2.test.ts:329` (f): ningún texto suelto en el JSX.
- `entregas-01d-r1.ataque.test.tsx:896`: los archivos con `_blank` en todo `src/`.
- `components/layout/estatico-r1.ataque.test.ts:138`: la lista exacta de valores arbitrarios. Sin corchetes nuevos, no cambia.
- `grabaciones-01g2.test.tsx:681` (VIVO-1G2-19 (b)): todo control del bloque queda dentro del contexto opaco y denso del administrador.

Lista cerrada: vacía con A1; con A1′, las dos constantes `GR12`. C-n: ninguno.

**"Se toca" de A1: 3 archivos.**
- `reproductor-de-grabacion.tsx`;
- una prueba nueva, `features/clases/reproductor-01g2b.test.tsx`, con:
  - el orden del DOM (nota y enlace antes del `iframe`, con `compareDocumentPosition`);
  - el `id` del contenedor;
  - una comprobación estática de las clases del contenedor y de la rama `video`, que siguen en 16:9. El alto real no lo ve jsdom: es de la comprobación humana;
- `docs/DESIGN.md` §7.35.

## B · Punto 4: la pantalla completa del navegador

### Opciones

**B1 (recomendada): «Ver en pantalla completa», nuestro, solo donde el navegador lo ofrece.**
- **Dónde:** en la rama del proveedor, junto a «Abrir en otra pestaña» (con A1, antes del reproductor). Es `Button` `ghost`, `size="sm"` (36 px, como las acciones en línea de §8), con el icono `Maximize` y el título de la grabación en `sr-only`, como «Ver grabación».
  - No es la acción principal y no lleva `enEspera`: no hay petición. Por eso `clases-r1.ataque` V-06 (112 `enEspera=`) no cambia.
- **Cuándo aparece:** solo si `document.fullscreenEnabled === true`. Lo decide una función pura, `pantallaCompletaDisponible(documento)` en `features/clases/lib.ts`, que se lee al pintar.
  - En iPhone, Safari no ofrece esta función para un elemento que no es video: ahí el botón no aparece. Queda «Abrir en otra pestaña».
  - En la rama `video` tampoco aparece: el video del navegador trae la suya.
- **Qué pone en pantalla completa:** el `iframe` mismo (`iframe.requestFullscreen()`), no nuestro contenedor.
  - Así el teclado queda en el reproductor y nada nuestro queda encima.
  - `sandbox` no cambia: la petición es de nuestra página sobre un elemento suyo, no del contenido del `iframe`. `allow="fullscreen"` y `allowFullScreen` se quedan para el botón propio del reproductor.
- **El manejador** (`handlePantallaCompleta`, con nombre, en el componente):
  - una guarda síncrona: si `document.fullscreenElement !== null` o ya hay una petición en curso (una ref), no hace nada;
  - `try { await iframe.requestFullscreen() } catch { toast.error(GR-20) } finally { soltar la ref }`.
  - Un solo aviso, y ninguno con el componente desmontado (`useMontado`). Sigue la regla de errores del frontend: `try/catch` y aviso con `sonner`.
- **Salir:** con lo del navegador: Esc, el gesto de atrás en Android o su propio control. No hay botón nuestro, porque nada nuestro queda dentro de la pantalla completa.
  - Al salir, un gancho de `hooks.ts` (`usePantallaCompleta(iframeRef, botonRef)`) escucha `fullscreenchange`. Si `document.fullscreenElement` es `null` y el foco se perdió (`focoPerdido(document)`), lleva el foco al botón. Si el foco quedó en el reproductor, no lo mueve.
  - Quita la escucha al desmontar.
  - Si la fila sale de la lista mientras está en pantalla completa, el navegador sale solo al quitar el `iframe`, y el foco lo atiende el bloque (§7.35: la vecina o el `h2`). El gancho no enfoca un botón desmontado.
- **Lo que vería la persona:**
  - en computadora (Chrome, Edge, Firefox): «Ver en pantalla completa» junto a «Abrir en otra pestaña»; al pulsarlo, la grabación ocupa toda la pantalla; Esc la devuelve con el foco en el botón;
  - en Android: lo mismo, y la persona puede girar el teléfono;
  - en iPhone: el botón no está.
- **Riesgos:**
  - el diseño interno del reproductor en pantalla completa es suyo: puede seguir mostrando la sección lateral si el ancho le parece angosto (punto 4 de la comprobación);
  - un navegador que diga que sí y después rechace: un aviso y nada más.

**B2: no hacer nada; se registra.** En computadora, «Abrir en otra pestaña» y la pantalla completa del navegador (F11) sirven; en el teléfono, nada. Fila de `ESTADO.md`. 0 archivos.

**B3: poner en pantalla completa nuestro contenedor** (con un botón «Salir de pantalla completa» dentro), en lugar del `iframe`. Suma un texto, un control dentro de la pantalla completa, y el orden del foco entre nuestro botón y el reproductor. Sin ventaja sobre B1.

### Cómo se prueba (jsdom no implementa la API)
En una prueba nueva, `features/clases/reproductor-01g2b.test.tsx` (la misma de A):
- con `Object.defineProperty(document, "fullscreenEnabled", { value: …, configurable: true })`, `HTMLIFrameElement.prototype.requestFullscreen` como espía (que resuelve o rechaza), un getter de `document.fullscreenElement` y `document.dispatchEvent(new Event("fullscreenchange"))`. Cada caso restaura lo que tocó;
- casos:
  - sin la API, o con `false`: no hay botón;
  - con `true`: hay botón, y no lo hay en la rama `video`;
  - un clic llama una vez a `requestFullscreen` del `iframe` de esa fila; dos clics seguidos, una vez. La guarda se comprueba quitándola;
  - el rechazo da un solo aviso, GR-20, con el foco en el botón;
  - la salida con el foco perdido lo lleva al botón; con el foco en el `iframe`, no lo mueve;
  - desmontar con la petición en vuelo: ningún aviso;
  - la fila que sale estando en pantalla completa: el foco en la vecina o en el `h2`, nunca en `<body>`.
- Lo real (que la pantalla completa ocurra y cómo sale) es de la comprobación humana.

### Pruebas que fijan lo que cambia (B1)
Búsquedas:
- `rg -n "fullscreen|requestFullscreen|enEspera=|getAllByRole\(\"button\"\)" frontend/src -g "*.test.*"`;
- `rg -n "TEXTOS_GRABACIONES" frontend/src -g "*.test.*"`, que no da nada: ninguna prueba fija las llaves de esos textos.

Lo que siguen fijando, sin cambiar:
- `reproductor-01g2.test.tsx:346-347`: `allow="fullscreen"` y `allowfullscreen` en el `iframe`;
- `clases-r1.ataque` V-06: el botón no lleva `enEspera` ni `disabled`;
- `traduccion-01g2.test.ts:329` (f): los dos textos nuevos van en `data.ts`;
- `grabaciones-01g2.test.tsx:681`: los botones del bloque quedan en el contexto opaco. En jsdom, sin la API, el botón no se pinta.

Lista cerrada: vacía. C-n: ninguno.

**"Se toca" de B1: 7 archivos.** `reproductor-de-grabacion.tsx`, `data.ts` (dos textos), `lib.ts`, `hooks.ts`, la prueba nueva, `docs/DESIGN.md` §7.35 y `CLAUDE.md` (la fila del módulo `clases`). Con A1, la prueba y DESIGN.md se comparten.

## C · Menor: «Ir a Recursos» llega al inicio, y «Grabaciones» está al final

### Lo que se verificó en el código
- No hay `ScrollRestoration` ni lectura de `location.hash` en las vistas de clases. React Router no desplaza a un ancla por sí solo.
- Recursos se carga por bloques y por páginas: dos bloques de recursos, con secciones por tema, y «Grabaciones» al final. El `h2` «Grabaciones» se pinta desde el primer render, también mientras carga (`bloque-de-grabaciones.tsx:177-180`, `tabIndex={-1}`).
- Al navegar desde «Clases en vivo», el enlace que tenía el foco desaparece y el foco queda en `<body>`. `useFocoAlTituloDeLaClase` no actúa, porque su clave (la clase y si es de solo lectura) no cambia.

### Opciones

**C1 (recomendada): el enlace lleva un estado de la navegación, y el bloque enfoca su `h2` al llegar.**
- **El enlace** (`en-vivo-view.tsx:63`): `<Link to={…/recursos} state={ESTADO_HACIA_GRABACIONES}>`. El `href` no cambia: `caminos-01g2.test.tsx:519` (VIVO-1G2-15) sigue igual.
  - No se usa `#grabaciones`: el `hash` saldría en la dirección, chocaría con la lectura del `hash` de `features/auth` y no lo trata nadie más.
- **Dónde vive el estado:** `ESTADO_HACIA_GRABACIONES` y la función pura `vaHaciaGrabaciones(estado: unknown): boolean` van en `lib/ruta-de-clase.ts`, que ya comparten `features/clases` y `features/envivo`. Así ningún módulo importa de otro (regla 9).
  - `refactor-01c-r1.ataque:407` sigue igual: `lib/` no importa de `features/` ni usa `_blank`.
- **El gancho:** `useIrAGrabacionesAlLlegar(encabezadoRef)`, en `features/clases/hooks.ts`, que llama `BloqueDeGrabaciones`.
  - Con cada `location.key` nueva cuyo `location.state` cumple `vaHaciaGrabaciones`, enfoca el `h2` con `focus()`, que lo desplaza a la vista.
  - Con el `h2` enfocado, el lector de pantalla anuncia «Grabaciones».
  - No compara el `pathname` (`estatico-02c-r1:108` sigue igual).
- **Cómo convive con lo que hay:**
  - `useAlPulsarLaSeccionActiva` y `useRecargarAlPulsarLaSeccion`: llegar desde «Clases en vivo» es otra ruta, así que Recursos se monta de nuevo y la primera `location.key` no cuenta como pulsar la sección. Pulsar «Recursos» estando ahí no lleva estado: no mueve el foco y recarga como hoy.
  - Los ganchos de foco de Recursos (`recursos-view.tsx:90-124`, `useFocoAlCargarMas`, los de las filas y el de `BloqueDeGrabaciones` de las líneas 98-125) solo actúan si el foco se perdió o tras «Ver más». Un `h2` enfocado no es foco perdido.
  - Atrás y adelante del historial a esa entrada: el estado se conserva y el foco vuelve a «Grabaciones», que es lo que se espera.
  - Saltar a Recursos de otra clase desde la barra no lleva estado.
- **El desplazamiento mientras carga lo de arriba:** los bloques de recursos pueden llegar después y crecer por encima.
  - El anclaje de desplazamiento del navegador mantiene a la vista el elemento enfocado en Chrome, Edge y Firefox.
  - En Safari no está verificado (punto 6 de la comprobación). Si falla, la persona llega a «Grabaciones» y lo de arriba la empuja hacia abajo: es lo de hoy, con el foco ya en «Grabaciones».
  - No se vuelve a desplazar desde el código, para no pelear con la persona.
- **Lo que vería la persona:** al pulsar «Ir a Recursos», la página de Recursos con «Grabaciones» arriba de la pantalla, en computadora y en el teléfono.
- **No es una frase de recuperación:** «Ir a Recursos» no pide una acción para salir de un error. GR-04 y GR-05 («Vuelve a abrir Recursos…») no cambian.
- **Textos:** ninguno; GR-17 y GR-18 no cambian.

**C2: solo el texto.** GR-17 pasa a «Las grabaciones de esta clase están al final de Recursos.» (GR-17′).
- Lo que se ve: la persona sabe que tiene que bajar.
- Toca la constante `GR17` de `caminos-01g2.test.tsx:309` (lista cerrada).
- 3 archivos: `features/envivo/data.ts`, esa prueba y DESIGN.md.

**C3: no hacer nada; se registra.**

(Mover «Grabaciones» al principio de Recursos no se propone: cambia el orden aprobado de §7.30 y §7.35 y empuja hacia abajo los recursos, que son lo más usado.)

### Pruebas (C1)
En `features/clases/caminos-01g2b.test.tsx`, nueva, con `rutas` de `app/router` y la configuración de `app/providers.tsx`. En las tres perspectivas y en una clase archivada:
- pulsar «Ir a Recursos» deja el foco en el `h2` «Grabaciones», con la lista en carga, en datos y en error;
- pulsar después «Recursos» (otra `location.key`) no lo mueve y recarga como hoy;
- atrás y adelante vuelven a enfocarlo;
- llegar a Recursos sin el estado no mueve el foco;
- `vaHaciaGrabaciones` con `null`, otro objeto y el estado bueno.

La guarda se comprueba quitándola.

Pruebas que fijan lo que cambia:
- búsqueda: `rg -n "Ir a Recursos|irARecursos|están en Recursos|/recursos\`\)" frontend/src -g "*.test.*"`;
- `caminos-01g2.test.tsx:503-530` (VIVO-1G2-15): el `href` y el `h2` siguen;
- `estatico-01f.test.ts:202` (VIVO-1F27 (c)): en `en-vivo-view.tsx`, ni valores arbitrarios ni `target=` ni `rel=`;
- `estatico-02c-r1.ataque:135`: quién llama a `perspectivaDeRuta`, que no cambia.

Lista cerrada: vacía. C-n: ninguno.

**"Se toca" de C1: 7 archivos.** `en-vivo-view.tsx`, `lib/ruta-de-clase.ts`, `features/clases/hooks.ts`, `bloque-de-grabaciones.tsx`, la prueba nueva, `docs/DESIGN.md` §7.35 y `CLAUDE.md` (la línea de `lib/ruta-de-clase.ts`).

## Textos nuevos para aprobación (solo con B1; tono de DESIGN.md §9)

| Id | Dónde | Texto |
|---|---|---|
| GR-19 | el botón (con el título de la grabación en `sr-only`) | Ver en pantalla completa |
| GR-20 | el aviso si el navegador la rechaza | No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña. |

- GR-20 es una frase de recuperación. Su camino es pulsar «Abrir en otra pestaña», que está junto al botón (su prueba: el enlace sigue a la vista con su URL después del aviso). Repetir el botón también vale, y se prueba que vuelve a pedirla.
- Con A1′, además, GR-12′ (arriba). Con C2, GR-17′ (arriba).

## Cambios propuestos en documentos (solo texto; los autoriza el humano)

**`docs/DESIGN.md` §7.35, viñeta «"Grabaciones" en Recursos (ENVIVO-01g2)»** (con A1 + B1):
- **Se cambia la oración:** «Abierta, debajo de la fila va el reproductor a todo el ancho, en 16:9, con `--radius-row` y borde de 1 px en `--border`: el reproductor del proveedor dentro de la página y, siempre debajo, «Si el reproductor no carga, ábrelo en otra pestaña.» (`--text-small`, `--muted-foreground`) y el enlace «Abrir en otra pestaña» (tamaño `enlace`, icono `ExternalLink`, en una pestaña nueva); con la copia propia, el reproductor de video del navegador, sin el aviso ni el enlace.»
- **Por esta otra:** «Abierta, debajo de la fila va el reproductor a todo el ancho, con `--radius-row` y borde de 1 px en `--border`. Con el reproductor del proveedor, primero «Si el reproductor no carga, ábrelo en otra pestaña.» (`--text-small`, `--muted-foreground`), el enlace «Abrir en otra pestaña» (tamaño `enlace`, icono `ExternalLink`, en una pestaña nueva) y, solo donde el navegador ofrece la pantalla completa, «Ver en pantalla completa» (`ghost`, `sm`, icono `Maximize`), que pone el reproductor en la pantalla completa del navegador; se sale con lo del navegador y el foco vuelve al botón. Después, el reproductor del proveedor dentro de la página: en 16:9 desde 640 px y, por debajo, de 420 px de alto (`h-105`, sin pasar del alto de la ventana), porque en un ancho angosto el reproductor muestra su sección lateral. Con la copia propia, el reproductor de video del navegador en 16:9, sin el aviso, el enlace ni el botón.»
- **Con C1,** en la primera viñeta de §7.35 («La página «Clases en vivo»…»), después de «el enlace «Ir a Recursos» (tamaño `enlace`; ENVIVO-01g2)», se agrega: «, que lleva a la sección «Grabaciones» de Recursos con el foco en su `h2`».

**`CLAUDE.md`:**
- **Con B1,** en la fila del módulo `clases`, «con el reproductor del proveedor dentro de la página y «Abrir en otra pestaña», o nuestra copia en `<video>`» pasa a «con el reproductor del proveedor dentro de la página, «Abrir en otra pestaña» y, donde el navegador la ofrece, «Ver en pantalla completa», o nuestra copia en `<video>`».
- **Con C1,** en "Ubicaciones compartidas", la línea de `lib/ruta-de-clase.ts` suma al final: «, y el estado de la navegación que lleva a «Grabaciones» de Recursos (`ESTADO_HACIA_GRABACIONES`, `vaHaciaGrabaciones`; lo ponen `features/envivo` y lo lee `features/clases`)».

`ARCHITECTURE-ESSENTIALS.md` y `PRD.md`: nada.

## Dónde va el trabajo

**Recomendado: una subentrega corta, ENVIVO-01g2b** («correcciones de la comprobación humana de 01g2», como 01h2), solo de `frontend/` y de los dos documentos. Va **después de 01e2 y antes de 01i**, y tiene su enmienda de arranque corta.
- **Por qué antes de 01i:** 01i es la pantalla de vínculos y de grabaciones del administrador, y su comprobación humana vuelve a mirar el reproductor. Así la mira ya corregido.
- 01e2 (solo backend) no depende de esto, ni esto de 01e2. Van una después de otra para no tener dos subentregas abiertas a la vez.
- **Conteo con A1 + B1 + C1: 11 archivos:**
  - `reproductor-de-grabacion.tsx`, `bloque-de-grabaciones.tsx`, `features/clases/data.ts`, `lib.ts` y `hooks.ts`;
  - `features/envivo/en-vivo-view.tsx` y `lib/ruta-de-clase.ts`;
  - las dos pruebas nuevas;
  - `docs/DESIGN.md` y `CLAUDE.md`.
  - Lejos de 30.
- **Carril:** normal, con el flujo completo (tester y manager). B1 y C1 son conducta (foco, avisos, la API del navegador), no solo un ajuste visual. No toca nada de la lista sensible.
  - Si el humano elige solo A1 (o A1 y C2), es un ajuste visual que pide el humano después de ver la pantalla: va por el carril trivial ("Trabajo visual" de `AGENTS.md`), porque no toca pruebas `*.ataque` ni lógica.
- **Selección de cada ronda:** la suite de `src/features/clases` y de `src/features/envivo`, más las 36 que leen todo `src/` (`AGENTS.md`, desde 01g2), con el grep de §E-01e.8 en Git Bash. Sin `shared/` ni backend.
- **Alternativas:**
  - dentro de 01i (suma unos 11 archivos a 01i; puede empujarla cerca de 30 y mezcla dos temas en una revisión);
  - después de 01i (la comprobación de 01i mira el reproductor sin corregir);
  - registrar todo y no hacer nada ahora.

## Comprobación humana breve (máximo 7 puntos, máximo 10 minutos; solo lo que jsdom no ve)
Con una grabación del proveedor en una clase de prueba. Lo abre el humano; ningún agente.
1. **Teléfono (360 px de ancho), «Ver grabación»** (A1): la nota y «Abrir en otra pestaña» se ven arriba sin desplazarse; el reproductor mide unos 420 px de alto con la sección lateral completa; al tocar su flecha, la presentación se ve entera.
2. **Teléfono, «Abrir en otra pestaña»:** en la página del proveedor, ¿se ve la presentación, vertical o de lado? Decide si va A1′.
3. **Computadora a 1280 px** (A1): el reproductor del proveedor sigue en 16:9, con la nota y el enlace encima; si hay una grabación con nuestra copia, también en 16:9.
4. **Computadora, Chrome o Edge, «Ver en pantalla completa»** (B1): ocupa toda la pantalla y se ve la presentación; Esc sale y el foco queda en el botón.
5. **Teléfono:** en Android, el botón aparece y funciona; en iPhone, no aparece y queda el enlace.
6. **«Clases en vivo» → «Ir a Recursos»** (C1), en computadora y en iPhone: se llega con «Grabaciones» arriba de la pantalla, también la primera vez que se abre Recursos (con lo de arriba todavía cargando).
7. **Con el teclado** (C1 y B1): después de «Ir a Recursos», Tab avanza desde «Grabaciones» a «Ver grabación» de la primera fila.

**No verificado por decisión del humano, cubierto por pruebas automáticas:** el orden del DOM y del foco, la guarda del botón, el aviso de rechazo, el foco al salir, el estado de la navegación por cada camino y la rama `video`.

## Para el humano: decisiones (autocontenidas)

**DH-44 · El reproductor en el teléfono (observación A, punto 6).** A 360 px, el reproductor del proveedor queda de 277×155 y la presentación no se ve, ni siquiera tocando su flecha. Con 420 px de alto se ve completa su sección lateral, y la presentación sigue detrás de la flecha.
- **(a) Recomendada:**
  - en pantallas de menos de 640 px, el reproductor mide 420 px de alto (sin pasar del alto de la pantalla);
  - la nota «Si el reproductor no carga, ábrelo en otra pestaña.» y el enlace pasan arriba del reproductor, en todos los anchos;
  - en computadora sigue en 16:9;
  - nuestra copia de video, siempre en 16:9.
  - Ejemplo: en el teléfono, ves el enlace arriba y debajo un reproductor alto donde cabe la presentación al tocar su flecha.
- (a′) Como (a), y la nota dice «Si el reproductor no carga o se ve muy pequeño, ábrelo en otra pestaña.». Solo si en tu teléfono la otra pestaña se ve mejor (punto 2).
- (b) Solo más alto, con el enlace debajo: queda fuera de la pantalla.
- (c) Solo el enlace arriba, con el reproductor de 155 px.
- (d) En el teléfono, «Ver grabación» abre el reproductor en otra pestaña, sin mostrarlo en la página. Más trabajo, y no sabemos si allí se ve mejor.
- (e) No hacer nada; se registra.

**DH-45 · La pantalla completa (observación B, punto 4).** El botón de pantalla completa del reproductor del proveedor solo cambia su diseño por dentro; no ocupa la pantalla.
- **(a) Recomendada:** un botón nuestro, «Ver en pantalla completa», junto a «Abrir en otra pestaña».
  - Solo aparece donde el navegador lo permite: en computadora y en Android sí; en iPhone no.
  - Pone la grabación en la pantalla completa del navegador; se sale con Esc o con el gesto del teléfono.
  - Si el navegador lo rechaza, un aviso: «No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña.».
  - Apruebas los textos GR-19 y GR-20.
- (b) No hacer nada; se registra. En computadora queda «Abrir en otra pestaña» y la pantalla completa del navegador (F11).
- (c) Como (a), pero con nuestro propio botón «Salir de pantalla completa» dentro: un texto más y sin ventaja.

**DH-46 · «Ir a Recursos» (observación C).** Hoy lleva al principio de Recursos y «Grabaciones» está al final.
- **(a) Recomendada:** «Ir a Recursos» lleva a la sección «Grabaciones», con la página desplazada hasta ella y el foco en su título. La dirección no cambia y no hay textos nuevos. Pulsar «Recursos» en la barra de la clase sigue llevando al principio.
- (b) Solo cambiar el texto: «Las grabaciones de esta clase están al final de Recursos.».
- (c) No hacer nada; se registra.

**DH-47 · Cuándo se hace.**
- **(a) Recomendada:** una subentrega corta, ENVIVO-01g2b, solo de pantalla, después de 01e2 y antes de 01i, con su propia revisión. Así la comprobación de 01i ya mira el reproductor corregido. Con (a) en DH-44 a DH-46 son 11 archivos.
- (b) Dentro de 01i, que crece y mezcla dos temas.
- (c) Después de 01i.
- (d) No se hace ahora; se registra todo en `ESTADO.md`.

**Lo que va a `docs/ESTADO.md` §3** (lo escribe el orquestador, según lo que decidas):
- «ENVIVO-01g2, comprobación humana: A (reproductor a 360 px), B (pantalla completa) y C («Ir a Recursos»), propuestas en `propuesta-comprobacion-01g2.md` | Según DH-47 | ese archivo».
- Con (e) en DH-44, (b) en DH-45 o (c) en DH-46: la observación queda con destino «ajustes de interfaz tras el piloto».
