# DESIGN — Sistema visual de CMEP Campus Digital

> **Fuente única del sistema visual:** principios, tokens con valor y uso, materiales, tipografía, forma y espacio, foco y contraste, patrones, densidad por rol y tono de los textos.
> Las reglas técnicas (cómo se consumen los tokens en el código, qué componentes existen) están en `CLAUDE.md`, "Sistema de diseño". Lo que se lee y cuándo, en `AGENTS.md`.
> **Todo patrón visual nuevo que cree un encargo se documenta aquí en ese mismo encargo, y el manager lo verifica.**

| Campo | Valor |
|---|---|
| Dirección | **D3 · Vidrio líquido con fondo flotante**, elegida por el humano. Referencia: `docs/design/referencia-direccion-d3.png` |
| Antecedente | Dirección C (papel crema, tinta y superficies planas con bordes), elegida el 2026-09-26 y reemplazada por D3. Su captura se conserva en `docs/design/referencia-direccion-c.png`. Decisión en `docs/ARCHITECTURE.md` §20, D-28 |
| Registrado | 2026-09-27 |
| Estado de aplicación | **DESIGN-01 cerrado el 2026-09-28.** DESIGN-01a (2026-09-27): tokens, materiales con su respaldo sólido, fuentes, `components/ui/` y botón en espera, aplicados en `frontend/src/styles/tokens.css` y los componentes base; incluye el borde de los campos y la corrección del rectángulo grisáceo del login, decididos por el humano tras su comprobación parcial. DESIGN-01b-1 (2026-09-27): fondo con orbes, movimiento, marco, composición, pie y recorte de la sombra. DESIGN-01b-2 (2026-09-27): botón para mostrar u ocultar la contraseña en los 5 formularios, y el cierre de DESIGN-01b (O-7 en código). La comprobación del humano fue una revisión rápida de 7 puntos en navegador (2026-09-28), todos "bien"; el resto queda cubierto por pruebas automáticas, y el contraste por `tokens.test.ts` (`comprobacion-humano.md`, "DESIGN-01 · revisión rápida del humano") |
| Marcas | **captura**: medido en la referencia. **humano**: valor dictado por el humano al elegir D3. **propuesta aprobada (2026-09-27)**: no aparece en la captura ni en lo dictado; se propuso al escribir este documento y el humano lo aprobó el 2026-09-27. La marca se conserva para saber de dónde salió cada valor. **propuesta**: valor nuevo que el humano aún no aprueba; lo confirma o corrige el encargo que lo aplique |

## 1. Referencia

![Dirección D3: dashboard del estudiante](design/referencia-direccion-d3.png)

La captura muestra el dashboard del estudiante en una ventana de 1280 × 800 px (la imagen, de 2560 × 1600, está a densidad 2x). Los colores se midieron pixel a pixel; los tamaños y las distancias, sobre la imagen, redondeados a la escala de 4 px.

La medición confirma el orden de las capas del fondo: el velo va **encima** de los orbes. El orbe azul se ve `#6A7EB4`, y `#22409A` bajo el velo da `#6C7FB8`. El fondo sin orbes se ve `#EEF1F1`, y `#E9EEF3` bajo el velo da `#EEF1F2`.

Los textos de la captura son ilustrativos: mandan los del PRD. Por ejemplo, la barra lateral dice "Calificaciones", no "Notas".

**Qué se conserva de la dirección C:** la tinta del texto, el azul real como acción principal, el verde pino de la marca, los colores suaves de estado, las tres familias tipográficas y el tono. **Qué cambia:** el fondo, las superficies (vidrio en lugar de papel plano con bordes), los radios, los botones en píldora, el botón tinta sobre el bloque destacado, que desaparece, y el borde tinta de los campos, más claro desde el cierre de DESIGN-01a (§3, §5).

## 2. Principios

1. **La legibilidad manda sobre el efecto.** El vidrio y el movimiento existen mientras el texto se lea con holgura. Si una combinación no llega a AA en el peor caso, cambia la superficie, no el requisito (§3, "Contraste verificado").
2. **Vidrio sobre color en movimiento lento.** Paneles de vidrio translúcido sobre un fondo claro con tres orbes de color que se desplazan despacio. El texto nunca toca el fondo: siempre va sobre vidrio o sobre una superficie sólida.
3. **Lo siguiente, primero.** Cada vista abre con lo que la persona tiene que hacer después, dicho con dato, fecha y hora: "Tienes 3 entregas esta semana". Hay un solo bloque destacado y una sola acción principal por vista.
4. **Tinta y dos colores con oficio.** Tinta azul noche para el texto. El azul real es la acción principal, el énfasis y la navegación; el verde pino, la marca y lo logrado. No hay grises neutros: el fondo y los suaves tienen tinte.
5. **La tipografía jerarquiza.** Títulos pesados con interletraje cerrado. El tamaño y el peso ordenan la página, no el color.
6. **El estado se dice con palabras.** "Vence en 2 días", "Entregado", "3 nuevas". El color refuerza el mensaje, nunca lo sustituye.
7. **Calma según el rol; lo denso, opaco.** El estudiante tiene aire y vidrio. Donde se trabaja con tablas (gradebook y administrador) no hay vidrio: las superficies son opacas (§7.2 y §8).

Referencias de carácter (PRD §7): Notion (editorial y cálido), Arc Browser (personalidad propia) y Linear (orden y jerarquía). Google Classroom es referencia solo de arquitectura de información, nunca de estilo.

## 3. Color

### Tokens

**Base**

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--background` | `#E9EEF3` | Color base del fondo, debajo de los orbes y del velo (§7.1) | humano |
| `--background-veil` | `rgb(247 245 239 / 0.35)` | Velo encima de los orbes. **Obligatorio**: sin él, varios textos sobre vidrio no llegan a AA (§3, "Contraste verificado") | humano; orden de capas por captura |
| `--surface` | `#FFFFFF` | Superficies opacas: campos, tablas, capas flotantes, pantallas densas. Respaldo sólido del vidrio y del vidrio fuerte | captura |
| `--foreground` | `#16202E` | Texto principal y títulos. Tinta del borde de 2 px del botón `outline` en contexto opaco (§7.3, §8) | captura |
| `--muted` | `#EFECE3` | Fondos sutiles sólidos: cuadro de fecha neutro, encabezado de tabla, fila bajo el cursor en superficies opacas | captura |
| `--muted-foreground` | `#3D4654` | Texto secundario y metadatos | captura |
| `--border` | `#DDD8CB` | Bordes que separan en superficies opacas: tablas y divisores. **No delimita controles** (§6) | dirección C |
| `--field-border` | `#5A6472` | Borde de 1 px de campos, selects y casillas (se usa a través de `--input`) | criterio (1 px, más claro que la tinta, 3:1 contra el vidrio en el peor caso, `--accent` al enfocar): decisión del humano (2026-09-27). Valor y nombre del token: propuesta (cierre de DESIGN-01a), aprobada (2026-09-28) |
| `--input` | `#5A6472` (apunta a `--field-border`) | Contorno de 1 px de campos, selects y casillas. Al enfocar, el borde pasa a `--accent`, con el mismo grosor | ver `--field-border` |

**Acción, énfasis y marca**

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--primary` / `--primary-foreground` | `#22409A` / `#FFFFFF` | Botón de la acción principal de la vista. Una por vista. **Siempre azul real con texto blanco, nunca tinta**, también dentro del bloque destacado | captura; humano |
| `--accent` / `--accent-foreground` | `#22409A` / `#FFFFFF` | Tarjeta de clase azul, avatar, orbe azul y color del vidrio azul | captura |
| `--accent-soft` | `#E1E7F7` | Texto secundario sobre `--accent` sólido (tarjeta de clase azul). **No va sobre vidrio azul** (§3, "Contraste verificado") | captura |
| `--accent-soft-glass` | `#E8ECF8` | Texto secundario sobre vidrio azul: saludo y siguiente paso del bloque destacado | captura; como token, propuesta aprobada (2026-09-27) |
| `--link` | `#1B3480` | Enlaces ("Ver todas") y elemento activo de la barra lateral | humano; captura |
| `--brand` / `--brand-foreground` | `#1D5B4B` / `#FFFFFF` | Monograma de las pantallas de cuenta, "Campus Digital" en la barra superior, tarjeta de clase verde, insignia "En vivo" y orbe verde | captura |
| `--brand-soft` | `#E1EEE8` | Texto secundario sobre `--brand` | captura |
| `--ring` | `#22409A` (apunta a `--accent`) | Anillo de foco sobre vidrio y superficies claras (§6) | captura |

**Estados**

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--success` / `--success-soft` | `#1D5B4B` / `#E1EEE8` | "Al corriente", entregado, calificado | captura |
| `--warning` / `--warning-soft` | `#7A4F09` / `#F6EBD3` | Con retraso, fecha límite próxima, alumno en riesgo. `#7A4F09` sustituye al `#8A5A0B` de C, que no llega a AA sobre vidrio | humano; captura |
| `--danger` / `--danger-soft` | `#A3341F` / `#F7E4DE` | "Deudor", sin entregar, acceso restringido. **Nunca como texto sobre vidrio al 62 %** | decidido y aprobado por el humano el 2026-09-27 (razón en "Contraste verificado") |
| `--destructive` / `--destructive-foreground` | `#A3341F` / `#FFFFFF` | Errores y acciones destructivas (borrar, dar de baja, restringir). **Nunca como texto sobre vidrio al 62 %** | decidido y aprobado por el humano el 2026-09-27 (razón en "Contraste verificado") |

- `--primary` y `--accent` comparten valor, pero no uso. `--primary` es solo el botón de la acción principal; `--accent`, la identidad azul (tarjeta, avatar, vidrio azul).
- `--link` es más oscuro que `--accent` para mantener AA sobre vidrio con margen.
- Los botones rellenos (`primary` y `destructive`) llevan texto blanco `#FFFFFF`.
- `--brand` y `--success` comparten valor, pero no significado: la marca y la identidad de una clase no comunican estado.
- Los derivados que shadcn espera (`--card`, `--popover`, `--secondary`, `--input`, `--ring`…) apuntan a un token de esta tabla o de "Materiales", nunca a un valor propio.
- Tokens nuevos de la dirección C, aceptados por el humano y vigentes: `--accent-soft`, `--brand`, `--brand-foreground`, `--brand-soft`, `--success-soft`, `--warning-soft` y `--danger-soft`.
- **`--field-border` y `--input` (cierre de DESIGN-01a):** `--input` ya no apunta a `--foreground`. El borde de 2 px color tinta resultaba demasiado pesado, y al enfocar el anillo azul quedaba encima del borde oscuro. El criterio del cambio —1 px, un color más claro que la tinta, 3:1 contra el vidrio en el peor caso y `--accent` al enfocar, con el mismo grosor— es decisión del humano (2026-09-27); el valor `#5A6472` y el nombre del token nuevo, `--field-border`, son propuesta de este cierre, aprobada (2026-09-28). `--input` apunta a `--field-border` con `var()`, como `--ring` apunta a `--accent`. El botón `outline` en contexto opaco del administrador conserva la tinta con el token `--foreground` directamente (no con `--input` ni `--field-border`), así que su aspecto no cambió.
- Tokens nuevos de D3: `--background-veil`, `--link`, `--accent-soft-glass` y los de "Materiales". Cambian de valor respecto de C: `--background` (antes `#F7F5EF`), `--accent-foreground` y `--brand-foreground` (antes `#F7F5EF`) y `--warning` (antes `#8A5A0B`).
- **Derivados (DESIGN-01a, propuesta aprobada (2026-09-28)):** `--card` y `--popover` apuntan a `--surface`, no a un token de vidrio: `Card` pinta el vidrio con la utilidad `vidrio` (no con `bg-card`), y así un componente futuro de shadcn que use `bg-card` sin la utilidad no pinta vidrio sin desenfoque.
- **Tokens nuevos de implementación (DESIGN-01a, propuesta aprobada (2026-09-28)):** `--glass-filter: blur(28px) saturate(170%)`, `--glass-strong-filter: blur(32px) saturate(170%)`, `--glass-accent-filter: blur(30px) saturate(170%)` (los filtros de "Materiales", como variables propias para el respaldo sin `backdrop-filter` y el contexto opaco); `--control-height` (altura de los controles, §8).

### Materiales

Valores dictados por el humano al elegir D3, salvo los marcados como propuesta aprobada (2026-09-27).

| Material | Token | Valor | Uso |
|---|---|---|---|
| Orbe azul | `--orb-blue` | `--accent` (`#22409A`), 620 px, ciclo de 22 s | Fondo (§7.1) |
| Orbe verde | `--orb-green` | `--brand` (`#1D5B4B`), 560 px, ciclo de 26 s | Fondo (§7.1) |
| Orbe suave | `--orb-soft` | `#9FB3E6`, 520 px, ciclo de 30 s | Fondo (§7.1) |
| Vidrio | `--glass` | Blanco al 62 % (`rgb(255 255 255 / 0.62)`), `blur(28px) saturate(170%)` | Paneles, barra lateral y barra superior |
| Vidrio fuerte | `--glass-strong` | Blanco al 78 % (`rgb(255 255 255 / 0.78)`), `blur(32px)`; `saturate(170%)`, propuesta aprobada (2026-09-27) | Lo que va encima de otro vidrio: filas, tarjeta interna del bloque destacado, elemento activo de la barra lateral, botones secundarios |
| Vidrio azul | `--glass-accent` | `#22409A` al 78 % (`rgb(34 64 154 / 0.78)`), `blur(30px)`; `saturate(170%)`, propuesta aprobada (2026-09-27) | Bloque destacado |
| Borde del vidrio | `--glass-border` | 1 px blanco al 75 % (`rgb(255 255 255 / 0.75)`); el grosor de 1 px, propuesta aprobada (2026-09-27) | Vidrio y vidrio fuerte |
| Brillo del filo | `--glass-highlight` | Brillo interior en el filo superior: `inset 0 1px 0 rgb(255 255 255 / 0.9)`; el valor, propuesta aprobada (2026-09-27) | Vidrio, vidrio fuerte y vidrio azul |
| Sombra del vidrio | `--shadow-glass` | Sombra suave: `0 8px 32px rgb(22 32 46 / 0.08)`; el valor, propuesta aprobada (2026-09-27) | Vidrio, vidrio fuerte y vidrio azul |

- **Ninguna opacidad de vidrio baja del 60 %.**
- **Sin `backdrop-filter`** (el navegador no lo soporta): el vidrio y el vidrio fuerte pasan a `--surface` (`#FFFFFF`) y el vidrio azul a `--accent` (`#22409A`), sólidos. Safari necesita además el prefijo `-webkit-backdrop-filter`.
- Los orbes son círculos planos de color sólido, sin brillo ni desenfoque propio. Se ven suaves por el velo y por el vidrio que pasa encima, no por un efecto propio.
- **Implementación (DESIGN-01a, propuesta aprobada (2026-09-28)):** utilidades `vidrio`, `vidrio-fuerte` y `vidrio-azul` en `tokens.css`, con su respaldo sin `backdrop-filter` mediante `@supports not`. Las pantallas densas (hoy, todo `/admin`) marcan su contenedor con `data-material="opaco"`: el vidrio pasa a `--surface` sin tocar ningún componente. `backdrop-blur-*` de Tailwind queda anulado: nadie puede fabricar vidrio fuera de estas utilidades.
- **Implementación (DESIGN-01b, propuesta aprobada (2026-09-28)):** tokens `--orb-blue-size` (620px), `--orb-green-size` (560px), `--orb-soft-size` (520px), `--orb-blue-cycle` (22s), `--orb-green-cycle` (26s) y `--orb-soft-cycle` (30s); estilos del fondo por atributos (`data-fondo`, `data-orbe`, `data-velo`, `data-movimiento`) en `tokens.css`, sin ninguna clase. Sin `--color-background-veil`: el velo se usa como variable CSS, no como utilidad de Tailwind.

### Contraste verificado

Razones de contraste WCAG 2.2. Todo par nuevo se verifica y se agrega aquí. Los valores se redondean hacia abajo.

**Sobre superficies sólidas**

| Texto / fondo | Contraste |
|---|---|
| `--foreground` / `--surface` · `--background` | 16.4 · 14.0 |
| `--muted-foreground` / `--surface` · `--background` · `--muted` | 9.5 · 8.1 · 8.0 |
| `--primary-foreground` / `--primary` (también `--accent-foreground` / `--accent`) | 9.2 |
| `--accent-soft` / `--accent` (tarjeta de clase azul) | 7.4 |
| `--accent-soft-glass` / `--accent` (respaldo sólido del bloque destacado) | 7.8 |
| `--link` / `--surface` · `--muted` · `--accent-soft` | 11.3 · 9.6 · 9.1 |
| `--brand-foreground` / `--brand` | 7.9 |
| `--brand-soft` / `--brand` | 6.6 |
| `--success` / `--surface` · `--success-soft` | 7.9 · 6.6 |
| `--warning` / `--surface` · `--warning-soft` · `--muted` | 7.1 · 6.0 · 6.0 |
| `--danger` / `--surface` · `--background` · `--danger-soft` | 6.8 · 5.8 · 5.5 |
| `--destructive-foreground` / `--destructive` | 6.8 |
| `--destructive` / `--danger-soft` (error de un campo, `ErrorDeCampo`; DESIGN-01a, propuesta aprobada (2026-09-28)) | 5.5 |
| Anillo de foco interior `#FFFFFF` sobre `--primary` (propuesta aprobada (2026-09-27), confirmada en H-04) · `--destructive` (propuesta aprobada (2026-09-28)) | 9.2 · 6.8 |
| Borde de campo `--field-border` (3:1) / `--surface` · `--background` — criterio: decisión del humano (2026-09-27); valor: propuesta (cierre de DESIGN-01a), aprobada (2026-09-28) | 6.0 · 5.1 |

**Sobre vidrio, contra el peor caso.** El cálculo compone las capas como las pinta el navegador:

1. Se toma como fondo el orbe más desfavorable, bajo el velo.
2. Encima se aplica la saturación del vidrio.
3. Sobre eso se pinta el color del vidrio.

Como la saturación puede aplicarse en sRGB o en espacio lineal, el cálculo toma el peor de tres resultados: saturación en sRGB, en lineal o sin aplicar. El desenfoque no cambia el color en el interior de una zona uniforme, y los orbes miden 520 px o más.

Para el texto oscuro, el peor caso es el orbe azul `#22409A`, el más oscuro. Para el texto claro sobre vidrio azul, es el fondo sin orbes.

| Texto | Vidrio (62 %) | Vidrio fuerte (78 %) | Vidrio fuerte sobre vidrio azul (tarjeta interna) |
|---|---|---|---|
| `--foreground` `#16202E` | 10.4 | 12.7 | 11.2 |
| `--muted-foreground` `#3D4654` | 6.0 | 7.3 | 6.5 |
| `--link` `#1B3480` | 7.2 | 8.8 | 7.8 |
| `--warning` `#7A4F09` | 4.5 | 5.5 | 4.9 |
| `--success` / `--brand` `#1D5B4B` | 5.0 | 6.1 | 5.4 |
| `--danger` `#A3341F` | **4.3, no pasa** | 5.3 | 4.7 |
| Contorno de campo `--field-border` (3:1) — criterio: decisión del humano (2026-09-27); valor: propuesta (cierre de DESIGN-01a), aprobada (2026-09-28) | 3.8 | 4.6 | 4.1 |
| Anillo de foco `--ring` (3:1) | 5.8 | 7.1 | 6.3 |
| `--danger` como icono (no texto, 3:1; DESIGN-01a, propuesta aprobada (2026-09-28)) | 4.3 | 5.3 | 4.7 |

| Texto sobre vidrio azul (78 %) | Contraste |
|---|---|
| `#FFFFFF` (titular, anillo de foco) | 5.4 |
| `--accent-soft-glass` `#E8ECF8` | 4.5 |
| `--accent-soft` `#E1E7F7` | **4.3, no pasa** |

Qué se sigue de las tablas:

- **El rojo nunca va como texto directamente sobre vidrio al 62 %** (regla aprobada por el humano el 2026-09-27). Va sobre vidrio fuerte, sobre una superficie sólida o dentro de una insignia o alerta con fondo `--danger-soft`. Esto incluye el mensaje de error de un campo: debajo del campo, sobre una superficie que lo sostenga (§7.3).
- **Sobre vidrio azul, el texto secundario va en `--accent-soft-glass`**, medido en la captura, y no en `--accent-soft`.
- **El velo es obligatorio.** Sin él, en el peor caso sobre vidrio, el aviso baja a 3.4, el verde a 3.8 y el rojo a 3.3.
- **`--warning` cambió por esto:** el `#8A5A0B` de C da 3.7 sobre vidrio y `#7A4F09` da 4.5. Es el par con menos margen: si cambia el vidrio o el velo, se recalcula primero.
- El texto oscuro sobre vidrio fuerte colocado encima de otro vidrio da más contraste que la columna "Vidrio fuerte", que supone el caso sin vidrio debajo.

**Rojo de `--danger` y `--destructive`.** Entre `#A33A2B` y `#A3341F` se elige `#A3341F` porque da más contraste en todos los pares:

| Par | `#A33A2B` | `#A3341F` |
|---|---|---|
| Sobre `--danger-soft` (el sólido más justo) | 5.3 | 5.5 |
| Sobre `--surface` | 6.5 | 6.8 |
| Texto blanco sobre el rojo | 6.5 | 6.8 |
| Sobre vidrio fuerte, peor caso | 5.0 | 5.3 |
| Sobre la tarjeta interna del bloque destacado, peor caso | 4.5 | 4.7 |
| Sobre vidrio (62 %), peor caso | 4.1 | 4.3 |

Solo `#A3341F` conserva margen sobre la tarjeta interna, y ninguno de los dos llega a 4.5 sobre vidrio (62 %). De ahí la regla anterior. `--danger` y `--warning` tienen una luminosidad casi igual: se distinguen por tono y, sobre todo, por su texto. Por eso el estado nunca va solo en color.

**Nota (DESIGN-01a):** `frontend/src/styles/tokens.test.ts` recalcula cada par de esta sección con el método descrito arriba (composición de capas, saturación en sRGB y en lineal, peor de los tres resultados) y falla si algún par no llega a su umbral. Si una prueba de contraste se detiene, el error es de este documento y lo decide el humano; no se cambia un token para que la prueba pase.

`--border` da 1.4:1 contra `--surface`: basta para separar superficies, pero no para delimitar un control, que necesita 3:1. Por eso los campos usan `--input`.

## 4. Tipografía

### Familias

Decididas por el humano el 2026-09-26 y confirmadas para D3 el 2026-09-27.

| Rol | Token | Familia | Pesos | Paquete |
|---|---|---|---|---|
| Títulos | `--font-heading` | Bricolage Grotesque | 500 y 700 | `@fontsource/bricolage-grotesque` |
| Texto | `--font-sans` | Atkinson Hyperlegible Next | 400, 500 y 700 | `@fontsource/atkinson-hyperlegible-next` |
| Códigos de clase | `--font-mono` | Atkinson Hyperlegible Mono | 500 | `@fontsource/atkinson-hyperlegible-mono` |

- **Bricolage Grotesque** viene de la dirección C y se conserva en D3.
- **Atkinson Hyperlegible Next**, del Braille Institute, está diseñada para distinguir letras y cifras parecidas (I, l y 1; O y 0).
- **Atkinson Hyperlegible Mono** es de la misma familia: en un código de clase, confundir la O con el 0 es un error real.

**Paquetes verificados en npm el 2026-09-27:** los tres existen, en la versión 5.3.0 y con licencia OFL-1.1. La verificación del 2026-09-26 encontró, además, los pesos del 200 al 800 en WOFF2 con el subconjunto latino, que incluye á, é, ñ, ¿ y ¡, y una versión variable de cada uno (`@fontsource-variable/…`).

**Reglas de carga:**
- Todas se autoalojan con Fontsource y se sirven desde el propio frontend. Nunca se cargan del CDN de Google Fonts, que no es proveedor aprobado.
- Instalar los paquetes es una dependencia nueva: la aprueba el humano en el encargo que aplique este documento.
- Se cargan solo los pesos de esta tabla.
- **Implementación (DESIGN-01a, propuesta aprobada (2026-09-27)):** seis importaciones en `frontend/src/main.tsx`, antes de `./styles/index.css` (para que Vite resuelva las `url()` relativas de cada `@font-face`): `@fontsource/bricolage-grotesque/latin-500.css` y `latin-700.css`; `@fontsource/atkinson-hyperlegible-next/latin-400.css`, `latin-500.css` y `latin-700.css`; `@fontsource/atkinson-hyperlegible-mono/latin-500.css`. Cada CSS de Fontsource suele declarar el mismo peso en `.woff2` y en `.woff`: en `dist/assets/` aparecen los `.woff2` de estos seis pesos y, junto a ellos, sus `.woff` de respaldo.

**H-01, resultado (2026-09-27):** el humano las vio en pantalla, en `/diagnostico` y en `/login`, a 1280 y a 360 px, y las aprobó:

1. Solo archivos `.woff2` servidos por el propio origen, sin `fonts.googleapis.com` ni `fonts.gstatic.com`.
2. "Atkinson Hyperlegible Next" en el texto y "Bricolage Grotesque" en los títulos.
3. Cifras tabulares (`tabular-nums`) en Atkinson Hyperlegible Next.
4. Lectura cómoda a 16 px y a 360 px de ancho.

El resto de la comprobación de pantallas (H-02 en adelante) queda para la comprobación completa después de DESIGN-01b.

### Escala

En `@theme`, cada tamaño es un token `--text-*` con sus variantes `--line-height`, `--font-weight` y `--letter-spacing`. La escala no cambia respecto de la dirección C.

| Token | Tamaño / interlineado | Peso | Interletraje | Familia | Uso |
|---|---|---|---|---|---|
| `--text-display` | 44 px / 1.05 | 700 | `-0.03em` | títulos | Titular del bloque destacado; uno por vista. A menos de 640 px baja a 32 px |
| `--text-h1` | 28 px / 1.15 | 700 | `-0.02em` | títulos | Título de página; propuesta aprobada (2026-09-27) |
| `--text-h2` | 22 px / 1.2 | 700 | `-0.015em` | títulos | Título de sección ("Mis clases") y día del cuadro de fecha |
| `--text-h3` | 18 px / 1.3 | 500 | `-0.01em` | títulos | Título de tarjeta. El nombre del producto en la barra superior usa este tamaño en 700 |
| `--text-body` | 16 px / 1.5 | 400 | 0 | texto | Texto corrido y campos. Título de fila de entrega, en 700 |
| `--text-small` | 14 px / 1.45 | 400 o 500 | 0 | texto | Metadatos, texto secundario y celdas de tabla. Botones, en 700 |
| `--text-caption` | 12 px / 1.35 | 500 o 700 | 0; +0.04em en mayúsculas | texto | Etiquetas de la barra lateral, insignias, mes del cuadro de fecha |
| `--text-display-compacto` | 32 px / 1.05 | 700 | `-0.03em` | títulos | **Implementación (CLASES-a, propuesta aprobada (2026-10-02)):** el titular del bloque destacado del inicio (estudiante y maestro) usa este token por debajo de 640 px, con `text-display-compacto sm:text-display`, en vez de recalcular `--text-display` con una media query. Mismo interlineado, interletraje y peso que `--text-display`; solo cambia el tamaño |

- El interletraje va en valores CSS literales, con el guion ASCII como signo menos (`-0.03em`). El signo tipográfico `−` no es CSS válido y el navegador ignoraría la declaración sin avisar.
- La familia de títulos solo se usa en 500 y 700.
- Ningún texto mide menos de 12 px.
- Cifras tabulares (`tabular-nums`) en tablas, calificaciones, gradebook, cuadros de fecha y horas.
- Mayúsculas solo en etiquetas de una o dos palabras, como el mes del cuadro de fecha.
- El texto corrido no pasa de unos 70 caracteres por línea (`max-width: 65ch`).

## 5. Forma y espacio

### Radios

Cada tipo de elemento tiene su radio. Los radios por defecto de Tailwind y de shadcn no se usan.

| Token | Valor | Uso | Origen |
|---|---|---|---|
| `--radius-hero` | 24 px | Bloque destacado | humano |
| `--radius-panel` | 22 px | Paneles, barra lateral y tarjeta interna del bloque destacado | humano |
| `--radius-bar` | 20 px | Barra superior | humano |
| `--radius-card` | 16 px | Tarjetas de clase | humano |
| `--radius-row` | 14 px | Filas de lista y elementos de navegación | humano |
| `--radius-date` | 12 px | Cuadros de fecha | humano |
| `--radius-pill` | 999 px | Etiquetas, insignias y botones (píldora) | humano |
| — | círculo (`rounded-full`) | Avatares | humano |

Elementos sin radio dictado, todos propuesta aprobada (2026-09-27):
- Campos y selects: 14 px (`--radius-row`).
- Menús, popovers, selects abiertos y avisos: 14 px.
- Diálogos y contenedor de tabla: 22 px (`--radius-panel`).
- Monograma: 16 px.
- Casillas: 6 px.

### Bordes

- **1 px `--glass-border`** (blanco al 75 %): vidrio y vidrio fuerte.
- **1 px `--input`** (apunta a `--field-border`, más claro que la tinta): campos, selects y casillas. Es el borde que delimita un control. Al enfocar, pasa a `--accent` con el mismo grosor (§6, §7.3). El criterio —1 px, más claro, 3:1 en el peor caso, `--accent` al enfocar— es decisión del humano (2026-09-27); el valor de `--field-border` es propuesta de este cierre, aprobada (2026-09-28).
- **2 px `--foreground`** (tinta): el botón `outline` en contexto opaco del administrador (§7.3, §8). No usa `--input`, que ahora es el borde de los campos.
- **1 px `--border`**: tablas y divisores sobre superficies opacas.

### Sombras

- **Vidrio, vidrio fuerte y vidrio azul:** `--shadow-glass` y el brillo `--glass-highlight` (§3, "Materiales").
- **Capas flotantes** (menú, popover, select abierto, diálogo y aviso de sonner): `--shadow-overlay: 0 8px 24px rgb(22 32 46 / 0.12)`, tinta al 12 %; propuesta aprobada (2026-09-27).
- **Superficies opacas de las pantallas densas:** sin sombra.
- Toda clase `shadow-*` por defecto de Tailwind o de shadcn se sustituye por uno de estos tokens o se elimina.

### Espaciado

La escala es la de Tailwind, múltiplos de 4 px (`--spacing: 0.25rem`). Medidas de la captura en escritorio:

| Elemento | Medida |
|---|---|
| Márgenes de la ventana | 24 px arriba, abajo y a los lados: la barra lateral y la barra superior flotan |
| Barra lateral | 96 px de ancho y todo el alto disponible |
| Entre la barra lateral y el contenido | 20 px |
| Barra superior | 64 px de alto; 24 px de relleno a la izquierda y 12 px a la derecha |
| Separación entre bloques | 20 px |
| Relleno del bloque destacado | 32 px arriba y abajo; 36 px a los lados |
| Tarjeta interna del bloque destacado | 320 px de ancho |
| Columnas del dashboard | proporción 2:1 (clases y entregas), con 20 px entre ellas |
| Relleno de los paneles | 24 px; en el panel de entregas, las filas quedan a 20 px del borde |
| Del título de sección a su contenido | 16 px |
| Tarjetas de clase | altura mínima de 104 px, 20 px de relleno y 12 px de separación |
| Filas de entrega | 16 px de relleno y 12 px de separación |

A menos de 640 px, los márgenes de la ventana bajan a 16 px; propuesta aprobada (2026-09-27).

**Implementación (DESIGN-01b, propuesta aprobada (2026-09-28)):** entre la barra superior, el contenido y el pie, 20 px para estudiante y maestro (el maestro tenía 24 px de separación intermedia: con los 20 px del estudiante, la escala de 4 px no deja un valor entre 16 y 20, así que el maestro pasa a compartir el del estudiante) y 16 px en el administrador (`ESPACIADO_POR_ROL`, `components/layout/data.ts`).

## 6. Foco, contraste y accesibilidad

- **Foco visible** en todo elemento interactivo, solo con `:focus-visible`: contorno sólido de 2 px, separado 2 px del elemento. Sobre vidrio, vidrio fuerte y superficies claras, en `--ring`. Sobre vidrio azul, `--accent` o `--brand` (bloque destacado, tarjetas de clase de color, botón `primary`), en `#FFFFFF`. Nunca se quita el contorno sin poner otro en su lugar.
  - **Botones rellenos (`primary`, DESIGN-01a, propuesta aprobada (2026-09-27), confirmada en H-04; `destructive`, mismo mecanismo, propuesta aprobada (2026-09-28)):** un contorno blanco por fuera del botón quedaría sobre vidrio claro y no se vería. El contorno va 4 px hacia dentro (`-outline-offset-4`) y en el color del texto del botón (`--primary-foreground` o `--destructive-foreground`, ambos `#FFFFFF`): 9.2:1 y 6.8:1 contra el fondo del botón.
  - **Tarjetas de clase de color y bloque destacado (CLASES-a, propuesta aprobada (2026-10-02); cierra S-07 de DESIGN-01):** mismo mecanismo, `focus-visible:-outline-offset-4` y el color del texto de la superficie (`#FFFFFF`). Blanco sobre `--brand` (verde): 7.9:1; sobre `--accent` (azul): 9.2:1; sobre vidrio azul (bloque destacado): 5.4:1, peor caso. En la tarjeta blanca no hay superficie de color: el foco es el `--ring` global, por fuera del elemento.
- **Contraste mínimo:** 4.5:1 en texto normal; 3:1 en texto grande (24 px o más, o 18.66 px en 700), en bordes de controles y en el indicador de foco. Sobre vidrio se verifica contra el peor caso (§3).
- **Texto nunca directo sobre el fondo con orbes.** Siempre sobre vidrio o sobre una superficie sólida.
- **Controles:** los campos llevan borde `--input`. Los botones se identifican por su texto; su borde de vidrio no necesita 3:1 (WCAG 1.4.11 no lo exige cuando el texto identifica el control).
- **Tamaño de los objetivos:** 44 × 44 px en las vistas de estudiante y maestro; en las pantallas densas, 36 px desde 768 px de ancho y 44 px por debajo de ese corte (decisión del humano, 2026-09-27; el corte de 768 px, propuesta aprobada (2026-09-28): coincide con el punto en que la barra lateral pasa a barra inferior, §7.4). WCAG 2.2 pide al menos 24 px.
  - **Casilla de selección en una tabla densa (ADMIN-01g, propuesta aprobada (2026-11-10); M-26):** la casilla es la nativa (`<input type="checkbox">`, 16 px, `accent-primary`, con el borde y el foco del navegador), dentro de una `<label>` que mide lo que un control (`size-(--control-height)`: 44 px, y 36 px desde 768 px en contexto denso). La etiqueta es el área pulsable de esta sección; su nombre accesible es un texto `sr-only` dentro de la etiqueta ("Seleccionar a {nombre}", "Seleccionar los de esta página"). La usan las casillas de `/admin/estado-pago` (§7.9).
- **Estado** siempre con texto o icono, además del color.
- **Movimiento:**
  - Las transiciones de la interfaz duran 150 ms o menos y solo cambian color y fondo. Excepción (propuesta, 2026-10-02): el indicador de un control segmentado o de pestañas (§7.3) se desliza con `transform` en 200 ms.
  - La única animación decorativa son los orbes del fondo, con sus reglas (§7.1).
  - Con `prefers-reduced-motion: reduce`, los orbes quedan quietos, el indicador de carga deja de girar y conserva su texto, y el indicador de un control segmentado cambia sin transición.
- **Sin `backdrop-filter`**, las superficies de vidrio pasan a sólidas (§3, "Materiales"). La interfaz sigue siendo legible y usable sin el efecto.
- **Botones con una petición en vuelo (DESIGN-01a, propuesta aprobada (2026-09-28)):** el patrón es `enEspera` en `Button` (`components/ui/button.tsx`), nunca `disabled`:
  1. El botón no lleva `disabled`; lleva `aria-disabled="true"` y `aria-busy="true"`, conserva el foco y sigue en el orden de tabulación.
  2. Su `onClick` intercepta el evento (`preventDefault`, sin llamar al manejador recibido): cubre el clic, Enter y Espacio sobre el botón, y el envío implícito con Enter desde un campo.
  3. Muestra un indicador de carga (`LoaderCircle`, `aria-hidden`, `motion-reduce:animate-none`) antes del texto; el texto y el nombre accesible no cambian.
  4. El doble envío queda cubierto en capas: el clic interceptado, la guarda del manejador (`if (mutacion.isPending) return`) y, donde hace falta un candado síncrono entre el clic y el primer repintado, una referencia (`enviandoRef`). El candado síncrono (`enviandoRef`) se usa cuando un envío duplicado tendría un efecto que no se puede repetir sin daño (crear una cuenta, mostrar una contraseña temporal, revocar un enlace). Las acciones idempotentes en el servidor quedan cubiertas por `enEspera` y la guarda del manejador (propuesta aprobada (2026-10-05), arbitraje de T-03 de CLASES-02c).
  `disabled` queda para un control que no está disponible, no para una petición en vuelo.

## 7. Patrones

### 7.1 Fondo con orbes

**Capas, de abajo arriba:**
1. `--background` (`#E9EEF3`).
2. Los tres orbes.
3. El velo `--background-veil`.
4. El contenido, siempre sobre vidrio o sólido.

El fondo ocupa toda la ventana, queda fijo detrás del contenido, no recibe el puntero y es invisible para los lectores de pantalla.

**Orbes**

| Orbe | Color | Diámetro | Ciclo | Posición en la captura |
|---|---|---|---|---|
| Azul real | `--orb-blue` | 620 px | 22 s | Arriba a la izquierda, detrás de la barra lateral |
| Verde pino | `--orb-green` | 560 px | 26 s | A la derecha, a media altura, cortado por el borde |
| Azul suave | `--orb-soft` | 520 px | 30 s | Abajo al centro, cortado por el borde |

- **Animación:** cada orbe se desplaza y escala en un ciclo infinito de ida y vuelta, con `ease-in-out`, **solo con `transform`**. Nunca se animan el color, la opacidad, el tamaño en px ni un desenfoque. La amplitud es propuesta aprobada (2026-09-27): hasta 60 px de desplazamiento y escala entre 0.92 y 1.08.
- **Rendimiento:** solo los orbes llevan `will-change: transform`. No se agregan más orbes ni capas animadas (el indicador de un control segmentado, §7.3, usa solo `transition-transform`, sin `will-change`).
- **Movimiento reducido:** con `prefers-reduced-motion: reduce`, los orbes quedan quietos en su posición de la captura (`animation: none`).
- **Posición y trayectoria (DESIGN-01b, propuesta aprobada (2026-09-28); S-05):** medidas sobre la captura de 1280 × 800. Azul con centro en (190, 150) px de la ventana; verde con centro a 1144 px del borde izquierdo y a media altura; suave con centro horizontal cerca del medio y solo 122 px visibles abajo. El 0 % del ciclo es la posición de la captura; el desplazamiento máximo es de 60 px y la escala va de 0.92 a 1.08, con `alternate` para la ida y vuelta.
- **Cómo se decide el movimiento (DESIGN-01b):** `orbesEnMovimiento(pathname)` (`components/layout/lib.ts`) compara la ruta actual, sin distinguir mayúsculas y sin la barra final, contra `RUTAS_CON_ORBES_EN_MOVIMIENTO` (`components/layout/data.ts`; S-03).
- **Pantallas quietas: pausadas, no detenidas (S-04):** en una pantalla sin movimiento los orbes se pausan (`animation-play-state: paused`), así que al llegar desde una pantalla en movimiento se detienen donde estaban, sin salto; al entrar directo quedan en su posición de la captura.
- **Montaje (DESIGN-01b):** el fondo se monta una sola vez, fuera del router (`app/fondo-de-la-app.tsx`, montado en `main.tsx`), así no se reinicia al navegar y se ve también mientras las guardas cargan.

**Alcance por pantalla**

| Pantallas | Orbes | Superficies | Rutas hoy (DESIGN-01b) |
|---|---|---|---|
| Login e inicio de estudiante y de maestro (dashboards) | En movimiento | Vidrio | `/login`, `/estudiante`, `/maestro` |
| Pantallas de trabajo: detalle de tarea, crear y editar tarea (propuesta aprobada (2026-10-11)), calificar, calendario, clase en vivo (la antesala: programar, entrar y la lista de grabaciones; el aula es la de BigBlueButton y no se pinta con nuestros componentes; si se abre en una pestaña nueva o embebida lo decide ENVIVO; propuesta (DOCS-05)), crear/editar clase y las páginas de una clase (sus secciones, §7.16, y las pantallas que cuelgan de ellas, salvo el gradebook, en la fila siguiente; CLASES-03c) | Quietos | Vidrio | `/estudiante/clases/*`, `/maestro/clases/*` (CLASES-a; propuesta (CLASES-02c): `/maestro/clases/nueva` se retira, las clases las crea el administrador); "Mis calificaciones" del alumno, `/estudiante/clases/:id/calificaciones`, es pantalla de trabajo con vidrio (§7.29; CALIFICACIONES-01d, propuesta aprobada (2026-10-26)) |
| Gradebook y todas las vistas del administrador | Quietos; propuesta aprobada (2026-09-27) | **Opacas: sin vidrio** | `/admin`, `/admin/maestros` (AUTH-03b); `/admin/clases`, `/admin/clases/nueva` y `/admin/clases/*` (propuesta (CLASES-02c)); `/admin/usuarios`, `/admin/usuarios/:usuarioId`, `/admin/estado-pago` y `/admin/movimientos` (ADMIN-01f y 01g, propuesta aprobada (2026-11-10)); los diálogos del administrador, que llevan su propio contexto opaco en el portal (§7.11); `/maestro/clases/:id/calificaciones` y `/admin/clases/:id/calificaciones`, el gradebook: su contenido es opaco y el encabezado y las secciones de la clase conservan su material (§7.28; CALIFICACIONES-01d, propuesta aprobada (2026-10-26)) |
| Demás pantallas: registro, recuperar, restablecer y establecer contraseña, cambio obligatorio, acceso restringido, diagnóstico y registro de maestro por enlace (AUTH-03b) | Quietos | Vidrio | `/registro`, `/recuperar`, `/restablecer`, `/establecer-contrasena`, `/cambiar-contrasena`, `/acceso-restringido`, `/diagnostico`, `/registro-maestro` |

Una pantalla nueva que no esté en la tabla tiene los orbes quietos. Su encargo la agrega aquí.

### 7.2 Superficies de vidrio

| Superficie | Material | Dónde |
|---|---|---|
| Panel | Vidrio (62 %), `--radius-panel` | Paneles de contenido ("Mis clases", "Próximas entregas"), formularios de las pantallas de cuenta |
| Barra lateral | Vidrio, `--radius-panel` | Marco (§7.4) |
| Barra superior | Vidrio, `--radius-bar` | Marco (§7.4) |
| Elemento sobre vidrio | Vidrio fuerte (78 %) | Filas, tarjeta de clase blanca, tarjeta interna del bloque destacado, elemento activo de la barra lateral, botones secundarios, píldora de avisos |
| Bloque destacado | Vidrio azul (78 %), `--radius-hero` | §7.5 |
| Superficie opaca | `--surface` | Pantallas densas, campos, capas flotantes |

**Reglas de legibilidad:**
- El texto nunca va directo sobre el fondo con orbes: siempre sobre vidrio o sólido.
- Ninguna opacidad de vidrio baja del 60 %.
- Enlaces en `--link`; texto de aviso en `--warning` (`#7A4F09`).
- El texto rojo no va sobre vidrio (62 %) (§3).
- Sobre vidrio azul, solo `#FFFFFF` y `--accent-soft-glass`.
- Todo par nuevo sobre vidrio se verifica contra el peor caso (§3) antes de usarse.
- En pantallas densas (gradebook y administrador) no hay vidrio.
- **Implementación (DESIGN-01a, propuesta aprobada (2026-09-28)):** cada material es una utilidad de `tokens.css` (`vidrio`, `vidrio-fuerte`, `vidrio-azul`), nunca `backdrop-blur-*` suelto. Una pantalla densa marca su contenedor con `data-material="opaco"` (`ContenedorRol`, solo para el rol `admin`): las tres utilidades quedan en `--surface` sin que sus consumidores cambien de clase.
- **Contenedor con desplazamiento propio (DESIGN-01b, propuesta aprobada (2026-09-28); sustituye al alivio parcial de 01a):** las superficies de vidrio dentro de un contenedor con `overflow` propio no llevan sombra (utilidad `sin-sombra-de-vidrio` en el contenedor, que redefine `--shadow-glass`; se quedan el borde y el brillo del filo). La sombra la da el panel que lo contiene, que no está dentro de ningún recorte. Así la sombra nunca se corta en seco.
- **Lo fijo nunca dentro del vidrio (DESIGN-01b):** un `backdrop-filter` convierte a su elemento en bloque contenedor de lo fijo (`position: fixed`) que tenga dentro. El fondo con orbes se monta fuera del router, y la barra inferior cuelga de un contenedor sin vidrio.
- **Panel de anuncios del login (DESIGN-01b, propuesta aprobada (2026-09-28)):** panel de vidrio con una lista desplazable de filas de vidrio fuerte (`sin-sombra-de-vidrio` en la lista), con nombre accesible del título y enfocable con Tab; compacto arriba en móvil (RF-06).
- **Pantallas de cuenta (DESIGN-01b, propuesta aprobada (2026-09-28)):** panel de vidrio centrado en la ventana, con el monograma (`Monograma`) encima del título.
- **Lista de compañeros (CLASES-b, propuesta aprobada (2026-10-02)):** excepción a "Elemento sobre vidrio". Las filas de `PersonasView` (`ListaPersonas`) van **sin vidrio fuerte**, separadas por divisores de 1 px en `--border` dentro del panel. Son filas de solo lectura, sin acción, y un vidrio fuerte por fila recargaría una lista de 30 nombres. **Correo (propuesta (CLASES-02d)):** bajo el nombre de cada maestro y compañero va su correo, en `--text-small` y `--muted-foreground`, texto plano (sin `mailto:`) y con `wrap-anywhere`, para que un correo largo sin espacios no desborde el panel a 360 px. La sección de maestros se titula "Maestro" con uno y "Maestros" con dos. Nunca el estado de pago ni la restricción.

### 7.3 Controles

| Variante | Aspecto | Cuándo |
|---|---|---|
| `primary` | Fondo `--primary` (azul real, sólido), texto `--primary-foreground` (blanco) en 700, píldora | La acción principal; una por vista. También dentro del bloque destacado |
| `outline` (por defecto) | Vidrio fuerte, borde `--glass-border`, texto `--foreground` en 700, píldora | Todo lo demás. En pantallas densas: fondo `--surface` con borde 2 px `--foreground` (tinta); propuesta aprobada (2026-09-27); el token cambió de `--input` a `--foreground` en el cierre de DESIGN-01a, porque `--input` pasó a ser el borde, más claro, de los campos |
| `destructive` | Fondo `--destructive` (sólido), texto `--destructive-foreground`, píldora | Borrar, dar de baja, restringir |
| `ghost` | Sin fondo ni borde; vidrio fuerte bajo el cursor (en pantallas densas, `--muted`) | Acciones terciarias en línea |
| `link` | Texto `--link`, subrayado bajo el cursor | Navegación dentro del texto ("Ver todas") |

- Los botones miden 44 px de alto (`--control-height`); en pantallas densas, 36 px desde 768 px de ancho y 44 px por debajo (§6, §8); en acciones en línea, 36 px fijo (tamaño `sm`). Texto `--text-small` en 700. **Excepción (ADMIN-01g, propuesta aprobada (2026-11-10); M-26):** las acciones de una fila y de la barra de lote de una tabla densa usan el tamaño por omisión (`--control-height`), no `sm`, para que por debajo de 768 px midan 44 px (§6, §7.9).
- **No hay botón tinta.** El botón sobre el bloque destacado de la dirección C desaparece: la acción principal del bloque va en `primary` azul sobre la tarjeta interna de vidrio fuerte (§7.5).
- Los campos miden 44 px de alto (36 px en pantallas densas desde 768 px de ancho; 44 px por debajo de ese corte, como en §6 y §8), con fondo `--surface` (sólido, también sobre vidrio), texto `--text-body` y etiqueta visible arriba.
- **Borde de un campo (cierre de DESIGN-01a):** 1 px `--input` (apunta a `--field-border`), más claro que la tinta (§3, §5); el criterio es decisión del humano (2026-09-27), el valor es propuesta de este cierre, aprobada (2026-09-28). Al enfocar, el borde pasa a `--accent`, con el mismo grosor, para que el campo no salte; el anillo de foco de §6 se queda, por fuera. Un campo inválido usa `--destructive` en vez de `--input`, con el mismo grosor: si se enfoca, conserva el borde `--destructive` y lleva el anillo azul por fuera.
- **Etiqueta de un campo (DESIGN-01a, propuesta aprobada (2026-09-28)):** `Label` (`components/ui/label.tsx`), `--text-small` en 700 sobre `--foreground`.
- **Error de un campo (DESIGN-01a, propuesta aprobada (2026-09-28); decide entre las tres opciones que dejaba abierta esta sección):** `ErrorDeCampo` (`components/error-de-campo.tsx`) pinta el mensaje sobre un fondo `--danger-soft` sólido, con icono `CircleAlert` y `--destructive` como texto (5.5:1, "Contraste verificado"), en vez de texto rojo suelto. Así, el rojo no toca el vidrio (que no llega a AA sobre vidrio al 62 %) sin importar dónde esté el formulario en la pantalla.
- **`hover` (DESIGN-01a, propuesta aprobada (2026-09-28); no estaba en este documento):** `primary` y `destructive`, su fondo al 90 %; `outline`, de vidrio fuerte a `--surface` (en pantallas densas, a `--muted`); `ghost`, a vidrio fuerte (en pantallas densas, a `--muted`).
- **Enlaces sueltos fuera de una frase** (por ejemplo, "¿Olvidaste tu contraseña?", "Crear cuenta"), que no entran en la excepción de objetivo mínimo de WCAG 2.5.8 por ir dentro de texto corrido: tamaño `enlace` de `Button`, con altura mínima de 44 px (DESIGN-01a, propuesta aprobada (2026-09-28)).
- **Campo de contraseña (DESIGN-01b; nombre y estado: decisión del humano, 2026-09-27; aspecto: propuesta aprobada (2026-09-28)):** botón de ojo dentro del campo, a la derecha, 44 px, `ghost`; icono `Eye`/`EyeOff` en `--foreground` (16.4 sobre `--surface`); **nombre fijo por campo** ("Mostrar contraseña" si el formulario tiene un solo campo; si tiene varios, el nombre de su campo: "Mostrar contraseña nueva", "Mostrar confirmación de contraseña" y "Mostrar contraseña temporal" (retirado en AUTH-03a: el cambio obligatorio ya no pide la temporal), confirmados por el humano), como texto visualmente oculto dentro del botón y nunca como atributo de etiqueta; el estado, en el atributo de presionado; vuelve a ocultarse al enviar el formulario, también si la validación en cliente falla; no mueve el cursor del campo; no cambia el `autocomplete`; sin corrector ortográfico.
- **Campo de texto largo (AUTH-03c, propuesta), `components/ui/textarea.tsx`:** el mismo borde, fondo y estado inválido que un campo de una línea, foco resuelto igual (`focus-visible:border-accent`, sin anillo propio); `--text-body` (16 px, también en la densidad del administrador); altura por número de filas, no fija; se redimensiona solo en vertical (`resize-y`). Lo usa `FormularioInvitacionMasiva` (`features/admin/components/formulario-invitacion-masiva.tsx`).
- **Una vista con dos paneles de acción tiene un solo `primary`** (AUTH-03c): en `/admin/maestros`, "Enviar invitaciones" es la acción principal y "Generar enlace" pasa a `outline`.
- **Control segmentado o de pestañas (propuesta (2026-10-02), decisión del humano):** regla para todo control segmentado o de pestañas; la implementan `SeccionesDeClase` (§7.16; desde CLASES-03, con el indicador medido de "Secciones de una clase, a su ancho natural", abajo) y, desde CLASES-02d y hasta CLASES-03d, el grupo "Tipo de publicación" (abajo); los controles de dos botones de `FormularioTarea` ("Entregas después de la fecha límite", abajo, y "Cómo se entrega", §7.21) siguen el mismo patrón. El grupo va en vidrio (`Card`, con `rounded-card` y `p-1`) y el indicador de la opción activa es un elemento `aria-hidden` con `rounded-row` que se desliza con `transform` (`translate`) y `transition-transform` de 200 ms, sin transición con `prefers-reduced-motion: reduce` (`motion-reduce:transition-none`). El estado activo se dice además con `aria-current` (en una navegación) o `aria-pressed` (en una elección) y con el color del texto, nunca solo con la posición del indicador. **Sin opción activa no hay indicador:** por ejemplo, `/admin/clases/:claseId/editar` dentro de la clase no activa ninguna sección, y el indicador no se monta. **Con tres opciones y en contexto opaco (propuesta (CLASES-02c)):** el indicador mide un tercio y se traslada una posición por opción (`translate-x-full` y `translate-x-[200%]`); en contexto opaco (`data-material="opaco"`) usa `--accent-soft` en vez de `--surface`, porque sobre `--surface` no se vería (el texto activo sigue en `--link`, 9.1 sobre `--accent-soft`, §3). **Con cuatro opciones y desplazamiento horizontal (propuesta aprobada (2026-10-11)):** el indicador mide un cuarto (`w-1/4`, rejilla `grid-cols-4`) y se traslada con `translate-x-full`, `translate-x-[200%]` y `translate-x-[300%]`. Si el grupo no cabe (hasta CLASES-03, las cuatro secciones del administrador a 360 px), el panel del grupo se desplaza en horizontal dentro de sí mismo (`max-w-full overflow-x-auto`, con el contenido a su ancho natural, `w-max`); la página nunca. **Con cinco opciones (CALIFICACIONES-01d, propuesta aprobada (2026-10-26)):** el indicador mide un quinto (`w-1/5`, rejilla `grid-cols-5`) y se traslada con `translate-x-full`, `translate-x-[200%]`, `translate-x-[300%]` y `translate-x-[400%]`; hasta CLASES-03, con cuatro opciones (estudiante y maestro, con "Calificaciones") seguía la regla de cuatro. El desplazamiento horizontal del grupo es el mismo.
- **Secciones de una clase, a su ancho natural (propuesta (DOCS-04); fijada en propuesta (CLASES-03c)):** desde CLASES-03, las secciones de una clase (seis hasta FORO-01, siete después) no usan columnas iguales: cada opción mide su ancho natural (`flex`, `shrink-0`, `whitespace-nowrap`) y el indicador toma la posición y el ancho de la opción activa, medidos en la página, con dos variables CSS del propio indicador (`translate-x-(--indicador-x)` y `w-(--indicador-ancho)`). Solo la posición se desliza (`transition-transform`, 200 ms, `motion-reduce:transition-none`); el ancho cambia sin transición. Se vuelve a medir al cambiar de sección, al cambiar el tamaño del grupo y al cargar las fuentes. Mismo `rounded-row`, mismo color por contexto (`--surface`; en opaco, `--accent-soft`) y mismo estado por `aria-current` y color del texto; sin opción activa no hay indicador. Si el grupo no cabe, se desplaza en horizontal dentro de sí mismo (`max-w-full overflow-x-auto`, contenido `w-max`), nunca la página, y al entrar la opción activa queda a la vista. Las reglas de tres, cuatro y cinco opciones de arriba quedan para los controles de columnas iguales; las secciones de la clase ya no las usan. **Excepción a "ningún valor suelto" (Enmienda 1, N-07):** las dos variables medidas (`--indicador-x` y `--indicador-ancho`), escritas en el atributo `style` del indicador, son la única excepción en `features/`: son una medida de la página en ese momento (posición y ancho de una opción), no un valor de diseño, así que no hay token que las represente. No es precedente para usar `style` en otro lugar; cualquier otro uso necesita su propia decisión en este documento.
- **Control segmentado de dos botones para elegir un tipo (CLASES-c, propuesta aprobada (2026-10-02); regla del control segmentado desde propuesta (CLASES-02d)):** un `<div role="group">` con nombre accesible ("Tipo de publicación") en vidrio fuerte (`vidrio-fuerte`, `rounded-card`, `p-1`; va dentro del panel del formulario, que ya es una `Card`, así que no es otra `Card`: "Elemento sobre vidrio", §7.2), con un indicador `aria-hidden` (`rounded-row`, `--surface`; en contexto opaco, `--accent-soft`) que se desliza bajo el botón presionado (regla del control segmentado, arriba, con `motion-reduce:transition-none`). Dos botones `ghost`, `size="sm"`, cada uno con `aria-pressed`; el presionado lleva texto `--link` y un icono `Check` delante del texto, para que el estado no dependa del color ni solo de la posición del indicador. Hasta CLASES-03d, el botón principal del formulario cambiaba su objeto según el tipo elegido ("Publicar anuncio" o "Publicar material") y lo usaba `FormularioPublicacion` (`features/clases/components/formulario-publicacion.tsx`); desde CLASES-03d, el formulario de Avisos solo publica anuncios (§7.18) y los recursos se publican en "Recursos" (§7.30). El patrón sigue vigente: lo usan los controles de dos botones de `FormularioTarea`, "Entregas después de la fecha límite" (abajo) y "Cómo se entrega" (§7.21).
- **Selector de una lista corta, `components/ui/native-select.tsx` (propuesta aprobada (2026-10-11)):** un `<select>` nativo (el menú abierto lo dibuja el sistema, así que funciona con teclado, lector de pantalla y teléfono sin más código) con el mismo borde, fondo `--surface`, altura `--control-height`, texto `--text-body`, foco (`focus-visible:border-accent`, anillo de §6 por fuera) y estado inválido (`aria-invalid`, borde `--destructive`) que un campo de una línea (`Input`). A la derecha, un chevron `ChevronDown` decorativo (`aria-hidden`, `--foreground`, sin eventos de puntero). Etiqueta visible arriba (`Label`) y `ErrorDeCampo` debajo, como cualquier campo. Con una elección obligatoria que aún no se hizo, la primera opción es una opción vacía explícita ("Elige una categoría"): el navegador nunca elige en silencio. Lo usa `FormularioTarea` (categoría y tema).
- **Control segmentado de dos botones para una política (propuesta aprobada (2026-10-11)):** "Entregas después de la fecha límite" ("Aceptar con retraso" / "No aceptar") usa el mismo patrón del control segmentado de dos botones de arriba: grupo `role="group"` nombrado por su rótulo visible (`aria-labelledby`), `vidrio-fuerte`, `rounded-card`, `p-1`, indicador `aria-hidden` que se desliza, dos botones `ghost` `size="sm"` con `aria-pressed` y `Check` delante del texto del presionado. Aquí el panel del formulario ya es una `Card`, así que el grupo es un elemento sobre vidrio (§7.2). Lo usa `FormularioTarea`.
- **Control segmentado de dos botones en contexto opaco (ADMIN-01c, propuesta aprobada (2026-11-10)):** "Activas" / "Archivadas" de `/admin/clases` (`ClasesAdminView`, `features/clases/clases-admin-view.tsx`) sigue el patrón de arriba: `<div role="group">` con el nombre accesible "Estado de las clases" (Enmienda 10), `vidrio-fuerte`, `rounded-card`, `p-1`, dos columnas iguales, indicador `aria-hidden` que se desliza (en el contexto opaco del administrador, `--accent-soft`; el vidrio fuerte vale `--surface`, §3), dos botones `ghost` `size="sm"` con `aria-pressed` y `Check` delante del texto del presionado. Cambia la lista de la misma vista, no la ruta. **Propuesta (ADMIN-01f):** el estado de pago de la ficha de un alumno (`EstadoDePagoDeCuenta`, `features/admin/components/estado-de-pago-de-cuenta.tsx`) usa el mismo control, "Al corriente" / "Deudor", con el grupo nombrado por su título visible "Estado de pago" (`aria-labelledby`) y un botón "Guardar" (`outline`, `enEspera`).

### 7.4 Marco: barra lateral y barra superior

Las dos barras flotan sobre el fondo, a 24 px de los bordes de la ventana.

**Barra lateral**

- 96 px de ancho, de vidrio, `--radius-panel`.
- La barra empieza en el primer destino ("Inicio"; propuesta, decisión del humano (2026-10-02)): ya no lleva el monograma. `Monograma` se conserva solo en las pantallas de cuenta (§7.2).
- Elementos apilados de 72 × 60 px, `--radius-row` y 12 px entre ellos: icono de lucide de 20 px con su etiqueta en `--text-caption` debajo.
  - **Activo:** vidrio fuerte, icono y etiqueta en `--link` y `aria-current="page"`.
  - **Inactivo:** icono y etiqueta en `--foreground`; vidrio fuerte bajo el cursor.
- Solo muestra los destinos del rol. Los fija el encargo de cada módulo.
- Por debajo de 768 px pasa a una barra inferior fija de 64 px, de vidrio, con los mismos elementos; propuesta aprobada (2026-09-27). En la barra del administrador, que es opaca, la lista de destinos se desplaza en horizontal si no cabe (tiene siete), sin mover la página, y al entrar a cada pantalla deja el destino activo entero a la vista; cuando cabe, va centrada. Esa lista no lleva sombra de vidrio (§7.2, "Contenedor con desplazamiento propio") y el foco de sus destinos va por dentro (`-outline-offset-2`), para que el desplazamiento no lo recorte. La barra del alumno y del maestro, con un solo destino, no se desplaza y conserva la sombra y el anillo de foco de siempre (ENVIVO-01h2).
- En pantallas densas, la barra es opaca (`--surface`) y el elemento activo usa `--accent-soft`; propuesta aprobada (2026-09-27).

**Barra superior**

- 64 px de alto, de vidrio, `--radius-bar`.
- A la izquierda, el nombre del producto en `--text-h3` 700: "CMEP" en `--foreground` y "Campus Digital" en `--brand`.
- A la derecha:
  - El botón de avisos: píldora de vidrio fuerte de 44 px de alto, con campana y conteo en palabras ("3 nuevas"). Nunca un punto de color sin texto.
  - El avatar: círculo de 44 px, `--accent`, iniciales en `--accent-foreground`.
- En pantallas densas, la barra es opaca (`--surface`); propuesta aprobada (2026-09-27).

**Implementación (DESIGN-01b, propuesta aprobada (2026-09-28), salvo lo ya marcado como aprobado arriba):**
- Una sola `nav` (`BarraNavegacion`) que es la barra lateral desde 768 px y la barra inferior fija por debajo, flotante a 16 px de los bordes de la ventana, el margen de la ventana en pantallas angostas (§5); desde 768 px, la barra lateral y la barra superior flotan a 24 px, como dice el inicio de esta sección. Entre 640 y 767 px el margen también es de 16 px, y no de 24 como pide §5, porque cambia en el mismo corte que la barra (DESIGN-01b, propuesta aprobada (2026-09-28)), con elementos de 72 × 56 px en la barra inferior y 72 × 60 px en la barra lateral.
- Destinos de hoy: "Inicio" hacia `/estudiante` o `/maestro`; el administrador tiene tres, "Cuentas" hacia `/admin` y "Maestros" hacia `/admin/maestros` (AUTH-03b) y "Clases" hacia `/admin/clases` (propuesta (CLASES-02c); `DESTINOS_POR_ROL`, `components/layout/data.ts`). Cada destino declara si queda activo solo en su ruta exacta o también en sus subrutas (`coincidencia`, obligatorio): "Clases" del administrador, en sus subrutas (`/admin/clases`, `/admin/clases/nueva` y `/admin/clases/:id/…`); "Inicio", "Cuentas" y "Maestros", solo en la exacta (propuesta (CLASES-02c)). **Desde ADMIN-01 (ADMIN-01f y 01g, propuesta aprobada (2026-11-10)):** el administrador tiene seis destinos, en este orden: "Inicio" (`/admin`, el dashboard, §7.33; sustituye a "Cuentas"), "Usuarios" (`/admin/usuarios`, también en sus subrutas: la ficha de una cuenta), "Estado de pago" (`/admin/estado-pago`), "Clases" (`/admin/clases`, en sus subrutas), "Maestros" (`/admin/maestros`), "Movimientos" (`/admin/movimientos`) y "En vivo" (`/admin/en-vivo`, en sus subrutas; ENVIVO-01h); los demás, solo en su ruta exacta. El destino activo se decide sin la barra final de la ruta (`/admin/` marca "Inicio"; ADM-1G08), en la barra de los tres roles.
- Avatar decorativo (`AvatarUsuario`) con las iniciales de `inicialesDe(nombre)` (`lib/format.ts`).
- Sin botón de avisos todavía (llega con el módulo `notificaciones`).
- **Barra superior por debajo de 640 px (S-12):** no caben el nombre del producto, el avatar, el nombre de la persona y "Cerrar sesión" con texto. El nombre y el rol quedan solo para lectores de pantalla, el avatar se oculta y "Cerrar sesión" muestra solo su icono (su nombre accesible no cambia).
- **Lista de clases de la barra (propuesta (CLASES-02d); decisión del humano P-02 A; sustituye a la viñeta de CLASES-a, R-01 de DESIGN-01):** el estudiante y el maestro tienen un solo destino "Inicio" y, debajo, la lista de sus clases (`ListaDeClases`, `components/layout/lista-de-clases.tsx`, con su hook en `components/layout/hooks.ts` y la consulta en `services/clasesService.ts`: una página de hasta 100 clases de `inscritas` o `impartidas`). Va dentro de la misma `nav`, separada por una línea de 1 px en `--glass-border`, con el título "Mis clases" en `--text-caption` 700 y una `<ul aria-label="Mis clases">` con desplazamiento propio (`min-h-0 flex-1 overflow-y-auto`, `sin-sombra-de-vidrio`), así que las primeras clases se ven y el resto se alcanza con el desplazamiento. Cada clase es un `NavLink` sin `end` de 72 × 60 px, `--radius-row`: una insignia de 28 × 28 px con las iniciales del nombre (`inicialesDe`, `--text-caption` 700, `aria-hidden`) en el color de la variante de su tarjeta (§7.6: verde `--brand` con `--brand-foreground`, azul `--accent` con `--accent-foreground`, blanca con vidrio fuerte y `--foreground`; `varianteDeClase`, `lib/variante-de-clase.ts`) y el nombre debajo, en `--text-caption`, en una sola línea recortada (`truncate`). El texto del enlace y su `title` son el nombre completo: el recorte es solo visual y dos clases con las mismas iniciales se distinguen por el nombre. Activo e inactivo como los destinos de arriba, con `aria-current="page"` en cualquier página de esa clase (sus secciones, §7.16, y las demás pantallas de la clase; CLASES-03c); dentro de una clase "Inicio" **no** se marca activo (`end`) y cada página de clase lleva su propio enlace "Volver a mis clases" (§7.16). El foco de un enlace va por dentro (`-outline-offset-2`) porque la lista recorta lo que se sale de ella.
  - **Estados, en orden:** error sin datos, un botón `ghost` "Reintentar" (icono `RotateCw`; "No pudimos cargar tus clases." como texto `sr-only` antes) con `enEspera` mientras vuelve a pedir y sin soltar el foco; cargando, solo un `role="status"` `sr-only` "Cargando tus clases"; vacío, nada (el inicio ya tiene su vacío); datos, la lista. Con más de 100 clases, un último elemento "Ver todas" hacia el inicio. Una recarga que falla con datos conserva la lista que ya se veía.
  - **Móvil:** por debajo de 768 px la lista no se muestra (`hidden md:flex`): la barra inferior de 64 px conserva solo los destinos y las clases están en las tarjetas del inicio (§7.6).
  - **Administrador:** no tiene lista (P-07 a); su barra tiene los seis destinos de arriba (desde ADMIN-01; antes, "Cuentas", "Maestros" y "Clases").
  - **Clases archivadas (ADMIN-01):** una clase archivada no aparece en la lista; el alumno la encuentra en "Clases anteriores" y el maestro en "Clases archivadas", al pie de su inicio (§7.32).

### 7.5 Bloque destacado

- Vidrio azul, `--radius-hero`, 32 px de relleno arriba y abajo y 36 px a los lados.
- **Anatomía, a la izquierda:**
  1. Saludo con la fecha, en `--text-small` y `--accent-soft-glass`.
  2. Titular con un dato, en `--text-display` y `#FFFFFF` (`--accent-foreground`).
  3. El siguiente paso concreto, con fecha y hora, en `--text-body` y `--accent-soft-glass`.
- **A la derecha (opcional):** una tarjeta interna de 320 px, de vidrio fuerte, `--radius-panel` y 24 px de relleno. Lleva una insignia, un título en `--text-h3` y `--foreground`, y el botón `primary` a todo el ancho. Ahí vive la acción principal de la vista.

Reglas:
- Uno por vista, siempre arriba. Aparece en los dashboards de estudiante y maestro; en las vistas del administrador no se usa.
- El titular siempre lleva un dato ("Tienes 3 entregas esta semana"), nunca un saludo genérico.
- A menos de 640 px, la tarjeta interna pasa debajo del texto y el titular baja a 32 px.
- El foco dentro del bloque usa el contorno `#FFFFFF`; dentro de la tarjeta interna, `--ring` (§6).
- Debajo del bloque destacado de los inicios de alumno y maestro va «Próximas clases en vivo», cuando hay alguna (§7.35).

**Implementación (CLASES-a, propuesta aprobada (2026-10-02)):** `BloqueDestacado` (`features/clases/components/`). El saludo es un `<span>` de texto exacto "Hola, `<nombre>`" (no un encabezado) junto a la fecha de hoy (`formatearFechaLarga`, `lib/format.ts`), y depende solo de la sesión: se ve aunque falle la consulta de clases. El titular (`h1`, `text-display-compacto sm:text-display`) muestra su estado de carga (`Cargando`) y de error ("No pudimos cargar tus clases") antes del dato. La tarjeta interna lleva el formulario de unirse (estudiante). El maestro no tiene tarjeta interna desde CLASES-02: no crea clases, así que no hay una acción principal que ofrecerle (propuesta (CLASES-02c)).

### 7.6 Tarjeta de clase

- Rejilla de 2 columnas (1 por debajo de 640 px) y 12 px de separación.
- Cada tarjeta: altura mínima de 104 px, 20 px de relleno y `--radius-card`.
- Título en `--text-h3`, de dos líneas como máximo.
- Abajo, una línea de metadatos en `--text-small`: docente y siguiente hito ("Dra. Elena Márquez · entrega el lunes"). Esa línea cumple la "siguiente fecha límite" de RF-10.
- La tarjeta entera es un enlace a la clase, y el foco va en la tarjeta.

Variantes. Indican la identidad de la clase, **nunca un estado**:

| Variante | Fondo | Título | Metadatos |
|---|---|---|---|
| Verde | `--brand`, sólido | `--brand-foreground` | `--brand-soft` |
| Azul | `--accent`, sólido | `--accent-foreground` | `--accent-soft` |
| Blanca | Vidrio fuerte | `--foreground` | `--muted-foreground` |

En la captura, las tarjetas verde y azul se ven al 90 % de opacidad aproximadamente. Aquí van sólidas para que su contraste no dependa de lo que haya detrás; propuesta aprobada (2026-09-27). La variante lavanda de la dirección C desaparece. Cómo se asigna la variante a cada clase lo decide el encargo de CLASES.

**Implementación (CLASES-a, propuesta aprobada (2026-10-02)):** `TarjetaClase` (`features/clases/components/`). La variante se deriva del id de la clase con una función pura y determinista (`varianteDeClase`, `features/clases/lib.ts`: suma de los puntos de código del id módulo 3); no se guarda ni se elige. Metadatos: para el estudiante, el nombre del maestro; para el maestro, "Sin alumnos", "1 alumno" o "N alumnos" (`textoConteoAlumnos`). Metadatos para el estudiante con dos maestros (propuesta (CLASES-02c)): el maestro o los dos maestros unidos con "y" ("Dra. Márquez y Mtro. Ruiz"). El nombre accesible del enlace es el nombre de la clase (no incluye los metadatos). Foco (cierra S-07, §6): en las variantes verde y azul, `focus-visible:-outline-offset-4` con el color del texto de la tarjeta; en la blanca, el foco global de `--ring`, por fuera.

### 7.7 Fila de entrega con cuadro de fecha

- Lista vertical con 12 px entre filas.
- Cada fila: vidrio fuerte, `--radius-row` y 16 px de relleno. Es un enlace al detalle de la tarea.
- A la izquierda, el cuadro de fecha: 44 × 44 px, `--radius-date`, fondo sólido. El día va en `--text-h2` 700 con cifras tabulares; el mes, en `--text-caption` 700 y mayúsculas.
- A la derecha:
  1. El título de la tarea, en `--text-body` 700 y `--foreground`, con dos líneas como máximo.
  2. Una segunda línea con el estado en palabras o el nombre de la clase.

| Situación | Fondo del cuadro | Color de la cifra y del estado | Segunda línea |
|---|---|---|---|
| Pendiente | `--muted` | `--muted-foreground` | Nombre de la clase |
| Fecha límite próxima | `--warning-soft` | `--warning` | "Vence en 2 días" |
| Entregada o calificada | `--success-soft` | `--success` | "Entregado" / "Calificado" |
| Entregada con retraso | `--warning-soft` | `--warning` | "Entregado con retraso" |
| Sin entregar (vencida) | `--danger-soft` | `--danger` | "Sin entregar"; propuesta aprobada (2026-09-27) |

El texto de estado de la segunda línea va sobre la fila de vidrio fuerte, donde todos los colores de estado pasan AA (§3). El umbral de "fecha límite próxima" no está definido en el PRD. Lo fija el encargo de TAREAS y se anota aquí.

**Fecha límite próxima y su texto (propuesta aprobada (2026-10-11)):** una fecha límite es "próxima" a **72 horas o menos** (3 días dan margen para un fin de semana; `UMBRAL_FECHA_PROXIMA_MS` en `lib/vencimiento.ts`). El texto lo produce `vencimientoDe(fechaLimite, ahora)` (función pura, hora local del navegador, RNF-07): "Vence hoy a las 14:30", "Vence mañana a las 14:30" (por días de calendario, no por bloques de 24 h), "Vence en 2 días", "Vence en 3 días", "Vence el martes 6 de octubre" y, ya pasada, "Venció el martes 6 de octubre". Una fecha ilegible dice "Fecha límite no disponible", nunca el texto ISO. Para el alumno, la fila de "Trabajo de clase" dice el estado de su entrega (`estadoDeEntregaVisible`, `lib/estado-de-entrega.ts`): "Entregado", "Calificado", "Entregado con retraso" o "Sin entregar", con los colores de la tabla; una tarea sin entregar que no ha vencido conserva el texto de `vencimientoDe`. Para el maestro y el admin, y en el muro y el detalle, una fecha pasada sigue diciendo "Venció el …" en tono `muted`; solo la fecha próxima usa `warning` (`varianteDeVencimiento`) (propuesta aprobada (2026-10-12)). Los colores de la fila del alumno viven en `features/clases/data.ts` (`CLASES_DEL_CUADRO_DE_ENTREGA`), junto a `CLASES_DEL_CUADRO_DE_FECHA`, y la segunda línea la decide `segundaLineaDeLaFila` (`features/clases/lib.ts`): sin la prop `entrega` (maestro y admin) la fila es la de siempre. En el muro y en el detalle de la tarea el texto va en una insignia (§7.8), así que el estado lo dice el texto y nunca solo el color.

### 7.8 Etiqueta de estado

Tiene tres formas, y todas llevan palabras:

- **Insignia:** `--text-caption` 700, relleno de 4 × 8 px, píldora, fondo `*-soft` sólido y texto en el color del estado. Puede llevar un icono de lucide de 14 px antes del texto. Se usa en tablas, encabezados y fichas.
- **Texto de estado:** solo el texto, en el color del estado, en la segunda línea de una fila ("Vence en 2 días"). Solo sobre vidrio fuerte o sólido.
- **Insignia de evento:** píldora con fondo `--brand` y texto `--brand-foreground` ("En vivo hoy · 18:00"). La pinta la variante `evento` de `Badge` (ENVIVO-01f, §7.35).

| Estado | Tono | Texto | Icono (opcional) |
|---|---|---|---|
| Al corriente | success | "Al corriente" | `CircleCheck` |
| Deudor | danger | "Deudor" | `CircleAlert` |
| Acceso restringido | danger | "Acceso restringido" | `Lock` |
| Asignado | muted | "Asignado" | — |
| Entregado | success | "Entregado" | `Check` |
| Entregado con retraso | warning | "Entregado con retraso" | `Clock` |
| Calificado | success | "Calificado" | — |
| Sin entregar | danger | "Sin entregar" | — |
| Alumno en riesgo | warning | "En riesgo" | `TriangleAlert` |
| Vigente (enlace de registro) | success | "Vigente" | `CircleCheck` |
| Vencido (enlace de registro) | muted | "Vencido" | `Clock` |
| Revocado (enlace de registro) | danger | "Revocado" | `Ban` |
| Administración (firma) · institucional | institucional (propuesta (CLASES-02c)) | "Administración" | `Landmark` |
| Cuenta de un maestro dado de baja (ADMIN-01f, propuesta aprobada (2026-11-10)) | muted | "Cuenta desactivada" | `UserX` |
| Cuenta activa o dada de baja, columna "Cuenta" de `/admin/usuarios` (ADMIN-01f, propuesta aprobada (2026-11-10)) | success · muted | "Activa" · "Desactivada" | `CircleCheck` · `CircleSlash` |
| Acceso restringido, columna "Acceso" de las tablas del administrador (ADMIN-01f y 01g, propuesta aprobada (2026-11-10); color: decisión del humano, 2026-11-10, "Rojo, como §7.8") | danger, como "Acceso restringido" | "Restringido" | `Lock` |

Lo implementan `EstadoPagoBadge` y `EstadoEntregaBadge` (`CLAUDE.md`, "Ubicaciones compartidas").

**Insignia «Cuenta desactivada» (ADMIN-01f, propuesta aprobada (2026-11-10); S-16; D-4 sustituida en el cierre de ADMIN-01):** un maestro dado de baja sigue en sus clases archivadas (P-01 a′) y en una clase restaurada; donde se listan los maestros de una clase lleva `<Badge variant="muted">` con `UserX` y "Cuenta desactivada" (una sola constante, `TEXTO_CUENTA_DESACTIVADA` de `features/clases/data.ts`), junto a su nombre: en "Personas" (la lista de maestros), en la lista de maestros de la clase del administrador y en la columna "Maestros" de `/admin/clases`. **Columna "Maestros" (ADMIN-01, comprobación humana H-6, propuesta aprobada (2026-11-10); decisión del humano, 2026-11-10; sustituye a D-4, que repetía debajo el nombre del maestro dado de baja):** un maestro por renglón, en una lista sin viñetas, cada nombre una sola vez; el maestro dado de baja lleva la insignia junto a su nombre, y el renglón se envuelve (`flex-wrap`) si no cabe. El corte de los nombres largos (`wrap-anywhere`) va en el nombre, no en la celda, para que la insignia no se parta. El estado no se comunica solo con color.

**Implementación de `EstadoEntregaBadge` (propuesta aprobada (2026-10-12)):** `components/estado-entrega-badge.tsx`, `EstadoEntregaBadge({ estado })` con los cinco estados visibles de `estadoDeEntregaVisible` (`lib/estado-de-entrega.ts`): "Asignado" (`muted`, sin icono), "Sin entregar" (`danger`, sin icono), "Entregado" (`success`, `Check`), "Entregado con retraso" (`warning`, `Clock`) y "Calificado" (`success`, sin icono). Sin valor por defecto: el último `return` es de tipo `never`. Los textos viven en `lib/estado-de-entrega.ts` (`TEXTOS_ESTADO_DE_ENTREGA`), que comparten la insignia y la fila de "Trabajo de clase". Ninguno escribe `text-danger`: el rojo vive en `badge.tsx`.

**Insignia "Tarea" (propuesta aprobada (2026-10-11)):** `Badge` `muted` con el icono `ClipboardList` y el texto "Tarea", junto a la de "Anuncio" (`Megaphone`) y "Material" (`BookOpen`). Es el tipo del elemento, no un estado; nunca se indica solo con el icono. Y la insignia de vencimiento de una tarea (`warning` si es próxima, `muted` si no; §7.7) usa el texto de `vencimientoDe`.

**Insignia «Foro» (propuesta (FORO-01)):** `Badge` `muted` con el icono `MessagesSquare` y el texto «Foro», como la de «Tarea». Es el tipo de la actividad, no un estado: va en la fila del foro en «Actividades de aprendizaje» y en el detalle del foro (§7.34).

La variante `institucional` (`--accent-soft` de fondo y `--link` de texto, 9.1:1, §3) no es un estado: solo firma lo que publica la administración (propuesta (CLASES-02c)). Es identidad institucional, así que nunca pinta rojo ni se usa para otra cosa.

**Implementación de CLASES-b (propuesta aprobada (2026-10-02)):**
- `components/estado-pago-badge.tsx`: `EstadoPagoBadge({ estado })` pinta `<Badge variant="success">` con `CircleCheck` y "Al corriente", o `<Badge variant="danger">` con `CircleAlert` y "Deudor". No tiene valor por defecto: un estado desconocido no tiene rama (el último `return` es de tipo `never`).
- `components/acceso-restringido-badge.tsx`: `AccesoRestringidoBadge` pinta `<Badge variant="danger">` con `Lock` y "Acceso restringido".
- Ninguno de los dos escribe `text-danger`: el rojo vive solo en `badge.tsx`.
- **"Ya está en la clase"** (resultado del buscador de alumnos, §7.17): `<Badge variant="muted">`, sin icono. Es un dato neutro, no un estado de riesgo.

**Implementación de la insignia genérica (AUTH-03b, propuesta):** `components/ui/badge.tsx` (`Badge`), con variantes `success`, `warning`, `danger`, `muted` e `institucional` (esta última, propuesta (CLASES-02c); `cva`, sin exportarse: no existe `badge-variants.ts`, para que el texto rojo de `danger` quede vigilado en este mismo archivo), fondo `*-soft` sólido, texto en el color del estado y un icono opcional de lucide de 14 px antes del texto. Primer uso: los estados de un enlace de registro en `/admin/maestros`.

### 7.9 Tablas densas del administrador · propuesta aprobada (2026-09-27)

No aparecen en la captura. Van sobre superficies opacas: en pantallas densas no hay vidrio (§7.1).

- **Contenedor:** fondo `--surface`, borde de 1 px en `--border` y `--radius-panel`.
- **Encabezado:** con fondo `--muted` y texto en `--text-caption` 700 y `--muted-foreground`. No se fija; las tablas paginan con «Cargar más» (DH-10 a de ADMIN-01, decisión del humano, 2026-11-04; cierra M-22 de AUTH-03b: un encabezado `sticky` no se pega a la ventana dentro de un contenedor con `overflow-x-auto`).
- **Filas:**
  - 40 px de alto, texto en `--text-small`, 12 px de relleno horizontal y divisor de 1 px en `--border`.
  - Fondo `--muted` bajo el cursor y `--accent-soft` al seleccionarlas.
- **Contenido de las celdas:** cifras tabulares y alineadas a la derecha. El estado va en insignia (§7.8).
- **Arriba:**
  - El buscador. La búsqueda de alumnos pide al menos 3 caracteres y espera 300 ms (ESSENTIALS).
  - Los filtros.
  - Con filas seleccionadas, una barra con el conteo ("12 seleccionados") y las acciones masivas.
- **Confirmación:** las acciones sensibles (restringir, dar de baja, cambio masivo de estado de pago) piden confirmación en un diálogo, como excepción del PRD.
- **Abajo:** paginación, con un máximo de 100 filas por página.
- **Pantallas angostas:** la tabla se desplaza en horizontal dentro de su contenedor; la página nunca. **Propuesta (ADMIN-01, comprobación humana H-6):** el contenedor con desplazamiento es `relative`, para que los textos `sr-only` y cualquier elemento absoluto de las celdas queden recortados por él y no ensanchen la página; todo contenedor con `overflow-x-auto` de la app lleva `relative` o un hijo posicionado que lo contenga (lo vigila `components/ui/desplazamiento-posicionado-h6.test.ts`). Una insignia dentro de una celda no se parte (`whitespace-nowrap`, fijado en `TableCell`); la columna se ensancha y la tabla se desplaza. Fuera de las tablas, las insignias se envuelven como siempre.
- **Implementación (AUTH-03b, propuesta):** `components/ui/table.tsx` (`Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`), contenedor con `overflow-x-auto` propio, fondo `--surface`, borde de 1 px `--border` y `--radius-panel`; encabezado con fondo `--muted`; filas de 40 px con divisor de 1 px `--border`. "Cargar más" como forma de paginar **solo en `/admin/maestros`** (P-02 A); la forma de la tabla de usuarios la decide ADMIN. Línea nueva (Enmienda 6, arbitraje de T-10): "Las acciones de una fila llevan en su nombre accesible el dato que identifica la fila, como texto `sr-only` dentro del botón (nunca `aria-hidden` ni `aria-label`); el texto visible no cambia". **Propuesta (CLASES-02c):** "Cargar más" pasa a usarse también en `/admin/clases` ("Cargar más clases", de 50 en 50). La tabla de clases (`TablaClasesAdmin`) tiene las columnas "Clase", "Maestros" (nombres separados por coma; desde la comprobación humana de ADMIN-01, un maestro por renglón, §7.8), "Alumnos" (cifra a la derecha, tabular), "Creada" (fecha corta) y "Acciones" ("Abrir", `outline` `sm`, con el nombre de la clase como texto `sr-only`). **Nota (ADMIN-01g):** desde el cierre de ADMIN-01, "Abrir" y las demás acciones de la fila van en el tamaño por omisión, no en `sm` (regla de abajo).
- **Nombre accesible de las acciones de fila, variante (ADMIN-01, propuesta aprobada (2026-11-10); N-01c-3, decisión del humano, 2026-11-10, "Documentarlo"):** en `/admin/clases` (desde ADMIN-01c) y en `/admin/estado-pago` (ADMIN-01g), el texto visible de la acción va en un `<span aria-hidden="true">` y el nombre completo, la acción y el dato que identifica la fila en un solo texto, va en un `sr-only` dentro del botón ("Archivar Matemáticas I"). Es una excepción a la letra de la línea de la Enmienda 6 de arriba ("nunca `aria-hidden`"): el nombre accesible sigue empezando con el texto visible (WCAG 2.5.3). Las acciones que ya seguían la línea de arriba (el texto visible más un `sr-only` solo con el dato, como «Abrir» y «Duplicar») no cambian.
- **Acciones de fila y de barra en tablas densas: tamaño por omisión, no `sm` (ADMIN-01g, propuesta aprobada (2026-11-10); M-26 y sus hermanos):** los botones y enlaces con forma de botón de una fila y de la barra de lote usan el tamaño por omisión (`--control-height`), así miden 36 px desde 768 px y 44 px por debajo, como pide §6 para las pantallas densas. `sm` (36 px fijo) queda para acciones en línea fuera de una tabla densa. Lo cumple `/admin/estado-pago` (ADMIN-01g) y, desde el carril trivial del cierre de ADMIN-01, las acciones de fila de `/admin/clases`, «Ver» de `/admin/usuarios` y las de la tabla de enlaces de `/admin/maestros`. Las casillas de selección siguen §6 ("Casilla de selección en una tabla densa").
- **Clases activas y archivadas (ADMIN-01c, propuesta aprobada (2026-11-10)):** `/admin/clases` lleva arriba el control "Activas" / "Archivadas" (§7.3) y "Crear clase" (`primary`, la única acción principal). Con "Archivadas", la cuarta columna es "Archivada" (la fecha) en lugar de "Creada", y el vacío es "Aún no hay clases archivadas", sin acción propia. Acciones de la fila: en "Activas", «Abrir» y «Duplicar» (`outline`) y «Archivar» (`ghost`), que pide confirmación en línea en la misma celda (§7.14: "La clase saldrá de las listas de sus maestros y alumnos. Podrás restaurarla.", "Sí, archivar" y "Cancelar"); en "Archivadas", «Abrir», «Restaurar» (`outline`, sin confirmación, con `enEspera`), «Duplicar» y «Borrar definitivamente» (`ghost`), que abre el diálogo con el conteo (§7.11). Cada acción lleva el nombre de la clase en su nombre accesible. Al salir una fila de la lista, el foco sigue §7.14.
- **Tabla de usuarios (ADMIN-01f, propuesta aprobada (2026-11-10)):** `/admin/usuarios` (`TablaDeUsuarios`, `features/admin/components/tabla-de-usuarios.tsx`). Arriba, el buscador "Buscar por nombre o correo" (al menos 3 letras, 300 ms, §7.17) y el filtro "Rol" (`NativeSelect`, §7.3: "Todos" y los tres roles); «Dar de alta un alumno» (`primary`) abre en línea el formulario de nombre y correo, y al crear muestra la contraseña temporal con §7.13. Columnas: "Nombre" (700), "Correo", "Rol", "Cuenta" (insignia "Activa" o "Desactivada", §7.8), "Acceso" (insignia "Restringido", "Sin restricción" o, fuera de los alumnos, "No aplica" en `--muted-foreground`) y "Ver" (enlace a la ficha, §7.33, con el nombre en su nombre accesible). «Cargar más usuarios», de 50 en 50, con `enEspera={isFetching}` y el foco de `useFocoAlCargarMas` (§7.14); las filas repetidas se descartan por `id`.
- **Tabla con selección múltiple y barra de lote (ADMIN-01g, propuesta aprobada (2026-11-10)):** `/admin/estado-pago` (`TablaEstadoPago` y `BarraDeLote`, `features/admin/components/`), solo alumnos. Arriba, el buscador y el filtro "Estado de pago" (`NativeSelect`). La primera columna es la casilla de cada fila (§6), con "Seleccionar los de esta página" en el encabezado, que marca todas las filas que muestra la tabla, de todas las páginas cargadas (decisión del humano, N-E15-2, 2026-11-09). Columnas: "Alumno", "Correo", "Estado de pago" (`EstadoPagoBadge`), "Desde" (fecha corta del último cambio, o "Sin cambios"), "Acceso" (insignia "Restringido" o "Sin restricción") y "Acciones": «Marcar como deudor» o «Marcar al corriente» (`outline`, sin confirmación, con `enEspera`) y «Restringir» (abre el diálogo de §7.11) o «Restablecer» (`ghost`, sin confirmación). La fila muestra el estado que dio el servidor, sin copiarlo al montarse, y una fila que cambió sale de la selección. Con filas seleccionadas aparece la barra de lote, encima de la tabla: fondo `--muted`, borde de 1 px `--border` y `--radius-row`, el conteo ("1 seleccionado", "12 seleccionados") en `--text-small` 700 con `aria-live="polite"`, y dos acciones `outline`, «Marcar como deudores» y «Marcar al corriente», que abren el diálogo del lote. El error de una acción de la fila va en un `MensajeError` bajo sus botones, uno solo en la vista: el de la acción vigente.
- **Movimientos de inscripción (ADMIN-01g, propuesta aprobada (2026-11-10)):** `/admin/movimientos` (`TablaMovimientos`, `features/admin/components/tabla-movimientos.tsx`), de lo más reciente a lo más antiguo, sin buscador ni filtros, con «Cargar más movimientos» de 50 en 50 (como «Cargar más alumnos» de `/admin/estado-pago`: `enEspera={isFetching}`, foco de `useFocoAlCargarMas` y descarte de repetidas por `id`). Columnas: "Fecha" (fecha y hora), "Clase", "Alumno", "Movimiento" ("Alta" o "Baja") y "Hecho por" (el nombre de quien lo hizo; si fue el administrador, "Administración", como texto, igual que la firma de RN-07).

### 7.10 Estados de error, carga y vacío

Se evalúan siempre en ese orden (`CLAUDE.md`, "Retornos tempranos").

- **Error:** `MensajeError` (`components/mensaje-error.tsx`).
  - Fondo `--surface` (sólido, también sobre vidrio), borde `--destructive`, `--radius-row`, icono `CircleAlert`, título y mensaje.
  - El mensaje dice qué pasó y qué hacer: "No pudimos cargar tus clases. Revisa tu conexión e inténtalo de nuevo."
  - El error de una acción (guardar, entregar) va en un aviso de sonner, no en un bloque.
  - Un bloque dentro de una vista con datos (las participaciones, las réplicas, lo que escribió un alumno, los comentarios de la devolución, «Comentarios de tu maestro») dice el error de su primera carga en su propio `MensajeError`, con un texto propio. (propuesta (FORO-01))
- **Error de la página siguiente (CHORE-06b, propuesta):** si «Ver más» falla por la red o el servidor y la lista ya tiene filas, la lista se queda como estaba, un solo aviso dice el error («Algo salió mal. Inténtalo de nuevo.» o el de la red) y «Ver más» sigue a la vista para repetir; el foco se queda en el botón. Mientras una recarga recupera esa lista (al pulsar la sección, al volver a ella, al abrir de nuevo un bloque de comentarios o respuestas, al saltar de clase o tras una acción que la renueva), la lista sigue a la vista, sin mensaje de error; si esa recarga falla, la reemplaza como cualquier recarga fallida. El cursor vencido (la lista cambió) y un error que quita el acceso reemplazan la lista con su frase, como antes; una recarga de fondo que falla también la reemplaza. Lo implementan, desde CHORE-06b, Avisos, comentarios, un tema de Actividades, Dudas, respuestas, Personas, el roster y los inicios. Recursos (los temas y un tema), la lista de temas de Actividades, Entregas y Mis calificaciones van más allá: conservan la lista también cuando falla una recarga de fondo. La lista de «Foro» sigue a Dudas. En `features/tareas`, las listas del foro conservan la lista también ante una recarga de fondo fallida, como Entregas, y además avisan una vez por fallo: las participaciones, las réplicas, lo que escribió un alumno, las devoluciones y «Participantes» (DH-20). (propuesta (FORO-01))
- **Carga:** `Cargando` (`components/cargando.tsx`).
  - Icono giratorio y texto en `--muted-foreground`, con `role="status"`.
  - En listas de tarjetas puede sustituirse por marcadores del mismo tamaño en vidrio fuerte, para que la página no salte; propuesta aprobada (2026-09-27).
  - **Implementación (DESIGN-01b, propuesta aprobada (2026-09-28)):** píldora de vidrio fuerte (`rounded-pill`), para leerse sobre el fondo con orbes en las guardas y sobre cualquier panel.
- **Vacío:** `EstadoVacio` (`components/estado-vacio.tsx`; construido en AUTH-03b, propuesta).
  - Un título concreto, una frase opcional y una llamada a la acción opcional.
  - Las del PRD son "Crea tu primera clase" (maestro) y "Únete con tu código de clase" (estudiante).
  - La variante del botón (`primary` si es la única acción de la vista, `outline` si no) la decide quien usa el componente, sin valor por defecto dentro de `EstadoVacio`. Sin ilustraciones.
  - **Sobre el fondo con orbes (propuesta, decisión del humano (2026-10-02)):** un `EstadoVacio` que se muestra directamente sobre el fondo va dentro de un panel de vidrio (`Card`), como los vacíos del muro y de la lista de enlaces de `/admin/maestros`. Dentro de un panel o de una fila de tabla no lleva uno propio, para no apilar vidrio sobre vidrio.
  - **Excepción (AUTH-03b):** un vacío dentro de una fila expandida de una tabla (los registrados de un enlace de registro) lleva solo el título, sin acción, porque ahí no hay nada que hacer.
  - **Implementación (CLASES-a, propuesta aprobada (2026-10-02); M-20):** `AccionEstadoVacio` deja de exportarse desde `estado-vacio.tsx`; el tipo de la acción va en línea dentro de `EstadoVacioProps` (regla 6 de `CLAUDE.md`). Los dos vacíos del panel "Mis clases": "Aún no tienes clases", con la acción `outline` "Únete con tu código de clase" (estudiante, lleva el foco al campo del código) o "Crea tu primera clase" (maestro, navega a crear la clase). **Propuesta (CLASES-02c):** el maestro sin clases no tiene acción (PRD §7): su vacío dice "Aún no tienes clases" y "La administración te asigna tus clases.", sin botón. El administrador, sin clases en `/admin/clases`, ve "Aún no hay clases" con "Crea la primera clase" en `outline` (la vista ya tiene "Crear clase" en `primary`).

### 7.11 Capas flotantes y avisos

- **Menús, popovers, selects y diálogos:** opacos, con fondo `--surface`, borde de 1 px en `--border` y `--shadow-overlay`. Radios en §5. Van opacos porque flotan sobre contenido que cambia; propuesta aprobada (2026-09-27).
- **Velo de los diálogos:** tinta al 40 % (`rgb(22 32 46 / 0.4)`); propuesta aprobada (2026-09-27).
- **Primer uso del diálogo (CALIFICACIONES-01d, propuesta aprobada (2026-10-26)):** el modal "Cálculo de tu calificación" de "Mis calificaciones" (§7.29), con `Dialog` y `DialogContent` de `components/ui/dialog.tsx`. El contenido se monta en el portal (`DialogPortal`), fuera de cualquier superficie de vidrio, así que lo fijo nunca queda dentro de un panel (§7.2). Fondo `--surface`, borde de 1 px `--border`, `--radius-panel` y `--shadow-overlay`, sobre el velo. Un solo control de cierre: el botón "Cerrar" (`outline`) al pie, sin la equis de la esquina (`showCloseButton={false}`). El foco entra al diálogo y queda atrapado; Escape y "Cerrar" lo cierran y el foco vuelve al botón que lo abrió; si la vista se reemplaza con el diálogo abierto, el diálogo deja de pintarse y el foco va a la raíz de la vista.
- **Diálogos del administrador (ADMIN-01c, 01f y 01g, propuesta aprobada (2026-11-10)):** las confirmaciones sensibles de la lista de `CLAUDE.md` (borrar definitivamente una clase, dar de baja, restringir el acceso y el cambio de estado de pago por lote) usan `Dialog`, con la anatomía de arriba. Como el portal queda fuera del contenedor del marco, el `DialogContent` lleva su propio contexto: `data-material="opaco"` y `data-densidad="densa"` (E-23; cierra M-02 de DESIGN-01a). El título dice la acción y su objeto ("Borrar definitivamente «{clase}»", "Dar de baja a {nombre}", "Restringir el acceso de {nombre}", "Cambiar el estado de pago"); debajo, la consecuencia en palabras; al pie, "Cancelar" (`outline`) y la confirmación. Al abrir, el foco va a "Cancelar" (nunca a la confirmación); al cerrar, vuelve al botón que abrió el diálogo, que no es un `DialogTrigger`, así que la vista lo devuelve a mano. El error del servidor se pinta dentro del diálogo, en un solo `MensajeError`, y el diálogo sigue abierto.
  - **Borrar una clase archivada, con conteo (ADMIN-01c):** al abrirse pide el conteo y la consecuencia lo dice con cifras y su singular: "Se perderán las inscripciones de {alumnos}, {actividades}, {entregas}, {calificaciones} y {archivos}, y el registro de altas y bajas de la clase. No se puede deshacer."; la confirmación es "Sí, borrar definitivamente" (`destructive`, `enEspera`). Si el conteo falla, el diálogo lo dice ("No pudimos contar lo que se borraría. Cierra y vuelve a intentarlo.") y no ofrece borrar. Mientras el borrado está en vuelo, "Cancelar" no responde (ver «Cancelar» con la acción en vuelo, §7.14).
  - **Cambio de estado de pago por lote (ADMIN-01g):** "Se marcarán {n} alumnos como deudores." o "… al corriente." (con su singular), y "Sí, cambiar" (`primary`, `enEspera`). Con más de 100 seleccionados, o con ninguno, dice "No puedes cambiar más de 100 alumnos a la vez" o "Elige al menos un alumno" sin mandar la petición.
  - **Dar de baja y restringir el acceso (ADMIN-01f):** la consecuencia ("No podrá entrar y se cerrarán sus sesiones. Sus datos se conservan y puedes reactivar la cuenta cuando quieras."; "No podrá usar la plataforma hasta que restablezcas su acceso, y se cerrarán sus sesiones.") y, al restringir, el campo "Motivo (opcional)", con la ayuda "Hasta 300 caracteres.". "Reactivar" y "Restablecer acceso" no piden confirmación (DH-09).
- **Avisos de sonner (`Toaster`):**
  - Mismo fondo, borde, radio y sombra, con texto en `--foreground`.
  - El icono lleva el color del estado: `--success` si salió bien, `--destructive` si falló.
  - **Implementación (DESIGN-01a, propuesta aprobada (2026-09-28)):** `components/ui/sonner.tsx`, con radio `--radius-row` y `--shadow-overlay` (impuestos con `!important`, porque sonner inyecta sus propios estilos en tiempo de ejecución). Solo lo importa `app/providers.tsx`: ningún otro componente monta un segundo `Toaster`.

### 7.12 Pie de página (DESIGN-01b, propuesta aprobada (2026-09-28))

Decisión del humano (2026-09-27): mismo pie en todas las pantallas, también en `/admin` (opaco por el contexto).

- **Contenido:** "© \<año actual\> Colegio Mexicano de Estudios de Posgrado Jurídicos y Económicos", con el año calculado en cada carga (no escrito), y los enlaces del colegio.
- **Origen de los datos:** `components/layout/data.ts` es el único lugar de las URL (`ENLACES_DEL_COLEGIO`). Para publicar un enlace, se escribe su URL completa ahí, sin tocar ningún componente.
- **URL publicables:** absolutas, con esquema `https:`, `mailto:` o `tel:`, y escritas exactamente como las usará el navegador: el analizador de URL no les cambia nada, salvo la barra final de un dominio sin ruta. `http:`, `#`, una ruta relativa, `javascript:`, una cadena vacía o una URL que el analizador cambie (espacios o caracteres invisibles, mayúsculas en el dominio…) no cuentan como publicables. Tampoco se publica una URL con usuario o contraseña antes del dominio (`https://colegio.mx@otro-sitio.mx` lleva en realidad a `otro-sitio.mx`; cierre de 01b, O-7). La regla no comprueba que el destino exista: eso se revisa al llenar las URL reales.
- **Sin URL publicable:** en desarrollo se ve como marcador (subrayado discontinuo, sin poder pulsarse ni recibir el foco, para distinguirlo de un enlace real); en el build de producción no se muestra. **Nunca `href="#"`.**
- **Material:** vidrio, `--radius-bar` (opaco en pantallas densas, como el resto del marco).
- **Estructura:** un `<footer>` sin `<nav>` (una sola `nav` por pantalla es la de navegación principal); la lista de enlaces lleva el nombre accesible "Enlaces del colegio".
- **Dónde aparece:** al final de todas las pantallas (`MarcoPublico` para las pantallas sin rol, `ContenedorRol` para las de un rol), salvo en los instantes de carga de las guardas (`RequireSesion`, `RequireRol`, `RequireCambioDeContrasena`), que son transiciones, no pantallas.

### 7.13 Dato que se muestra una sola vez (AUTH-03b, propuesta)

Para un dato sensible que el servidor solo entrega una vez (la contraseña temporal del respaldo por el admin, el token de un enlace de registro de maestro):

- Bloque sólido `--muted` con `--radius-row`.
- El dato en `--text-h3` 700 (con `break-all` si es una URL larga) y el aviso en `--text-small` `--muted-foreground`.
- El botón "Copiar" (o "Copiar enlace") en `outline`, con `enEspera` mientras el portapapeles responde.
- El foco pasa al botón de copiar solo si nadie más lo tiene (`focoDisponiblePara`), nunca a la fuerza.
- El dato vive solo en el estado de quien lo pidió, nunca en la caché de TanStack Query.

Implementan este patrón `ContrasenaTemporal` (`features/admin/components/contrasena-temporal.tsx`, AUTH-02) y `EnlaceNuevo` (`features/admin/components/enlace-nuevo.tsx`, AUTH-03b).

### 7.14 Confirmación en línea (AUTH-03b, propuesta)

Para una acción irreversible de bajo alcance (restablecer una contraseña, revocar un enlace de registro), que no llega al nivel de las acciones destructivas de `CLAUDE.md` (restringir acceso, dar de baja, cambio masivo de estado de pago):

- La frase de consecuencia, seguida de "Sí, …" en `destructive` con `enEspera` y "Cancelar" en `outline`.
- Al pedir la confirmación, el foco va a "Cancelar" (nunca a la acción destructiva); al cancelar, vuelve al botón que abrió la confirmación.
- Sin diálogo: el diálogo queda para las acciones de la lista de `CLAUDE.md`.

Implementan la confirmación en línea `AccionRestablecer` (`features/admin/components/ficha-de-cuenta.tsx`, AUTH-02) y la confirmación de "Revocar" en `TablaEnlaces` (`features/admin/components/tabla-enlaces.tsx`, AUTH-03b). **Propuesta (ADMIN-01c):** también «Archivar» de `/admin/clases` (`ConfirmarArchivado`, `features/clases/components/confirmar-archivado.tsx`), aunque archivar es reversible (DH-09): la frase "La clase saldrá de las listas de sus maestros y alumnos. Podrás restaurarla.", "Sí, archivar" y "Cancelar", en la celda de acciones de la misma fila; al cancelar, el foco vuelve a «Archivar». Al archivar, la fila sale de «Activas» y el foco sigue la regla de abajo. **«Cancelar» con la acción en vuelo (ADMIN-01c, propuesta aprobada (2026-11-10); decisión del humano, 2026-11-10, "Dejarlo y documentarlo"):** en la confirmación de archivar y en el diálogo de borrar una clase (§7.11), mientras la petición está en vuelo "Cancelar" sigue visible y no responde; la espera dura lo que la petición, y el botón de la acción ya anuncia que está en espera (`enEspera`).

**Foco al confirmar una acción que borra la fila (CLASES-b, propuesta aprobada (2026-10-02); T-21):**
- Cuando la acción confirmada quita la fila de la lista, el foco no se pierde: va al mismo control de la fila que ocupa su lugar (la siguiente o, si era la última, la anterior).
- Si la lista queda vacía, o no queda ningún control al que saltar, va al encabezado del panel (`h2` con `tabIndex={-1}`). Nunca a `<body>`.
- El aviso (toast) anuncia el resultado.
- El foco se mueve cuando la fila ya desapareció de los datos, no en el `onSuccess` de la petición: así no depende de cuándo llegue la consulta nueva y funciona con varias páginas cargadas.
- Lo implementa `TablaAlumnos` (`features/clases/components/tabla-alumnos.tsx`): recuerda por `id` qué fila tiene el foco (eventos `focusin`/`focusout`) y, después de cada render, si ese foco se perdió porque su control se desmontó (la fila salió de los datos, o la tabla se reemplazó por un error o por el vacío), lo lleva al "Quitar" vecino o al `h2`. No depende del `onSuccess` de la petición.

**Foco cuando un control desaparece por su propia acción (CLASES-b, propuesta aprobada (2026-10-02); T-25 y T-26):** el mismo criterio vale cuando el control que tenía el foco se reemplaza o se desmonta por lo que él mismo hizo, no solo cuando se borra una fila:
- **El control se vuelve no enfocable** ("Agregar a la clase" pasa a la insignia "Ya está en la clase"): el foco va al siguiente control del mismo tipo de la lista (o al anterior si era el último) y, si no queda ninguno, al campo que originó la lista (el buscador).
- **El control desaparece al cargar lo último** ("Ver más alumnos" tras la última página): el foco va al primer elemento nuevo (su primer control o el propio elemento con `tabIndex={-1}`) y, si no llegó nada, al encabezado de la lista.
- Se recuerda qué fila o control tenía el foco y se reacciona después de cada render (hooks `useFilaEnFoco` y `useFocoAlCargarMas`, `features/clases/hooks.ts`); un render sin desmontaje no mueve el foco, y no se le quita el foco a un control que la persona eligió.

**Lo abierto es de su clase (CHORE-06a, propuesta):** una confirmación, un formulario o un bloque abierto pertenece a la clase, tarea, alumno o recurso en que se abrió. Si la persona salta a otro con el historial, no aparece abierto en el nuevo ni reaparece al volver, y nada de lo escrito se envía al otro. En el foro, «Participantes» pertenece a su foro y la participación de un alumno, a su foro y a su alumno juntos (su `key` lleva los dos, como la entrega de un alumno), así que un salto a otro foro o a otro alumno la monta de nuevo (propuesta (FORO-01)). Si el control que tenía el foco desaparece por eso, el foco va al título de la clase (al cambiar de clase) o a la raíz de la vista (al cambiar de tarea, alumno o recurso); en las listas de Avisos, Dudas, Actividades y Recursos, una fila con el foco lo lleva al encabezado de la lista, como antes. Tampoco pasa a la nueva un aviso de la anterior (por ejemplo, el de una recarga que falló), y en Avisos, Dudas, Actividades y Recursos el foco que estaba en «Ver más» va también al encabezado. Si la persona se fue de la vista antes de que una acción termine, al terminar solo sale el aviso: la app no la regresa a la vista (CHORE-06a). Una recarga correcta que quita la fila enfocada de «Foro» lleva el foco al `h2` de la lista. (propuesta (FORO-01))

**Foco al encabezado del bloque (FORO-01d, T-02; propuesta (FORO-01)):** Cuando desaparece el control que tenía el foco dentro de un bloque con encabezado propio (una recarga, un `409`, un `404`, la clase en solo lectura), el foco va a ese encabezado (`tabIndex={-1}`); la raíz queda para la vista reemplazada. Lo implementa `useFocoAlEncabezadoSiSePierde` (`features/tareas/hooks.ts`).

### 7.15 Resumen de una acción por lote (AUTH-03c, propuesta)

Para el resultado de una acción que procesa varias líneas a la vez (la invitación masiva de maestros):

- Una línea de conteos en palabras ("Invitaciones enviadas: 12 · Ya tenían cuenta: 2 · No válidas: 1"), en `role="status"`, para que un lector de pantalla la anuncie al terminar la petición.
- Debajo, un grupo por resultado, cada uno con un encabezado `--text-small` 700 que lleva su conteo entre paréntesis y una lista.
- **Sin color como único indicador y sin grupos vacíos:** un grupo sin elementos no se pinta. El motivo de una línea inválida va en texto o en la insignia `danger` (§7.8), nunca como color suelto.

Implementa este patrón `ResultadoInvitacionMasiva` (`features/admin/components/resultado-invitacion-masiva.tsx`, AUTH-03c).

### 7.16 Encabezado y secciones de una clase (CLASES-a, propuesta aprobada (2026-10-02))

Al entrar a una clase (`ClaseLayout`, `features/clases/clase-layout.tsx`):

- **Encabezado** (`EncabezadoClase`, en una `Card`): "Volver a mis clases" (tamaño `enlace`, hacia el inicio del rol), el nombre de la clase en `h1` (`--text-h1`), "Maestro: `<nombre>`" y la descripción (`whitespace-pre-line`, `max-w-prose`, `wrap-anywhere`: el texto largo sin espacios se parte dentro del panel). Para el dueño, además: el código de la clase en `font-mono` y `--text-h2`, con "Copiar código" y "Regenerar código" (`outline`, `size="sm"`), y el enlace "Editar clase". Regenerar pide confirmación en línea (§7.14): la frase de consecuencia, "Sí, regenerar" (`destructive`, `enEspera`) y "Cancelar", con el foco a "Cancelar" al abrirla y de vuelta a "Regenerar código" al cancelar. **Desde ENVIVO-01 (propuesta):** en las tres perspectivas, también en una clase archivada, el enlace «Clases en vivo» (tamaño `enlace`, icono `Video`), antes de "Editar clase" (§7.35).
- **Secciones** (`SeccionesDeClase`, `features/clases/components/secciones-de-clase.tsx`): una `<ul aria-label="Secciones de la clase">` con un `NavLink` por sección, estilado como botón `ghost` (`size="sm"`), dentro de un `Card` de vidrio, con un indicador que se desliza bajo el activo (control segmentado, §7.3; propuesta, decisión del humano (2026-10-02)). react-router marca el activo con `aria-current="page"` por su cuenta, y el activo suma `text-link`. No es una `nav` (esa es la del marco, §7.4). **Desde CLASES-03 (propuesta (CLASES-03c)):** los nombres, el orden, los segmentos de ruta y lo que no es sección son los de la viñeta "Secciones", abajo; el indicador es el medido de §7.3, "Secciones de una clase, a su ancho natural" (la posición y el ancho de la opción activa), no el de columnas iguales; y solo "Avisos", la ruta de la clase sin sección, lleva `end`, para que no quede activa en las demás y para que una ruta que cuelga de otra sección la deje activa ("Editar recurso" deja activa "Recursos"). **Historia, hasta CLASES-03:** en CLASES-a, solo "Muro"; CLASES-b sumó "Personas" (estudiante) o "Alumnos" (maestro). **"Trabajo de clase" (propuesta aprobada (2026-10-11); fijada en propuesta (CLASES-03c)):** fue la segunda sección de las tres perspectivas ("Muro", "Trabajo de clase" y "Personas" del estudiante; "Muro", "Trabajo de clase" y "Alumnos" del maestro; y "Muro", "Trabajo de clase", "Alumnos" y "Maestros" del administrador), con el control de cuatro opciones de §7.3. Desde CLASES-03, "Muro" se llama "Avisos" (§7.18), "Trabajo de clase" se llama "Actividades de aprendizaje" (§7.22) y "Alumnos" y "Maestros" se juntan en "Personas". **"Calificaciones" (CALIFICACIONES-01d, propuesta aprobada (2026-10-26); fijada en propuesta (CLASES-03c)):** entró como la última sección de las tres perspectivas, con la regla de cinco opciones de §7.3 en el administrador y la de cuatro en el estudiante y el maestro; con CLASES-03 sigue siendo la última. La misma ruta `…/calificaciones` monta "Mis calificaciones" para el alumno (§7.29) y el gradebook para el maestro y el administrador (§7.28). "Exportar a Excel" del gradebook (RF-65) lo diseñó CALIFICACIONES-02 (§7.28).
- **Perspectivas (propuesta (CLASES-02c)):** la ruta decide desde dónde se mira la clase por su prefijo (`perspectivaDeRuta`, `features/clases/lib.ts`): `/estudiante/clases/:id`, `/maestro/clases/:id` o `/admin/clases/:id`. Lo que ve cada una vive en una tabla (`CAPACIDADES_POR_PERSPECTIVA`, `data.ts`): las secciones de "Secciones", arriba, iguales en las tres (CLASES-03c); el código lo ven el maestro y el administrador; "Editar clase" solo el administrador; el formulario de publicar, el maestro y el administrador; el de comentar, el estudiante y el maestro (el administrador lee sin comentar). El administrador vuelve con "Volver a la lista de clases" (hacia `/admin/clases`) y los demás con "Volver a mis clases". El encabezado dice "Maestro: `<nombre>`" con uno y "Maestros: `<nombre>` y `<nombre>`" con dos. La interfaz solo decide qué mostrar; el backend lo exige de todas formas (`requireMembership` y `requireOwnership`, con el administrador solo donde la ruta lo nombra).
- **Secciones (propuesta (DOCS-04); fijada en propuesta (CLASES-03c)).** Avisos · Actividades de aprendizaje · Recursos · Dudas · Personas · Calificaciones, iguales en las tres perspectivas; "Foro" entra en tercera posición con FORO-01. "Avisos" es la sección de entrada (la ruta de la clase sin sección). Los segmentos de ruta son `""`, `trabajo`, `recursos`, `dudas`, `personas` y `calificaciones`; `…/alumnos` y `…/maestros` redirigen a `…/personas`. Indicador: §7.3, "Secciones de una clase". **No son secciones** (ninguna queda activa): "Categorías de calificación", el detalle, la edición y las entregas de una tarea, "Editar clase" y "Clases en vivo" (§7.35, ENVIVO-01); "Editar recurso" (`…/recursos/:id/editar`) deja activa "Recursos". **Avisos:** el patrón del muro (§7.18) solo con anuncios; sin "Crear tarea" (vive en "Actividades de aprendizaje"). **Personas:** maestros arriba y alumnos abajo. El estudiante, lo de §7.2 y CLASES-02b; el maestro, los maestros de la clase en solo lectura y su roster con el buscador (§7.17); el administrador, la asignación de maestros (§7.17) y el roster con el buscador. **Calificaciones:** §7.28 y §7.29.
  - Actividades de aprendizaje: §7.22.
  - **Foro:** la lista de los foros de la clase, su detalle, las participaciones y «Participantes»: §7.34 (propuesta (FORO-01)).
  - Recursos: §7.30 (propuesta (DOCS-04); fijada en propuesta (CLASES-03d)).
  - Dudas: §7.31 (propuesta (DOCS-04); fijada en propuesta (CLASES-03e)).
- **Aviso de clase archivada (ADMIN-01d1, propuesta aprobada (2026-11-10)):** en una clase archivada, bajo el encabezado y antes de las secciones, un panel propio (`AvisoDeClaseArchivada`, `features/clases/components/aviso-de-clase-archivada.tsx`, en una `Card`) con el icono `Archive` (`aria-hidden`, `--muted-foreground`) y el texto en `--text-body`: "Clase archivada el {fecha}. Solo puedes consultarla." para el maestro y el alumno; "Clase archivada el {fecha}. Es de solo lectura." para el administrador, con «Restaurar» (`outline`, `size="sm"`, sin confirmación, con `enEspera`) y el enlace «Duplicar» a la derecha. La fecha es la larga y lleva el año ("Clase archivada el martes 29 de septiembre de 2026. …"; decisión del humano, 2026-11-10, "Agregar el año ahora"), como las listas de §7.32, que también llevan el año. El estado no se dice solo con color: lo dice el texto. Detalle completo en §7.32.

### 7.17 Buscador con resultados en línea (CLASES-b, propuesta aprobada (2026-10-02))

Para buscar personas por nombre y actuar sobre cada resultado sin salir de la pantalla (`BuscadorAlumnos`, `features/clases/components/buscador-alumnos.tsx`):

- **Campo con ayuda permanente:** `Input` con su `Label`, `autoComplete="off"` y la ayuda "Escribe al menos 3 letras." siempre visible (`aria-describedby`), no solo cuando falla.
- **Mínimo y espera:** pregunta al servidor con al menos 3 letras (después de quitar acentos y juntar espacios) y 300 ms después de la última tecla. Con menos, no pide nada.
- **Resultados:** una lista con divisores de 1 px en `--border` (sin vidrio fuerte, como la lista de compañeros de §7.2). Cada fila lleva el nombre en negrita, el **correo enmascarado como texto secundario** (`--muted-foreground`, tal como llega de la API: el frontend no enmascara; el correo completo solo se ve en el roster) y la acción de la fila.
- **Acción por fila:** "Agregar a la clase" (`outline`, `size="sm"`, `enEspera` solo en su fila) con el nombre del alumno como texto `sr-only` dentro del botón (§7.9). Si la persona ya está, en su lugar va la insignia `muted` "Ya está en la clase" (§7.8).
- **Tope:** el servidor acepta de 3 a 120 caracteres normalizados; el campo decide igual (misma función de `shared/`) y, si el término se pasa de 120, no pregunta y muestra con `ErrorDeCampo` "La búsqueda no puede tener más de 120 caracteres".
- **Mensajes:** "No encontramos alumnos con ese nombre. Solo aparecen alumnos con cuenta." sin resultados, y "Hay más resultados: escribe más del nombre." cuando el servidor tiene más de los que muestra.
- **Estados, en orden:** sin término válido (solo la ayuda) → error → cargando → sin resultados → resultados.
- **Buscador de maestros del administrador (propuesta (CLASES-02c)):** `BuscadorDeMaestros` (`features/clases/components/buscador-de-maestros.tsx`), un solo componente con dos usos por props: elegir al crear una clase y asignar en la clase. Mismo patrón (mínimo de 3 letras, 300 ms, ayuda permanente, `autoComplete="off"`); cada fila lleva el nombre en negrita y el **correo completo** (solo lo ve el administrador). Acción por fila: "Elegir" (`outline`, `sm`, sin espera: solo cambia el formulario) o "Asignar a la clase" (`outline`, `sm`, `enEspera` solo en su fila), con el nombre del maestro como texto `sr-only`; si ya está, la insignia `muted` "Ya elegido" o "Ya da esta clase". Con dos maestros (elegidos o de la clase) el buscador se oculta y una nota dice por qué ("Ya elegiste 2 maestros. Quita a uno para elegir a otro." o "La clase ya tiene 2 maestros. Quita a uno para asignar a otro."). Los elegidos y los de la clase van en una lista con "Quitar" (`ghost`, `sm`; en la clase, con confirmación en línea de §7.14, "Dejará de ver la clase. Lo que publicó se queda en la clase.") y el foco de §7.14: al quitar va al "Quitar" vecino y, sin ninguno, al encabezado del panel o al campo de búsqueda; con una clase de un solo maestro, "Quitar" no se muestra y una nota lo explica.

### 7.18 Publicación del muro y comentarios (CLASES-c, propuesta aprobada (2026-10-02))

Desde CLASES-03 (propuesta (DOCS-04); fijada en propuesta (CLASES-03c)), el muro se llama "Avisos" y solo lista anuncios; los materiales viven en "Recursos" (§7.30) y las tareas en "Actividades de aprendizaje" (§7.22). Lo que sigue vale para los anuncios; las viñetas de la tarea en el muro, "Tema" del material, "Tipo con una publicación en vuelo" y "Crear tarea" describen lo construido hasta CLASES-03 y solo se alcanzan por compatibilidad hasta su retiro.

El muro de una clase (`MuroView`, `features/clases/muro-view.tsx`) es una lista de publicaciones, de la más reciente a la más antigua, y cada una es un panel (`PublicacionDelMuro`, `features/clases/components/publicacion-del-muro.tsx`):

- **Panel de vidrio:** sale de `Card` (§7.2, "Panel"); la publicación no escribe ninguna utilidad de vidrio. Una separación de 16 px (`gap-4`) entre publicaciones. En el maestro, arriba va `FormularioPublicacion` (también un `Card`), con el único `primary` de la vista (§7.3).
- **Firma de la administración (propuesta (CLASES-02c)):** lo que publica el administrador lleva, en lugar del nombre en negrita, la insignia `institucional` "Administración" con el icono `Landmark` (`FirmaDelAutor`, `features/clases/components/firma-del-autor.tsx`). La decide únicamente `autor.administracion`: nunca se deduce del nombre (una persona puede llamarse "Administración"), y nunca se indica solo con color.
- **Insignia de tipo con texto e icono:** `Badge` `muted` ("Anuncio" con `Megaphone`, "Material" con `BookOpen`; §7.8). El tipo nunca se indica solo con el icono ni con color. Junto a ella, el autor en negrita (`--foreground`) y la fecha en `--muted-foreground` (`--text-small`), ambos sobre el vidrio del panel.
- **Texto plano:** el título del material, en `h3` (`--text-h3`), y el texto, con `whitespace-pre-line` y `max-w-prose` (`--text-body`, `--foreground`). Es siempre texto: nunca se interpreta como HTML. Una descripción vacía no pinta nada.
- **Comentarios plegables:** "Ver comentarios (N)" (`ghost`, `size="sm"`, `aria-expanded`, `aria-controls` del bloque que abre) se vuelve "Ocultar comentarios" al abrir. El bloque se monta al abrirse, pide sus comentarios entonces, los muestra en orden ascendente (el más antiguo primero) con divisores de 1 px en `--border`, sin vidrio fuerte (igual que la lista de compañeros, §7.2), y cierra con el formulario de un comentario (`Textarea` con su etiqueta visible y "Comentar", `outline`). Cada bloque lleva un `h3` solo para lectores de pantalla ("Comentarios"), con `tabIndex={-1}`, que recibe el foco cuando no queda a dónde ir.
- **Borrar con confirmación en línea (§7.14):** "Borrar publicación" y "Borrar" en un comentario aparecen solo cuando el servidor dice `puedeBorrar: true` de esa publicación o comentario (propuesta (CLASES-02c); la regla de autoría vive en el backend y la interfaz nunca decide por el rol; el borrado de un comentario va siempre a la ruta general). Piden la frase de consecuencia ("Se borrará con sus comentarios." en la publicación), "Sí, borrar" o "Sí, borrar comentario" (`destructive`, `enEspera`) y "Cancelar" (`outline`), con el foco a "Cancelar" al pedirla. Si la confirmación borra la fila, el foco va al control equivalente de la fila que ocupa su lugar y, sin vecinas, al encabezado de la lista (`h2` o `h3` con `tabIndex={-1}`, solo para lectores de pantalla); nunca a `<body>`.
- **"Ver más":** "Ver más avisos" y "Ver más comentarios" (`outline`, `enEspera`) están en espera mientras se pide la página siguiente y también mientras la lista se recarga en segundo plano (corrección T-19, propuesta aprobada (2026-10-11), aplicada a "Ver más avisos" (antes "Ver más publicaciones"; CLASES-03c); "Ver más comentarios" queda pendiente), y siguen el criterio de §7.14 para un control que desaparece al cargar lo último: el foco va al primer elemento nuevo o, si no llegó nada, al encabezado de la lista.
- **Errores de campo:** "Escribe el anuncio" y "Escribe tu comentario", con `ErrorDeCampo` bajo el campo (§7.3). Hasta CLASES-03d, también "Escribe el título del material"; desde entonces, el formulario de Avisos no tiene título y el del recurso vive en "Recursos" (§7.30).
- **Formulario de Avisos (propuesta (CLASES-03d)):** solo el anuncio: "Anuncio" (`Textarea`), los adjuntos de §7.19 y "Publicar anuncio" (`primary`); sin el grupo "Tipo de publicación", sin título y sin tema.

- **Tarea en el muro (propuesta aprobada (2026-10-11)):** un elemento de tipo tarea se pinta con `TarjetaDeTarea` (`features/clases/components/tarjeta-de-tarea.tsx`), en el mismo panel de vidrio (`Card`) y con la misma cabecera (insignia "Tarea" con `ClipboardList`, firma y fecha; §7.8). El título va en `h3` y es un enlace (`--link`, subrayado bajo el cursor) al detalle de la tarea en la perspectiva de quien mira (`/estudiante/…`, `/maestro/…` o `/admin/…`, que `PublicacionDelMuro` recibe por props). Debajo, la insignia de vencimiento (§7.7) y "· 80 puntos" ("· 1 punto") en `--muted-foreground`. Sin "Ver comentarios" ni "Borrar publicación": la tarea se edita y se borra desde su detalle (§7.20), y nada en la tarjeta decide por el rol ni lee permisos.
- **Tarea sin resumen (propuesta aprobada (2026-10-11), T-07):** si un elemento de tipo tarea llega sin su resumen (`tarea: null`, forma que admite el esquema), no se pinta como publicación común: la tarjeta conserva la insignia, la firma y el título enlazado, y en lugar del vencimiento y los puntos lleva la insignia `muted` "Fecha límite no disponible". Nunca ofrece "Ver comentarios" ni "Borrar publicación".
- **"Tema" del material (propuesta aprobada (2026-10-11)):** con "Material" elegido, el formulario de publicar suma "Tema" (`NativeSelect` de §7.3, `autoComplete="off"`, "Sin tema" elegido por defecto) entre el título y la descripción, solo cuando la lista de temas de la clase ya llegó y tiene al menos uno; mientras se pide o si está vacía, el campo no se muestra y no hay texto de carga. Si la lista no se pudo pedir, en su lugar va una nota en línea en `--text-small` y `--muted-foreground` ("No pudimos cargar los temas. El material se publicará sin tema."), sin `role="alert"`, sin aviso y sin marcar ningún campo. El campo nunca detiene el envío: sin un tema elegido, o si el elegido ya no está en la lista, el material se publica sin tema.
- **Tipo con una publicación en vuelo (propuesta aprobada (2026-10-11), O-18 de CLASES-02d):** mientras se publica, los dos botones del tipo no actúan (siguen en el orden de tabulación, sin `disabled`): el tipo elegido, el texto del botón principal ("Publicar anuncio" o "Publicar material", en espera) y lo que se envía no cambian.
- **"Crear tarea" (propuesta aprobada (2026-10-11)):** para el maestro y el administrador, un enlace con aspecto `outline` e icono `Plus`, arriba del formulario de publicar, que lleva a `…/tareas/nueva`. No es la acción principal de la vista: "Publicar anuncio" o "Publicar material" sigue siendo el único `primary`. El estudiante no lo ve.

### 7.19 Adjuntos y vista previa (CLASES-d, propuesta aprobada (2026-10-02))

Los archivos de una publicación del muro. Dos piezas: la lista de archivos que el maestro elige al publicar (`ListaDeAdjuntosElegidos`, `features/clases/components/lista-de-adjuntos-elegidos.tsx`) y los archivos ya publicados (`AdjuntosDePublicacion`, `features/clases/components/adjuntos-de-publicacion.tsx`). Ninguna usa vidrio: van dentro del panel de la publicación o del formulario, que ya lo tienen (§7.2).

- **Ficha sólida:** cada archivo, elegido o publicado, es una fila con fondo `--muted` (sólido) y `--radius-row`, con un icono de archivo o de imagen (`FileText`, `Image`; 16 px, `--foreground`), el nombre en negrita (`--text-small`, `--foreground`, 13.9 sobre `--muted`; si es largo, parte la línea), el tamaño (`--text-small`, `--muted-foreground`, 8.0 sobre `--muted`) y su acción. El tamaño se escribe con `formatearTamano` ("820 KB", "2.4 MB").
- **Imagen con vista previa:** solo PNG, JPEG, WebP y GIF. Va encima de su ficha, en un `<img>` con `alt="Imagen adjunta: <nombre>"`, alto máximo de 20 rem (`max-h-80`), `--radius-row`, `object-contain`, sin `loading="lazy"` (las vistas previas son URL firmadas de 5 minutos: el muro se vuelve a pedir antes de que venza la primera vista previa). Si la imagen no carga, desaparece y queda su ficha; se recuerda por su URL, así que una URL nueva se vuelve a intentar. Un archivo de otro tipo solo tiene ficha.
- **"Descargar":** `outline`, `size="sm"`, con `enEspera` mientras se pide la URL (§7.3). El nombre del archivo va como texto `sr-only` dentro del botón (nunca `aria-label`). Al pedirla, el navegador navega a la URL firmada y descarga con el nombre original; si falla, un aviso (`sonner`).
- **Elegir archivos:** "Adjuntar archivos" (`outline`, `size="sm"`, icono `Paperclip`) abre el selector del sistema; la ayuda permanente ("Hasta 5 archivos de 25 MB: PDF, imágenes, Word, Excel, PowerPoint o texto.", `--text-small`, `--muted-foreground`) está siempre a su lado, no solo cuando hay un error. Un archivo que no cumple se rechaza al elegirlo, con `ErrorDeCampo` bajo el control (§7.3).
- **"Quitar":** `ghost`, `size="sm"`, con el nombre del archivo como texto `sr-only`. Solo cambia la lista local: no espera nada (sin `enEspera`) y sigue §7.14: el foco va al "Quitar" de la fila vecina y, sin filas, a "Adjuntar archivos"; nunca a `<body>`.
- **Publicar con archivos:** el botón principal ("Publicar anuncio") permanece en `enEspera` desde que pide la primera subida hasta que termina de publicar. Si falla la subida de un archivo, un aviso nombra ese archivo (y, si el servidor rechazó la solicitud, el motivo: "No pudimos subir «nombre»: motivo"), no se publica nada y el formulario conserva lo escrito y los archivos elegidos. Mientras se publica, la lista no cambia: "Quitar" y "Adjuntar archivos" no actúan y una nota con `role="status"` lo dice ("Mientras se publica no puedes cambiar los archivos.", `--text-small`, `--muted-foreground`). Los controles no se ven deshabilitados: la nota es la señal.
- **Borrar una publicación con archivos (§7.14):** la frase de consecuencia pasa a "Se borrará con sus comentarios y adjuntos."; una publicación sin archivos conserva "Se borrará con sus comentarios.".
- **Adjuntos de una entrega (propuesta aprobada (2026-10-12)):** `AdjuntosDePublicacion` (`components/adjuntos/`) acepta la prop opcional `rutaDeArchivos` (la de la entrega del alumno, `…/tareas/:tareaId/entrega`; en 01e, la de un alumno para sus maestros). Sin ella, cada ficha pide la descarga a la ruta de la clase, como siempre; con ella, una ficha aparte la pide a esa ruta. Las dos pintan la misma ficha sólida. Los ganchos `useSolicitarSubidaEn(ruta)` y `useUrlDeDescargaEn(ruta)` piden `${ruta}/archivos` y `${ruta}/archivos/:archivoId/descarga`; `useSolicitarSubida(claseId)` y `useUrlDeDescarga(claseId)` los envuelven con la ruta de la clase (`rutaDeArchivosDeLaClase`), con la misma firma y la misma petición. La zona de entrega (§7.24) usa la misma lista de elegidos, la misma ayuda y la misma validación al elegir.
- **Error al descargar en las vistas de una tarea (propuesta aprobada (2026-10-12), ronda 1):** `AdjuntosDePublicacion` acepta la prop opcional `alFallarLaDescarga`; sin ella, el aviso de siempre. El detalle de la tarea (sus adjuntos y los de "Tu trabajo") y la entrega de un alumno la pasan: si el error dice que la tarea o el alumno ya no existen o que se perdió el acceso a la clase, se vuelve a pedir lo que reemplaza la vista, con un solo aviso aunque otra petición responda lo mismo, y el foco no cae en `<body>`; si `apiClient` redirige, sin aviso; cualquier otro error, el aviso de siempre y la vista quieta. El muro y "Trabajo de clase" siguen con el aviso de siempre.

### 7.20 Detalle de tarea (TAREAS-01d, propuesta aprobada (2026-10-11))

`DetalleTareaView` (`features/tareas/detalle-tarea-view.tsx`) es una pantalla de trabajo (§7.1): vidrio y fondo quieto, en dos columnas desde 1024 px (`grid lg:grid-cols-3`, la izquierda con `lg:col-span-2`) y en una sola por debajo de ese ancho, con utilidades de la escala y sin valores arbitrarios.

- **Columna izquierda (`Card`):** insignia "Tarea" (§7.8), firma y fecha de publicación, título en `h2` (`--text-h2`), "Instrucciones" (`h3`; texto plano con `whitespace-pre-line` y `max-w-prose`, nunca HTML; sin instrucciones no pinta la sección), los adjuntos (§7.19) y la rúbrica de solo lectura.
- **Rúbrica de solo lectura (`RubricaDeSoloLectura`):** `h3` "Rúbrica" y una fila por criterio sobre `--muted` (sólido, `--radius-row`): criterio a la izquierda y "10 puntos" en negrita a la derecha; al final, "Total: 30 puntos". Sin criterios no se pinta: la rúbrica es opcional.
- **Columna derecha:** `Card` "Detalles" (`h3`; lista de definiciones con el rótulo en `--muted-foreground` y el valor en `--foreground`): fecha límite (fecha y hora, y debajo la insignia de vencimiento, §7.7), puntos, categoría ("Examen (40 %)" o "Sin categoría"), tema (o "Sin tema") y la política de entregas tardías ("Se aceptan entregas con retraso" / "No se aceptan entregas después de la fecha límite"). **Fila "Entrega" (propuesta aprobada (2026-10-12)):** después de la de entregas tardías, "Con archivos o enlaces" o "Se marca como completada (los archivos son opcionales)", según "Cómo se entrega".
- **Estudiante (propuesta aprobada (2026-10-12)):** la columna derecha lleva "Detalles", "Tu trabajo" (la zona de entrega, §7.24) y "Comentarios privados" (§7.25), en ese orden. "Detalles" conserva la insignia de vencimiento (S-07). No ve "Editar tarea" ni "Borrar tarea".
- **Maestro y administrador:** debajo de "Detalles", un panel con "Editar tarea" (enlace `outline`, solo si el servidor dice `puedeEditar`) y "Borrar tarea" (`ghost`, solo si dice `puedeBorrar`); ningún botón decide por el rol. "Borrar tarea" pide la confirmación en línea de §7.14: "Se borrará con su rúbrica, sus adjuntos y los comentarios privados de los alumnos." (propuesta aprobada (2026-10-12)), "Sí, borrar tarea" (`destructive`, `enEspera` y guarda síncrona) y "Cancelar" (`outline`), con el foco a "Cancelar" al pedirla y de vuelta a "Borrar tarea" al cancelar. Al borrar, aviso "Tarea borrada" y navegación al muro.
- **Panel "Entregas" (propuesta aprobada (2026-10-12)):** para maestro y administrador, entre "Detalles" y el panel de acciones (también si no hay acciones), un `Card` con el `h3` "Entregas" y el enlace "Ver entregas" (aspecto `outline`) a la vista de la tarea (§7.26). No pide nada. El alumno no lo ve.
- **Borrar una tarea con entregas (propuesta aprobada (2026-10-12), extensión de §7.14):** si el servidor responde `409 TAREA_CON_ENTREGAS`, la confirmación pasa a un segundo paso en el mismo lugar: el mensaje del servidor (con el conteo) en un `<p role="alert">` (`--text-small`), sin aviso (`sonner`), y "Cancelar" (`outline`) con el foco. Solo el administrador ve además "Borrar con las entregas" (`destructive`, `enEspera` y guarda síncrona), que confirma el borrado en cascada; el maestro solo puede cancelar. Mientras un borrado vuela, "Cancelar" no cierra nada. "Cancelar" cierra los dos pasos y devuelve el foco a "Borrar tarea".
- **Estados (§7.10):** error → cargando ("Cargando la tarea…") → datos. Un `404` dice "Esa tarea ya no existe.".
- **Recarga fallida del detalle con la tarea en caché (propuesta aprobada (2026-10-11), M-01):** igual que en la edición (§7.21): se sigue mostrando la última versión de la tarea y un aviso dice "No pudimos actualizar la tarea. Mostramos la última versión que tenemos."; el mensaje de error reemplaza al detalle solo en la primera carga fallida, con un `404`, con un `403 SIN_ACCESO_A_LA_CLASE` (dice "No tienes acceso a esta clase." y deja de ofrecer acciones) o con un `VALIDACION` de `claseId` o `tareaId` (lo mismo que un acceso o una tarea inexistentes). Con cualquier otro fallo (sin conexión, 5xx, 429) el aviso es el mismo y el foco no se mueve. `ACCESO_RESTRINGIDO` y `CAMBIO_DE_CONTRASENA_REQUERIDO` los redirige `apiClient` antes de llegar a la vista.
- **Un solo aviso por fallo (propuesta aprobada (2026-10-11), T-12):** el aviso de recarga fallida sale por cada fallo nuevo de la consulta, nunca por montar la vista con un error ya avisado en caché (volver del formulario al detalle, o abrir "Editar tarea", no lo repite). Dos fallos seguidos avisan dos veces.
- **Borrar con la tarea vieja (propuesta aprobada (2026-10-11), T-11):** si el servidor responde `TAREA_NO_ENCONTRADA`, `BORRADO_NO_PERMITIDO` o `SIN_ACCESO_A_LA_CLASE` al borrar, además del aviso con su mensaje se vuelve a pedir la tarea para que la vista reaccione (el `404` o el `403` de la recarga reemplazan el detalle; `puedeBorrar` en `false` quita "Borrar tarea"). Con `TAREA_NO_ENCONTRADA` también se marcan viejos el muro, el trabajo de clase, los temas y las categorías.
- **Foco cuando una recarga quita el control enfocado (§7.14, propuesta aprobada (2026-10-11), T-09 y T-14):** la vista (detalle y edición) cuelga de una raíz con `tabIndex={-1}`. El foco se considera dentro de la vista si el último `focusin` fue en ella y después no hubo un `focusout` sin destino con el control todavía en el documento (un clic en blanco, dentro o fuera de la vista); al cambiar de pestaña o de aplicación ese `focusout` también ocurre, pero el control sigue siendo el elemento activo y la memoria se conserva. Si una recarga cambia lo que se muestra (un permiso `puedeBorrar` o `puedeEditar` que pasa a `false`, la tarea que ya no existe, un error, otra tarea) y el control que tenía el foco desaparece del documento, el foco va a la raíz; nunca a `<body>`. Cada respuesta y cada fallo nuevo cuentan como un cambio, también un fallo que reemplaza la vista después de otro que la conservó (propuesta aprobada (2026-10-11), T-15); las dos vistas calculan ese momento con la misma función (`claveDeFocoDeLaTarea`, `features/tareas/lib.ts`). No se recoloca si el control sigue en el documento, ni si quien lo tenía lo soltó; una recarga sin cambios no lo mueve. Lo implementa `useFocoAlPerderseElControl` (`features/tareas/hooks.ts`).

### 7.21 Formulario de tarea y rúbrica (TAREAS-01d, propuesta aprobada (2026-10-11))

`FormularioTarea` (`features/tareas/components/formulario-tarea.tsx`) sirve para crear (`h2` "Nueva tarea") y editar (`h2` "Editar tarea"). Va en un `Card`, con una sola acción principal ("Publicar tarea" o "Guardar cambios", `primary`, `enEspera` desde la primera subida hasta la respuesta) y "Cancelar" (enlace `outline` al muro o al detalle). Todos los campos llevan `autoComplete="off"` (el maestro captura datos que no son suyos).

- **Campos:** "Título" (`Input`), "Instrucciones (opcional)" (`Textarea`), "Fecha límite" (`Input type="datetime-local"` con la ayuda "Hora de tu zona horaria."), "Puntos" (`Input type="number"`, 100 propuesto al crear), "Categoría" y "Tema" (`NativeSelect`, §7.3; fecha y puntos comparten fila, y categoría y tema también, que pasan a una columna en pantallas angostas) y "Entregas después de la fecha límite" (control segmentado, §7.3). **"Cómo se entrega" (propuesta aprobada (2026-10-12)):** justo antes de "Entregas después de la fecha límite", el mismo control segmentado de dos botones para una política (§7.3), con "Con archivos o enlaces" (elegido al crear) y "Marcar como completada"; al editar, muestra el valor de la tarea. Cada error va en `ErrorDeCampo` bajo su campo, tanto los del cliente (el mismo esquema del servidor) como los de campo que devuelve el servidor; los demás errores, en un aviso (`sonner`).
- **Categoría:** sin categorías en la clase, la única opción es "Sin categoría". Con categorías, cada opción es "Examen (40 %)" y, mientras la tarea no tenga una, la primera es la opción vacía "Elige una categoría", seleccionada, que no pasa la validación ("Elige la categoría de la tarea.").
- **Editor de rúbrica (`EditorDeRubrica`, `fieldset` "Rúbrica (opcional)"):** una fila por criterio con "Criterio" y "Puntos máximos" (cada etiqueta lleva el número del criterio como texto `sr-only`) y "Quitar criterio" (`ghost`, `size="sm"`, número `sr-only`); "Agregar criterio" (`outline`, `size="sm"`, icono `Plus`) y, con 20 criterios, agregar no hace nada y una nota dice el tope (el botón no usa `disabled`: sigue en el orden de tabulación). Bajo las filas, el total en vivo: "La rúbrica suma 30 puntos. La calificación se escala a los 100 puntos de la tarea." (`--text-small`, `--muted-foreground`). Quitar y agregar solo cambian estado local (sin `enEspera`) y siguen §7.14: al quitar, el foco va al "Quitar criterio" de la fila vecina (la que ocupa su lugar o, si era la última, la anterior) y, sin filas, a "Agregar criterio"; al agregar, a "Criterio" de la fila nueva. Nunca a `<body>`.
- **Adjuntos:** el mismo flujo del muro (§7.19: "Adjuntar archivos", ayuda permanente, fichas sólidas, "Quitar", nota de lista fija mientras se guarda). Al editar, los archivos ya publicados aparecen en su propia lista con "Quitar" (sale de la tarea al guardar); el foco al quitar recorre juntos publicados y elegidos con el criterio de §7.14. Si falla la subida de un archivo, el aviso lo nombra y no se guarda nada.
- **Errores de las filas de la rúbrica (propuesta aprobada (2026-10-11), T-06):** cada fila tiene una llave propia y sus errores ("Criterio" y "Puntos máximos", también los del servidor con prefijo `rubrica.N`, que se asignan a la fila que ocupaba esa posición en el envío) viajan con ella al quitar o agregar filas: nunca pasan a la fila que ocupa su lugar ni se pierden. Si la fila del error se quitó mientras el envío estaba en vuelo (propuesta aprobada (2026-10-11), T-10), el mensaje se muestra como error de la rúbrica entera (`ErrorDeCampo` bajo las filas); las filas que siguen conservan el suyo aunque hayan cambiado de lugar.
- **Opciones que cambian (propuesta aprobada (2026-10-11), T-08):** tras `CATEGORIA_NO_ENCONTRADA`, `CATEGORIA_REQUERIDA` o `TEMA_NO_ENCONTRADO` (al crear y al editar), la lista de categorías o de temas se pide de nuevo y el campo cuya opción ya no existe vuelve a su opción vacía ("Elige una categoría" o "Sin tema"); el error sigue bajo el campo. Una recarga de las listas que falla no desmonta el formulario.
- **Recarga fallida con la tarea en caché (propuesta aprobada (2026-10-11), M-01):** al editar, si la recarga de la tarea falla con un error que no sea `404` (un 5xx, la red), el formulario, lo escrito y el foco no se tocan: un aviso (`sonner`) dice "No pudimos actualizar la tarea. Puedes seguir editando; revisa tu conexión.", uno por cada fallo nuevo y nunca por abrir el formulario con un error ya avisado (T-12). El texto depende del error (propuesta aprobada (2026-10-11), T-13): sin conexión o un 5xx dice "revisa tu conexión"; cualquier otra respuesta del servidor (por ejemplo un 429) dice "No pudimos actualizar la tarea. Puedes seguir editando; inténtalo de nuevo en un momento.". Si después la recarga tiene éxito, el formulario conserva lo escrito y no se sobrescribe con los datos nuevos (se edita sobre la versión con que se abrió; el servidor valida al guardar). Se reemplaza por un mensaje solo cuando la primera carga falla, cuando el error es `404` ("Esa tarea ya no existe.", y el foco va a la raíz de la vista, §7.20), `403 SIN_ACCESO_A_LA_CLASE` ("No tienes acceso a esta clase.": ya no hay nada que guardar), un `VALIDACION` de `claseId` o `tareaId` (igual que esos dos) o cuando la tarea deja de tener `puedeEditar`.
- **Guardar con la tarea vieja (propuesta aprobada (2026-10-11), T-11):** si el servidor responde `TAREA_NO_ENCONTRADA`, `EDICION_NO_PERMITIDA` o `SIN_ACCESO_A_LA_CLASE` al guardar, además del aviso (o del error bajo el campo) se vuelve a pedir la tarea: el formulario a medio escribir se reemplaza por "Esa tarea ya no existe.", "No puedes editar esta tarea." o "No tienes acceso a esta clase." y el foco va a la raíz. Con `TAREA_NO_ENCONTRADA` también se marcan viejos el muro, el trabajo, los temas y las categorías. Al crear no hay tarea en caché: un `SIN_ACCESO_A_LA_CLASE` solo avisa y el formulario conserva lo escrito.
- **Conflicto al guardar (propuesta aprobada (2026-10-12)):** si otra persona guardó o movió la tarea mientras se editaba (`409 TAREA_MODIFICADA`), un aviso (`sonner`) con el mensaje del servidor; la tarea se pide de nuevo ("Guardar cambios" sigue en `enEspera`, sin `disabled`, y no se puede volver a enviar mientras tanto) y el formulario se reinicia con la versión actual (lo escrito y los archivos elegidos se descartan) y el foco va a "Título". Si la recarga falla, lo escrito se conserva y sale el aviso de recarga fallida; con `404`, `403` o sin `puedeEditar`, la vista se reemplaza como en "Recarga fallida". Ninguna otra recarga reinicia el formulario: se edita sobre la versión con que se abrió. Mismo criterio que el editor de categorías (§7.23); no hay aviso en línea ni componente nuevo.
- **Carga previa:** el formulario pide primero las categorías y los temas de la clase (error → cargando → formulario).
- **Lectura fresca al abrir (propuesta (ENTREGAS-01 trivial)):** si al abrir "Editar tarea" la tarea en caché se está recargando (por ejemplo, alguien la movió de tema), la vista dice "Cargando la tarea…" hasta que esa primera lectura termina y el formulario nace con la versión fresca. Con la caché fresca no espera. Si la lectura falla, sigue "Recarga fallida" (aviso y formulario con lo que hay, o el mensaje que reemplaza la vista). Solo la primera: las recargas posteriores no desmontan ni reinician el formulario.

### 7.22 Trabajo de clase y temas (TAREAS-01e, propuesta aprobada (2026-10-11))

Desde CLASES-03 (propuesta (DOCS-04); fijada en propuesta (CLASES-03c)), "Trabajo de clase" se llama "Actividades de aprendizaje" y solo lista actividades (hoy, tareas); los materiales viven en "Recursos" (§7.30). Los conteos de cada tema y "Sin tema" son los de la sección; la confirmación de borrar un tema cuenta todo lo que pasa a «Sin tema» (actividades y recursos) o, si ese total no está, dice "Sus actividades y recursos pasarán a «Sin tema».". Los temas se crean, renombran, ordenan y borran aquí.

`TrabajoView` (`features/clases/trabajo-view.tsx`) es una pantalla de trabajo (§7.1) dentro de la clase: las actividades (hoy, tareas) agrupadas por tema; la fila "Material" de abajo solo se alcanza por compatibilidad hasta su retiro (CLASES-03c). El muro sigue cronológico (§7.18).

- **Orden:** "Sin tema" primero, solo si tiene elementos, y después los temas en su orden. Dentro de cada uno, del más reciente al más antiguo. Sin temas ni elementos, un `EstadoVacio` en un `Card`: "Aún no hay actividades en esta clase." (CLASES-03c).
- **Sección de un tema (`SeccionDeTema`, `components/seccion-de-tema.tsx`):** un panel (`Card`, su vidrio sale de ahí) con un `h2` que lleva el nombre y el conteo en `--muted-foreground` ("Unidad 1 · 3 elementos"), con `tabIndex={-1}` para recibir el foco. Un tema vacío dice "Aún no hay nada en este tema." y no pide nada.
- **Carga por tema:** cada sección pide su primera página de **5** elementos al montarse ("Ver más de `<tema>`", `outline` con `enEspera`, pide 20 más; está en espera también mientras la lista del tema se recarga en segundo plano, tras mover, publicar, borrar o al volver a la pestaña, así que un clic no se une a la recarga ni se pierde: se acepta cuando la recarga termina; corrección T-19, propuesta aprobada (2026-10-11)). Como máximo 6 lecturas van a la vez; las demás esperan su turno en el orden de la vista. Esperar el turno y esperar la respuesta se ven igual: el patrón de carga de §7.10 (`Cargando` con "Cargando `<tema>`", `role="status"`), sin estado visual nuevo y nunca el vacío. Un fallo solo afecta a su sección (`MensajeError` con su texto; el 400 del cursor dice "Este tema cambió mientras lo veías. Vuelve a abrir Actividades de aprendizaje para verlo completo.").
- **Tarea:** la fila de entrega de §7.7 (`FilaDeEntrega`, `components/fila-de-entrega.tsx`): un enlace al detalle en vidrio fuerte, `--radius-row`, 16 px de relleno, con el cuadro de fecha de 44 × 44 px (`size-11`, `--radius-date`; el día en `--text-h2` con cifras tabulares y el mes abreviado en `--text-caption` 700) y, a la derecha, el título en 700 (dos líneas como máximo) y el estado en palabras de `vencimientoDe`. Fondo y color del cuadro: `--warning-soft` y `--warning` para una fecha próxima; `--muted` y `--muted-foreground` para una pendiente o vencida (variante de TAREAS-01, §7.7). El enlace empieza con "Tarea:" solo para lectores de pantalla.
- **Foro (propuesta (FORO-01)):** la fila de la tarea con «Foro:» oculto y la insignia «Foro» (§7.8); enlaza al foro. «Crear foro» (`outline`, `MessagesSquare`) va junto a «Crear tarea», que sigue siendo la única acción principal. El detalle, en §7.34.
- **Material (`ElementoDeTrabajo`, `components/elemento-de-trabajo.tsx`):** la misma fila de vidrio fuerte, con la insignia "Material" (`BookOpen`, §7.8), la firma y la fecha, el título y "Ver material" / "Ocultar material" (`ghost`, `sm`, `aria-expanded` y `aria-controls`), que despliega el texto (plano, `whitespace-pre-line`, `max-w-prose`) y los adjuntos de §7.19.
- **Maestro y administrador:** arriba, "Crear tarea" (enlace `primary`, icono `Plus`; la única acción principal de la vista), "Nuevo tema" (`outline`; abre en línea un `Card` con "Nombre del tema", "Crear tema" y "Cancelar") y "Categorías de calificación" (enlace `outline`). En cada tema (nunca en "Sin tema"): "Renombrar" (`ghost`, `sm`; formulario en línea con "Guardar nombre"), "Subir" y "Bajar" (iconos `ChevronUp` y `ChevronDown`, `icon-sm`, con "Subir tema `<nombre>`" como texto `sr-only`; no aparecen en el primero ni en el último) y "Borrar tema" (`ghost`, `sm`), con la confirmación en línea de §7.14: "Sus `<n>` elementos pasarán a «Sin tema»." (o "Su elemento…", o "El tema no tiene elementos."), "Sí, borrar tema" (`destructive`, `enEspera`) y "Cancelar". En cada elemento que el servidor deja mover (`puedeMover`), y solo en la perspectiva de maestro o administrador (el alumno nunca lo ve, aunque el dato lo diga; corrección T-16, propuesta aprobada (2026-10-11)), un `NativeSelect` con la etiqueta `sr-only` "Tema de «`<título>`»" y "Mover" (`outline`, `sm`, `enEspera`). El nombre del tema repetido o vacío va bajo su campo con `ErrorDeCampo`. Con el envío en vuelo ("Crear tema", "Guardar nombre" o "Sí, borrar tema" en espera), "Cancelar" no actúa (sin `disabled` ni espera propia) y un segundo clic o Enter no repite la petición; al llegar la respuesta, el foco sigue §7.14 (corrección M-01 y M-02, propuesta aprobada (2026-10-11)).
- **Foco (§7.14):** el formulario de tema, al abrirse, lleva el foco a su campo y, al cerrarse (guardado o cancelado), lo devuelve a "Nuevo tema" o a "Renombrar". Tras "Subir" o "Bajar", el foco sigue en el mismo botón del tema que se movió o, si ese ya no se muestra, en el otro botón del mismo tema. Tras borrar un tema, el foco va al "Borrar tema" del tema vecino entre los que ya estaban (o a su encabezado) y, sin vecinos, al encabezado de la vista. Tras mover un elemento fuera de su sección, al "Mover" de la fila vecina y, sin vecinas, al encabezado de la sección. "Ver más" sigue §7.14 (el primer elemento nuevo o el encabezado). Nunca a `<body>`.
- **Recarga fallida:** si la lista de temas no se puede volver a pedir, la vista conserva la última y un aviso lo dice una vez por fallo ("No pudimos actualizar Actividades de aprendizaje. Mostramos la última versión que tenemos."); solo la reemplaza un `403 SIN_ACCESO_A_LA_CLASE`.

### 7.23 Categorías de calificación (TAREAS-01e, propuesta aprobada (2026-10-11))

`CategoriasView` (`features/clases/categorias-view.tsx`, `…/categorias`, maestro y administrador; no es una sección) en un `Card`: `h2` "Categorías de calificación" y la frase "Los pesos deben sumar 100 %. Cada categoría cuenta según su peso en la calificación general." en `--muted-foreground`.

- **Editor en bloque (`EditorDeCategorias`, `components/editor-de-categorias.tsx`):** una fila por categoría sobre `--muted` (sólido, `--radius-row`; no es vidrio sobre vidrio) con "Nombre" y "Peso" (con el sufijo "%" a la derecha; cada etiqueta lleva "de la categoría `<n>`" como texto `sr-only`), el conteo "`<n>` tareas" y "Quitar" (`ghost`, `sm`, con el nombre como texto `sr-only`). Una categoría con tareas no ofrece "Quitar": en su lugar, la nota "Tiene `<n>` tareas.". Debajo, "Agregar categoría" (`outline`, `sm`, `Plus`), el total en vivo en `role="status"` y 700 ("Total: 100 %", "Total: 80 %. Faltan 20 %.", "Total: 110 %. Sobran 10 %.") y "Guardar categorías" (`primary`, `enEspera`). Todos los campos con `autoComplete="off"`. El peso admite un "%" pegado ("40 %").
- **Sin categorías:** "Esta clase no tiene categorías. Sus tareas se califican por puntos." con "Agregar categoría"; guardar la lista vacía quita todas.
- **Validación y errores:** "Guardar categorías" valida con el esquema del servidor. El error de una fila ("Escribe el nombre de la categoría", "El peso debe ser un número entero de 1 a 100") va bajo su campo y viaja con su fila (llave estable); el de la lista entera ("Los pesos deben sumar 100 %", nombres repetidos, el tope) va bajo el total, con `ErrorDeCampo`. Al quitar una fila, sus errores se van con ella: nunca pasan a otra fila ni al total (corrección T-17, propuesta aprobada (2026-10-11)). Mientras se guarda, la lista no cambia. Un conflicto del servidor (una categoría que ganó tareas o que ya no existe) avisa con su mensaje y el editor parte de la lista nueva.
- **Foco (§7.14):** al quitar una fila, el foco va al "Quitar" de la fila que ocupa su lugar (o a su nombre si no lo tiene) y, sin filas, a "Agregar categoría"; al agregar, al nombre de la fila nueva. Cuando la respuesta del servidor reemplaza la lista (al guardar, o tras un conflicto), cada fila conserva su lugar y el campo que tenía el foco lo conserva; si esa fila ya no está (un conflicto quitó las nuevas), el foco va al primer campo de la lista; nunca a `<body>` (corrección T-18, propuesta aprobada (2026-10-11)).

### 7.24 Zona de entrega (propuesta aprobada (2026-10-12))

"Tu trabajo" (`TuTrabajo`, `features/tareas/components/tu-trabajo.tsx`) es un `Card` con una sección (`tabIndex={-1}`). Su encabezado `h3` "Tu trabajo" (`tabIndex={-1}`) se pinta siempre: mientras carga ("Cargando tu entrega…"), tras un error (`MensajeError`) y con la entrega cargada, cuando lleva al lado `EstadoEntregaBadge` (§7.8). Una recarga fallida con la entrega ya en caché sigue mostrando la última. Lo que se muestra lo decide el servidor (`puedeEntregar`, `puedeAnular`).

**Se puede entregar: `FormularioDeEntrega`.**
- **Nota de retraso:** si ya venció y la tarea acepta tardías, antes del formulario va "La fecha límite ya pasó. Tu entrega quedará marcada con retraso." (`--text-small`, `--muted-foreground`).
- **Archivos:** "Adjuntar archivos" con su ayuda permanente y la lista de elegidos (§7.19).
- **Campo de enlaces (`CampoDeEnlaces`):** `Input type="url"` con la etiqueta visible "Enlace", `autoComplete="off"`, "Agregar enlace" (`outline`, `sm`, icono `Link`) y la ayuda permanente "Hasta 5 enlaces que empiecen con https:// o http://.". Enter en el campo agrega, no entrega.
- **Validación de un enlace:** agregar valida con el esquema de `shared/` y guarda el enlace normalizado. Un `javascript:` o un enlace con usuario muestra "Escribe un enlace que empiece con https:// o http://." en `ErrorDeCampo` y no se agrega.
- **Tope de enlaces:** con 5, "Agregar enlace" no hace nada (sin `disabled`) y una nota dice "Ya agregaste 5 enlaces. Quita uno para agregar otro.".
- **Enlaces agregados:** cada uno es una ficha sólida (`--muted`) con el texto completo (`wrap-anywhere`) y "Quitar" (`ghost`, `sm`, el enlace como `sr-only`). Al quitar, el foco va al "Quitar" vecino y, sin enlaces, al campo.
- **Un solo botón principal (`primary`):** "Entregar tarea" si la tarea requiere adjuntos o si hay algo agregado; "Marcar como completada" si no los requiere y no hay nada.
- **Espera y guarda:** el botón está en `enEspera` desde la primera subida hasta la respuesta, con guarda síncrona con ref: un doble clic o un Enter repetido entregan una sola vez. Mientras tanto la lista no cambia y una nota con `role="status"` lo dice ("Mientras se entrega no puedes cambiar los archivos ni los enlaces.").
- **Entrega vacía:** si la tarea requiere adjuntos y no hay nada, no pide nada y muestra "Agrega al menos un archivo o un enlace para entregar." en `ErrorDeCampo`.
- **Subida:** cada archivo se pide por la ruta de la entrega y se sube directo al almacén, sin el token. Si falla una subida, el aviso la nombra y no se entrega nada.
- **Éxito:** aviso "Tarea entregada" (o "Marcaste la tarea como completada"), la entrega se reemplaza con la respuesta, "Trabajo de clase" se marca viejo y el foco va al `h3`.
- **Errores del servidor:** un `409` de la entrega (al entregar o al anular) avisa con el mensaje del servidor, vuelve a pedir la tarea y la entrega (así "Detalles", la insignia y la zona dicen la tarea vigente) y marca viejo "Trabajo de clase"; un `404` de la tarea (también al comentar en el hilo) avisa y la vista se reemplaza por "Esa tarea ya no existe." (§7.20). `ENTREGA_VACIA` y un enlace inválido del servidor se marcan bajo su grupo, sin aviso ni renovación: el primero describe el botón principal y el segundo describe el campo "Enlace" y lo marca inválido (`aria-describedby` y `aria-invalid`), hasta que cambian los enlaces (propuesta aprobada (2026-10-12), ronda 1). Bajo un campo hay un solo mensaje: el error del servidor se descarta en cuanto el campo cambia (se escribe, se intenta agregar o se quita un enlace) y, si el local dice lo mismo, no se repite (propuesta aprobada (2026-10-12), ronda 2). Un error que reemplaza la vista (la tarea ya no existe o se perdió el acceso a la clase) se avisa una sola vez aunque entregar, anular y comentar respondan lo mismo a la vez (ronda 2). Un error de archivos, del almacén, un 5xx o la red solo avisan.

**Entregada o calificada: `EntregaRealizada`.**
- **Fecha:** "Entregaste el lunes 6 de octubre a las 14:30", o "Marcaste como completada el …" si la entrega no lleva archivos ni enlaces.
- **Adjuntos:** los de §7.19, descargados por la ruta de la entrega.
- **Enlaces (`ListaDeEnlaces`):** lista con divisores. Cada enlace va con su texto completo en `--link`, `target="_blank"` y `rel="noopener noreferrer"`, y con "(se abre en otra pestaña)" como `sr-only`. Es el único enlace de `features/tareas` que abre otra pestaña.
- **Anular:** si `puedeAnular`, "Anular entrega" (`outline`) pide la confirmación en línea de §7.14:
  - la frase "Se quitarán tus archivos y enlaces. Podrás volver a entregar." o, si ya venció y la tarea acepta tardías, "… Si vuelves a entregar, quedará marcada con retraso.";
  - "Sí, anular entrega" (`destructive`, `enEspera`, guarda con ref) y "Cancelar" (`outline`);
  - el foco va a "Cancelar" al pedirla y vuelve a "Anular entrega" al cancelar; mientras vuela, "Cancelar" no cierra nada.
- **Éxito al anular:** aviso "Entrega anulada", el formulario vacío y el foco al `h3`.
- **Calificada:** "Tu entrega ya está calificada.". Con la calificación publicada, debajo va su lectura (§7.27): "Calificación: 8.5 de 10", la fecha y, con rúbrica, el desglose por criterio (CALIFICACIONES-01c, propuesta aprobada (2026-10-26)).
- **Calificada sin entrega (CALIFICACIONES-01c, propuesta aprobada (2026-10-26); P-03 c′):** "entregó" es tener fecha de entrega, no el estado. Si el maestro calificó a quien no entregó (con la entrega ya cerrada), la frase es "No entregaste esta tarea y ya está calificada." (`--text-small`, `--muted-foreground`), sin fecha de entrega, sin "Anular entrega" y con la lectura de la calificación de §7.27.

**Cerrada.**
- **Sin entrega:** "La fecha límite ya pasó y esta tarea no acepta entregas con retraso.", sin formulario ni acción.
- **Con entrega:** la entrega sin "Anular entrega" y la misma frase.

**Foco cuando una recarga quita el control.** Una recarga de la entrega puede quitar el control que tenía el foco: un `409`, un cambio en otra pestaña, o la entrega que pasa a cerrada o a calificada. En ese caso el foco va a la sección de "Tu trabajo", nunca a `<body>`. Lo hace `useFocoAlPerderseElControl`, el mismo gancho del detalle (§7.20).

### 7.25 Hilo privado (propuesta aprobada (2026-10-12))

"Comentarios privados" (`HiloPrivado`, `features/tareas/components/hilo-privado.tsx`; props `rutaDelHilo`, `puedeEscribir` y `textoDePrivacidad`) es un `Card` con el `h3` "Comentarios privados" (`tabIndex={-1}`). Debajo va el texto de privacidad en `--muted-foreground`; para el alumno: "Solo tú, tus maestros y la administración pueden verlos.". Estados: error → cargando ("Cargando los comentarios privados…") → vacío ("Aún no hay comentarios privados.") → lista.

- **Lista:** del más antiguo al más reciente, con divisores de 1 px en `--border` (como §7.18) y sin vidrio fuerte.
  - Cada comentario lleva su firma (`FirmaDelAutor`: la insignia "Administración" la decide el servidor), la fecha (`--text-small`, `--muted-foreground`) y el texto plano (`whitespace-pre-line`, `wrap-anywhere`).
  - Nada se decide por `propio`: en esta fase no se borra ni se edita (S-04).
- **"Ver más comentarios":** `outline`, `sm`, `enEspera={isFetching}` (también durante una recarga). Sigue el foco de §7.14: si desaparece al cargar lo último, el foco va al primer comentario nuevo (`tabIndex={-1}`) y, sin nuevos, al `h3`. Si la página falla, avisa solo con el hilo montado y con un error que no reemplaza la vista ni redirige `apiClient`: un `404` de la tarea o un `403` de la clase renuevan la tarea y la vista dice su mensaje, sin aviso (propuesta aprobada (2026-10-12), ronda 2).
- **Formulario (si `puedeEscribir`):** `Textarea` "Comentario privado" (etiqueta visible, `autoComplete="off"`) y "Enviar comentario" (`outline`, `enEspera`, guarda con ref).
  - Vacío o solo con caracteres invisibles: "Escribe tu comentario" en `ErrorDeCampo`, sin pedir nada.
  - Un error del texto que da el servidor va en el mismo `ErrorDeCampo` (un solo mensaje) y se descarta al escribir (propuesta aprobada (2026-10-12), ronda 2).
  - Al enviar con éxito: el campo se vacía, la lista se renueva y el foco vuelve al campo.

### 7.26 Entregas de una tarea (propuesta aprobada (2026-10-12))

Dos vistas para maestro y administrador, pantallas de trabajo (§7.1) dentro de la clase: la lista de entregas de una tarea (`EntregasView`, `features/tareas/entregas-view.tsx`, `…/tareas/:tareaId/entregas`) y la entrega de un alumno (`EntregaDeAlumnoView`, `entrega-de-alumno-view.tsx`, `…/entregas/:alumnoId`). Cada una cuelga de una raíz con `tabIndex={-1}` y sigue el foco del detalle (§7.20): si una recarga quita el control enfocado, el foco va a la raíz.

- **Lista ("Entregas"):** un `Card` con "Volver a la tarea" (enlace `ghost` `sm` con flecha), el `h2` "Entregas" (`tabIndex={-1}`), el título de la tarea en `--muted-foreground` y el conteo "Entregaron 12 de 30 alumnos." ("de 1 alumno" en singular). Debajo, la tabla opaca (`TablaDeEntregas`, la misma regla del roster, §8): "Alumno" (negrita), "Estado" (`EstadoEntregaBadge` con `estadoDeEntregaVisible`: "Sin entregar" si venció), "Entregada" (fecha y hora, o "—") y "Acciones" ("Ver entrega", enlace `outline` `sm` con el nombre del alumno como texto `sr-only`). Estados: error → cargando ("Cargando las entregas…") → vacío ("Aún no hay alumnos en esta clase.") → datos.
- **"Ver más alumnos":** `outline`, `enEspera={isFetching}` (también durante una recarga) y guarda con ref. Si desaparece al cargar la última página, el foco va al "Ver entrega" de la primera fila nueva o, sin filas nuevas, al `h2`. Si el cursor ya no sirve (`400`), la lista dice "La lista de alumnos cambió mientras la veías. Vuelve a abrir Entregas para verla completa." sin aviso. Otro fallo avisa una vez, solo con la vista montada, y conserva las filas; un `404` de la tarea o un `403` de la clase reemplazan la vista sin aviso.
- **Entrega de un alumno:** un `Card` con "Volver a las entregas", el `h2` con el nombre del alumno y su insignia de estado, el título de la tarea, "Entregó el lunes 6 de octubre a las 14:30" ("Marcó como completada el …" sin archivos ni enlaces, o "Todavía no entrega."), los adjuntos (§7.19, descargados por la ruta de la entrega del alumno) y los enlaces (`ListaDeEnlaces`, §7.24). Debajo, el hilo privado (§7.25) con el texto "Solo el alumno, los maestros de la clase y la administración pueden verlos."; el maestro escribe, el administrador no ve el formulario y una nota (`--text-small`, `--muted-foreground`) dice "La administración puede leer este hilo, pero no escribir en él.".
- **Errores:** "No encontramos a ese alumno en esta clase." (`404 ALUMNO_NO_ENCONTRADO`, también si llega al comentar, al pedir más comentarios o al descargar un adjunto (ronda 1, §7.19): un solo aviso y la vista se reemplaza) y "Esa tarea ya no existe." reemplazan la vista, con la regla del detalle (§7.20). Ninguna de las dos vistas muestra estado de pago, restricción de acceso ni correos.
- **Calificación (CALIFICACIONES-01c, propuesta aprobada (2026-10-26)):** entre el `Card` de la entrega y el hilo privado va un `Card` con el `h3` "Calificación" (`tabIndex={-1}`). El maestro ve ahí el panel de calificación y el administrador, la lectura de la calificación o "Sin calificar todavía." (`--text-small`, `--muted-foreground`), sin ningún campo ni botón: el administrador lee y no califica (S-01). Los dos se describen en §7.27.

### 7.27 Calificación de una entrega (CALIFICACIONES-01c, propuesta aprobada (2026-10-26))

Tres piezas en `features/tareas/components/`: el panel de calificación del maestro (`PanelDeCalificacion`, `panel-de-calificacion.tsx`, con su formulario interno), la lectura de una calificación (`CalificacionDeLaEntrega`, `calificacion-de-la-entrega.tsx`; la usan "Tu trabajo" del alumno, §7.24, y la vista del administrador, §7.26) y la nota de entrega cerrada. Los números salen de `formatearPuntos` (`lib/format.ts`): hasta 2 decimales, sin ceros de relleno ni separador de miles ("8.5", "10", "7.78").

**Panel de calificación (maestro).** Un `Card` con el `h3` "Calificación" (`--text-h3`, `tabIndex={-1}`).
- **Cuándo hay formulario:** si la entrega está entregada o ya calificada; si el alumno no entregó, solo con la entrega cerrada (la fecha límite pasó y la tarea no acepta entregas con retraso; P-03 c′). Si no, solo la frase "Podrás calificar cuando el alumno entregue o cuando se cierre la entrega." (`--text-small`, `--muted-foreground`), sin formulario.
- **Nota de entrega cerrada:** mientras la entrega de quien no entregó sigue sin calificar (estado `asignado`, con la entrega cerrada), antes del formulario va "Este alumno no entregó la tarea y la entrega ya está cerrada." (`--text-small`, `--muted-foreground`). Una vez calificada (al actualizar su calificación), la nota ya no sale. Es texto, no una insignia: el estado de la entrega ya lo dice la insignia del encabezado (§7.8).
- **Con rúbrica:** un campo por criterio, en el orden de la rúbrica, con la etiqueta visible "Claridad (de 5 puntos)" (`Label`, `--text-small` 700, `wrap-anywhere`), un `Input` de texto con `inputMode="decimal"` y `autoComplete="off"` (son datos de otra persona) y su error en `ErrorDeCampo` (`--danger-soft`), enlazado con `aria-describedby` y `aria-invalid`. Debajo, un texto que no es región viva: "Suma de la rúbrica: 7 de 9 · Calificación: 7.78 de 10" (`--text-small`, `--muted-foreground`), con lo que ya es válido y la misma fórmula del servidor (decide el servidor).
- **Sin rúbrica:** un solo campo "Calificación (de 80 puntos)".
- **Valores aceptados:** de 0 al máximo, con punto o coma decimal y hasta 2 decimales. Vacío: "Escribe los puntos de este criterio." o "Escribe la calificación."; fuera de rango, con letras o con signo: "Escribe de 0 a 5 puntos."; con más decimales: "Usa hasta 2 decimales.". Con un error no se pide nada y el foco va al primer campo con error.
- **Comentario:** `Textarea` "Comentario para el alumno (opcional)", `autoComplete="off"`, con la ayuda permanente "Se publica en los comentarios privados de esta entrega." (`--text-small`, `--muted-foreground`) enlazada con `aria-describedby`. El comentario va al hilo privado (§7.25), no se guarda en el panel.
- **Un solo botón principal (`primary`):** "Calificar y devolver" si la entrega no tiene calificación; "Actualizar calificación" si ya la tiene. `enEspera` mientras se envía y, tras un `409`, mientras se recarga, con guarda síncrona con ref: un doble clic o un Enter repetido mandan una sola petición. Enter en un campo envía.
- **Lo que se vio:** la versión de la entrega, los puntos y la rúbrica de la tarea nacen con el formulario, y las etiquetas dicen los de ese momento. Una recarga de fondo no cambia lo escrito; si otra persona cambió algo, el guardado recibe un `409`.
- **Éxito:** aviso "Calificación publicada" (o "Calificación actualizada"), el panel se reinicia con lo guardado y el foco va al `h3`.
- **Tras un `409`** (la entrega cambió, la rúbrica o los puntos cambiaron, o la entrega ya no se puede calificar): un aviso con el mensaje del servidor, la vista recarga la entrega (y la tarea, si el conflicto depende de ella) y el panel se reinicia con lo actual, con el foco en el `h3`; si ya no se puede calificar, el panel pasa a la frase y el foco sigue en el `h3`. Si la recarga falla, nada se reinicia, lo escrito se conserva y un solo aviso lo dice: "No pudimos cargar la entrega actual. Revisa tu conexión e inténtalo de nuevo." o, si lo que falló es la tarea, el aviso de recarga fallida del detalle (§7.20). Un error que reemplaza la vista no se avisa otra vez.
- **Otros errores:** un error de un campo que el panel tiene se marca bajo ese campo, sin aviso; si el panel no tiene ese campo, un solo aviso con el mensaje del servidor, sin marcar ningún campo. Ni el aviso ni el error del campo llevan el nombre técnico del campo y, si al mensaje no le queda texto, dicen "Algo salió mal. Inténtalo de nuevo."; un `404` de la tarea o del alumno, o un `403` de la clase, avisan una vez y la vista se reemplaza (§7.26); un `5xx` o la red, un aviso.
- **Sin textos de estado:** el panel nunca escribe "Calificado" ni "Entregó el …": eso lo dicen la insignia y el `Card` de la entrega.

**Lectura de la calificación.** "Calificación: 8.5 de 10" (`--text-body` 700, `--foreground`), debajo "Calificada el lunes 6 de octubre a las 14:30" (`--text-small`, `--muted-foreground`, en la zona local) y, con rúbrica, una lista sin viñetas ni divisores con "Claridad: 4 de 5" por criterio (`--text-small`, `--foreground`, `wrap-anywhere`). Nunca muestra la versión de la entrega ni la calificación de otro alumno. Sin calificación, la lectura no aparece (en la vista del administrador, "Sin calificar todavía.").

### 7.28 Gradebook (CALIFICACIONES-01d, propuesta aprobada (2026-10-26))

`GradebookView` (`features/calificaciones/gradebook-view.tsx`), la sección "Calificaciones" del maestro y del administrador (`…/clases/:id/calificaciones`, §7.16). Es una pantalla densa dentro de la clase (§2, principio 7; §8).

- **Contexto opaco:** la raíz de la vista (la que lleva `tabIndex={-1}` y recibe el foco cuando una recarga quita el control que lo tenía) marca `data-material="opaco"`, también en el maestro, sin `data-densidad` (sus botones ya miden 36 px por su tamaño `sm` y no hay campos). Todo lo que pinta el gradebook cuelga de ella: el panel (`Card`, que en ese contexto pasa a `--surface`), los botones `outline` (borde de 2 px en tinta, §7.3) y la tabla. No hay ningún elemento de vidrio ni otro fondo escrito a mano que el `--surface` de la columna fija. El encabezado y las secciones de la clase (`ClaseLayout`) conservan su material. En el administrador quedan dos contextos opacos anidados (el de `ContenedorRol` y el de la vista), sin efecto visible.
- **Panel:** el `h2` "Calificaciones" (`tabIndex={-1}`), el resumen, «Exportar a Excel» (solo con la tabla o el texto del cursor a la vista), los botones de las ventanas y la tabla, en ese orden (CALIFICACIONES-02b, propuesta aprobada (2026-11-04)).
- **Resumen** (`ResumenDelGradebook`): de toda la clase, no de la ventana. "30 alumnos" ("1 alumno"), "Promedio de la clase: 82.4 %" ("Promedio de la clase: —" si nadie tiene algo que cuente) y "3 en riesgo" en insignia `warning` con `TriangleAlert` (con ninguno, "0 en riesgo" en insignia `muted`, sin icono). `--text-small`, cifras tabulares.
- **Ventanas** (`NavegacionDelGradebook`): las dos dimensiones se recorren por ventanas, no agregando filas: "Tareas más recientes", "Tareas más antiguas", "Alumnos anteriores" y "Alumnos siguientes" (`outline`, `sm`). Cada botón aparece solo si aplica (nunca un botón no disponible): los de avanzar, con un cursor siguiente; los de regresar, con ventanas anteriores en esa dimensión. Los cuatro llevan `enEspera` mientras la consulta pide algo (también una recarga de fondo) y una guarda síncrona: dos clics piden una sola ventana. La tabla anterior se ve hasta que llega la nueva. Si el botón pulsado ya no está al llegar la ventana, el foco va al `h2`.
- **Tabla** (`TablaDelGradebook`): la tabla opaca de §7.9 con su `caption` para el lector de pantalla ("Calificaciones por alumno y tarea").
  - **Columna fija:** la primera columna, "Alumno" (el nombre en negrita, `wrap-anywhere`), se queda a la izquierda al desplazar la tabla en horizontal (`sticky left-0`), con fondo `--surface` también en su encabezado, para que las celdas no se vean debajo.
  - **Columnas:** una por tarea de la ventana, con el título en dos líneas como máximo, "de 10 puntos" y la categoría o "Sin categoría". Al final, "Promedio" (porcentaje o "—") y "Riesgo".
  - **Celdas:** cada una es un enlace (`--link`) a la entrega de ese alumno en esa tarea, relativo a la ruta de la clase, con la calificación ("8.5") o el estado en palabras ("Entregado", "Entregado con retraso", "Sin entregar"); la asignada sin vencer se ve "—" y se oye "Asignado". El nombre accesible suma "<alumno>, <tarea>" como texto `sr-only`. Una calificada que se entregó tarde dice además "con retraso" debajo (`--text-small`, `--muted-foreground`).
  - **Riesgo:** la insignia "En riesgo" (`warning`, `TriangleAlert`, §7.8) y, debajo, el motivo en texto ("Promedio menor a 70 %", "3 o más tareas vencidas sin entregar", separados por " · " si son los dos); sin riesgo, "—".
  - Filas de 48 px (`h-12`), cifras tabulares a la derecha. La tabla se desplaza en horizontal dentro de su contenedor; la página nunca.
- **Estados:** error → cargando ("Cargando las calificaciones…") → vacío ("Aún no hay alumnos en esta clase." o "Aún no hay tareas en esta clase.", dentro del panel, solo en la primera ventana, sin cursores) → datos. Una ventana pedida con cursor que llega vacía (el alumno o la tarea del cursor desapareció entre dos ventanas) no es la clase vacía: en lugar de la tabla dice, en el mismo `MensajeError`, el texto del cursor que ya no sirve, y el resumen y los botones de las ventanas siguen para poder regresar. Un error sin tabla a la vista (primera carga o ventana nueva) o que la reemplaza (se perdió el acceso a la clase) va en un solo `MensajeError`, sin aviso: el cursor que ya no sirve dice "La clase cambió mientras veías las calificaciones. Vuelve a abrir Calificaciones para verlas completas."; lo demás, "No tienes acceso a esta clase." o "No pudimos cargar las calificaciones. Inténtalo de nuevo.". Nunca el mensaje del servidor. Una recarga de fondo que falla con la tabla a la vista la conserva, sin aviso. Si una recarga quita el control con el foco, el foco va a la raíz, nunca a `<body>`. Pulsar la sección "Calificaciones" estando en ella vuelve a la primera ventana, sin pilas, y la pide de nuevo, con o sin el texto del cursor a la vista: sin aviso, sin repetir una petición en vuelo y con el foco en la sección, como en el muro (CALIFICACIONES-01d, propuesta aprobada (2026-10-26)).
- **Exportar a Excel** (CALIFICACIONES-02b, propuesta aprobada (2026-11-04)): `ExportarAExcel` (`components/exportar-a-excel.tsx`), un botón `outline` `sm` con el icono `FileSpreadsheet` y «Exportar a Excel», entre el resumen y los botones de las ventanas, solo con la tabla o el texto del cursor a la vista (nunca en los vacíos, en la carga ni con un error). Exporta toda la clase, no la ventana. Lleva `enEspera` mientras exporta y mientras el gradebook pide una ventana, y una guarda síncrona. Avisa con sonner, un aviso a la vez (`id` fijo): «Se descargó «<archivo>».» o el error, nunca con el texto del servidor; «No hay calificaciones que exportar: la clase no tiene alumnos o tareas.» y «Esta clase tiene demasiadas calificaciones para exportarlas en un solo archivo.» son los dos avisos sin promesa de reintento; el foco se queda en el botón. El archivo, `Calificaciones - <clase> - AAAA-MM-DD.xlsx`, tiene una hoja «Calificaciones»: «Alumno», «Correo», una columna por actividad de la más antigua a la más reciente y «Promedio (%)»; debajo de los títulos, la categoría («Sin categoría») y los puntos; las tres primeras filas en negrita y las dos primeras columnas y tres primeras filas inmovilizadas. La calificación va como número; sin calificar, el estado en palabras («Asignado», «Entregado», «Entregado con retraso», «Sin entregar»); sin promedio, «—». Nunca el estado de pago ni la restricción (P-13).
- Nunca muestra estado de pago, restricción de acceso ni correos (el correo solo va en el archivo exportado, P-13).

### 7.29 Mis calificaciones y cálculo (CALIFICACIONES-01d, propuesta aprobada (2026-10-26))

`MisCalificacionesView` (`features/calificaciones/mis-calificaciones-view.tsx`), la sección "Calificaciones" del alumno (`/estudiante/clases/:id/calificaciones`, §7.16). Pantalla de trabajo con vidrio (§7.1): un `Card` con el `h2` "Mis calificaciones" (`tabIndex={-1}`), dentro de una raíz con `tabIndex={-1}`.

- **Calificación general:** "Calificación general" (`--text-small` 700, `--muted-foreground`) y el porcentaje en `--text-h2` (700, cifras tabulares), o "Aún no tienes tareas calificadas que cuenten."; debajo, "Ver cálculo" (`outline`, sin espera: no pide nada), que abre el modal. Sale de la última página cargada.
- **Filtro:** `NativeSelect` (§7.3) con la etiqueta visible "Mostrar" y las opciones "Todas", "Asignadas", "Entregadas", "Calificadas" y "Sin entregar". El filtro lo aplica el servidor. El selector sigue a la vista con la opción elegida en todos los estados, así que al cambiarlo el foco se queda en él. Nunca un error de campo: sus valores son cerrados.
- **Lista** (`ListaDeMisCalificaciones`): filas con divisores de 1 px en `--border` y sin vidrio fuerte (como §7.25). Cada fila: el título (enlace en `--link`, 700, `wrap-anywhere`, al detalle de la tarea), la categoría o "Sin categoría" y la fecha límite con el texto de `vencimientoDe` ("Vence en 2 días", "Venció el …"), los dos en `--text-small` y `--muted-foreground`; a la derecha, la insignia del estado (`EstadoEntregaBadge`, §7.8) y, si está calificada, "8.5 de 10" en 700.
- **"Ver más tareas":** `outline`, `enEspera` mientras la consulta pide algo y guarda síncrona. Si desaparece al cargar la última página, el foco va al enlace de la primera fila nueva o, sin filas nuevas, al `h2`. Si el cursor ya no sirve, la lista dice "Tus tareas cambiaron mientras las veías. Vuelve a abrir Calificaciones para verlas completas." sin aviso; otro fallo avisa una vez por intento ("No pudimos cargar más tareas. Inténtalo de nuevo."), solo con la vista montada, y conserva las filas.
- **Estados de la lista:** error → cargando ("Cargando tus calificaciones…") → vacío (uno por filtro: "Aún no hay tareas en esta clase.", "No tienes tareas asignadas pendientes.", "No tienes tareas entregadas sin calificar.", "Aún no tienes tareas calificadas.", "No tienes tareas sin entregar.") → datos. Un error sin filas a la vista, o la pérdida del acceso, va en un solo `MensajeError` en lugar de la lista ("No pudimos cargar tus calificaciones. Inténtalo de nuevo." o "No tienes acceso a esta clase."), sin aviso y nunca con el mensaje del servidor. Una recarga de fondo que falla con filas a la vista las conserva, sin aviso. Pulsar la sección "Calificaciones" estando en ella vuelve a pedir la lista desde la primera página con el filtro elegido, con o sin el texto del cursor a la vista: sin aviso, sin repetir una petición en vuelo (tampoco la de "Ver más tareas") y con el foco en la sección (CALIFICACIONES-01d, propuesta aprobada (2026-10-26)).
- **Modal "Cálculo de tu calificación"** (`CalculoDeCalificacion`; RF-18, excepción de modal del PRD): el diálogo de §7.11, más ancho en escritorio (`sm:max-w-2xl`).
  - **Por puntos:** "Esta clase califica por puntos: se suman los puntos de tus tareas calificadas y se dividen entre los puntos posibles." y "Obtuviste 85 de 100 puntos: 85 %." (700).
  - **Por categorías:** "Las categorías sin tareas calificadas no cuentan: su peso se reparte entre las demás." y una tabla (§7.9) con "Categoría", "Peso", "Peso que cuenta", "Tu porcentaje" y "Tareas calificadas" (cifras a la derecha; "—" en "Peso que cuenta" y "Tu porcentaje" de una categoría sin tareas calificadas); si hay tareas calificadas sin categoría, "1 tarea sin categoría no cuenta en tu calificación general." (o "N tareas…"); al final, "Tu calificación general: 87.5 %." (700).
  - **Sin nada que cuente:** "Todavía no tienes tareas calificadas que cuenten en tu calificación general.".
  - Un solo control de cierre, "Cerrar" al pie. Si una recarga trae otro cálculo con el modal abierto, el contenido se actualiza sin cerrarse.
- Nunca muestra el promedio de la clase, la calificación de otro alumno ni la versión de una entrega.

### 7.30 Recursos (propuesta (DOCS-04); fijada en propuesta (CLASES-03d))

`RecursosView` (`features/clases/recursos-view.tsx`). Para el maestro y el administrador, arriba, "Nuevo recurso" en un `Card` (`FormularioRecurso`) con la frase de destino ("Se publicará en Recursos del docente." o "… de aprendizaje.") y "Publicar recurso" (`primary`, la única acción principal). El título vacío o sin contenido visible dice "Escribe el título del recurso" (`ErrorDeCampo` bajo "Título del recurso", §7.3), al publicar y al editar. Después, dos bloques en este orden, cada uno una `section` con su `h2` visible: "Recursos de aprendizaje" (lo del administrador, firmado "Administración") y "Recursos del docente" (lo de los maestros). Dentro de cada bloque, un panel (`Card`) por tema con recursos de ese bloque, con su `h3` ("Unidad 1 · 3 recursos"): "Sin tema" primero y después los temas en su orden; un tema sin recursos de ese bloque no aparece. Cada sección pide 5 y "Ver más de `<tema>`" 20 (como §7.22). **Fila (`ElementoDeRecurso`):** vidrio fuerte, `--radius-row`, insignia "Recurso" (`muted`, `BookOpen`), firma y fecha, título en `h4`; "Ver recurso" / "Ocultar recurso" despliega la descripción (texto plano), los adjuntos (§7.19) y "Ver comentarios (n)" (§7.18). Acciones solo con el permiso del servidor y nunca para el estudiante: "Editar recurso" (enlace `outline`, `sm`), "Borrar recurso" (`ghost`, `sm`, con la confirmación de §7.14: "Se borrará con sus comentarios." o "… y adjuntos.", "Sí, borrar recurso") y "Mover" (§7.22). Vacío por bloque: "Aún no hay recursos de aprendizaje." / "Aún no hay recursos del docente.". **Editar recurso** (`…/recursos/:id/editar`): el mismo formulario con "Guardar cambios" y "Cancelar", los adjuntos publicados con "Quitar", lectura fresca al abrir, conflicto al guardar y recarga fallida como §7.21, y "Volver a Recursos" en sus mensajes. Al final va el bloque «Grabaciones» (§7.35, ENVIVO-01g2).

- **"Tema" en el formulario (propuesta (CLASES-03d)):** al crear, como "Tema" del material en §7.18: solo con la lista de temas de la clase ya llegada y con al menos un tema, y si no se pudo pedir, la nota "No pudimos cargar los temas. El recurso se publicará sin tema.". Al editar, el formulario vuelve a pedir la lista al abrirse y el campo aparece, con el tema del recurso elegido, solo cuando llega esa respuesta (una lista anterior a la apertura no cuenta); si esa lista ya no trae el tema, el campo dice "Sin tema". Mientras se pide, el campo no se muestra y no hay texto de carga. Si no se pudo pedir, en su lugar va la nota en línea "No pudimos cargar los temas. El recurso conserva su tema." (`--text-small`, `--muted-foreground`, sin aviso ni `role="alert"` y sin marcar ningún campo; propuesta (CLASES-03e)). Si después llega una lista pedida tras la apertura, el campo aparece y la nota se va. En los dos casos, al guardar, el recurso conserva su tema.
- **Foco cuando algo sale de la vista (propuesta (CLASES-03d); §7.14):** al borrar o mover un recurso, el foco va al mismo control de la fila vecina ("Borrar recurso" o "Mover") o a la fila y, sin vecinas, al `h3` de su sección. Si la fila sigue pero el control con el foco desaparece (ya no hay permiso de borrar o de mover), va al `h3`. Si la sección se queda sin recursos y desaparece, va al `h3` de la sección vecina del mismo bloque y, sin vecinas, al `h2` del bloque. Nunca a `<body>`. Al editar, si la vista se reemplaza por un mensaje, el foco va a su raíz; tras un conflicto al guardar, a "Título del recurso".
- **Errores de carga (propuesta (CLASES-03d)):** un error en un bloque o en una sección solo afecta a ese bloque o a esa sección. Una recarga que falla con datos a la vista (la lista de un bloque, una sección o "Ver más de `<tema>`") conserva lo que hay y da un aviso por fallo, con el mismo identificador en toda la vista: se ve uno a la vez. "Ver más" sigue a la vista para repetir. El cursor vencido reemplaza la lista de su sección con "Este tema cambió mientras lo veías. Vuelve a abrir Recursos para verlo completo.".

### 7.31 Dudas (propuesta (DOCS-04); fijada en propuesta (CLASES-03e))

`DudasView` (`features/clases/dudas-view.tsx`). `h2` "Dudas" y debajo "Lo que escribas aquí lo ve toda la clase." (`--text-small`, `--muted-foreground`). Para el estudiante y el maestro, un `Card` con "Escribe tu duda" (`Textarea`) y "Publicar duda" (`primary`, la acción principal de la vista); el administrador no escribe. La lista en un `Card`, con divisores de 1 px en `--border` y sin vidrio fuerte (como §7.25), de la más reciente a la más antigua: firma, fecha, la insignia `success` "Resuelta" con `CircleCheck` (nunca solo color), el texto plano y el control de las respuestas: "Ver respuestas (n)" con una o más; "Responder" con ninguna, para el estudiante y el maestro, que despliega el formulario de respuesta (el administrador, sin respuestas que leer, no ve control); desplegado, "Ocultar respuestas" con cualquier número, para que no haya dos "Responder" en la misma duda; es un solo botón que conserva el foco al cambiar de texto (Enmienda 4). "Marcar como resuelta" / "Quitar «Resuelta»" es un solo botón (`ghost`, `sm`, en espera) que conserva el foco al cambiar; "Borrar duda" con la confirmación de §7.14 ("Se borrará con sus respuestas.", "Sí, borrar duda"). Las respuestas se despliegan como los comentarios de §7.18 ("Escribe una respuesta", "Responder" `outline`, "Borrar" con "Sí, borrar respuesta"). Cada acción solo donde el servidor la permite.

- **Foco cuando algo sale de la vista (propuesta (CLASES-03e); §7.14):** al borrar una duda, o si ya no existía al marcarla, al responderla o al borrar una de sus respuestas, el foco va al mismo control de la duda vecina ("Marcar como resuelta" si estaba en ese botón; si no, "Borrar duda") o a la vecina y, sin vecinas, al `h2` "Dudas". Al borrar una respuesta, va al "Borrar" de la respuesta vecina o a la vecina y, sin vecinas, al `h3` "Respuestas" (solo para lectores). Si la duda sigue pero el control con el foco desaparece (ya no hay permiso de marcar o de borrar, o el administrador se queda sin el control de las respuestas porque la duda ya no tiene ninguna), va a la fila de la duda. Si la persona ya había salido de ese control, el foco no se mueve. "Responder", con la duda sin respuestas, lleva el foco al campo "Escribe una respuesta". Nunca a `<body>`.
- **Errores y vacío (propuesta (CLASES-03e)):** sin dudas, "Aún no hay dudas en esta clase."; una duda sin respuestas, al abrirse, solo muestra el formulario, sin texto de vacío. El texto vacío o sin caracteres visibles dice "Escribe tu duda" o "Escribe tu respuesta" (`ErrorDeCampo`, §7.3). Como en Avisos, una recarga de la lista que falla la reemplaza por el mensaje de error, sin aviso. El error de las respuestas solo afecta a su bloque. El cursor vencido reemplaza la lista con "Las dudas cambiaron mientras las veías. Vuelve a abrir Dudas para verlas completas." y el bloque con "Las respuestas cambiaron mientras las veías. Vuelve a abrirlas para verlas completas."; mientras se ven, "Ver más dudas" o "Ver más respuestas" no se ofrece. Mientras una duda se borra, su bloque de respuestas conserva lo que mostraba, no se vuelve a pedir y "Ver más respuestas" queda en espera; si se despliega sin respuestas cargadas, no muestra nada hasta que la duda sale de la lista.

### 7.32 Clase archivada y clases anteriores (ADMIN-01d1 y 01d2, propuesta aprobada (2026-11-10))

Una clase archivada es de solo lectura para todos (RN-10). La interfaz no pinta lo que el servidor negaría con `409 CLASE_ARCHIVADA`.

- **Solo lectura por contexto (ADMIN-01d1, propuesta aprobada (2026-11-10)):** `ClaseLayout` provee el contexto de solo lectura de `components/clase/`; con él, cada sección deja de pintar sus controles de escritura (formularios de publicar, comentar, preguntar y responder; borrar, editar, mover, marcar «Resuelta», ordenar temas, guardar categorías, calificar, el hilo privado, inscribir y quitar, el código de invitación y «Editar clase»). Nada se muestra deshabilitado: el control no está. Ningún texto de una archivada pide usar lo que se ocultó. Bajo el encabezado va el aviso de §7.16.
- **Categorías de solo lectura (ADMIN-01d1, propuesta aprobada (2026-11-10)):** en una archivada, «Categorías» muestra la lista de nombres con su peso (cifras tabulares a la derecha), sin el editor.
- **Una ruta de escritura en una archivada (ADMIN-01d1 y 01d2, propuesta aprobada (2026-11-10)):** si se llega por la URL a editar la clase, editar un recurso, crear o editar una tarea, la vista no pinta el formulario: muestra "Esta clase está archivada: solo se puede consultar." (`MensajeError`) y el enlace "Volver a la clase" (`outline`).
- **Foco cuando la clase pasa a solo lectura (ADMIN-01d1, propuesta aprobada (2026-11-10)):** si el control que tenía el foco desaparece porque la clase se archivó, el foco va al control vecino de la misma fila o lista cuando lo hay (§7.14) y, si no, al `h1` de la clase; nunca a `<body>`, y nunca se le quita el foco a un elemento que la persona eligió. Un efecto asíncrono que llega después de que la clase entró en solo lectura no reinicia, navega ni mueve el foco (`useGeneracionDeSoloLectura`).
- **Personas en una archivada (ADMIN-01d2, propuesta aprobada (2026-11-10)):** la tabla de alumnos va sin la columna «Acciones», y el administrador no ve la tarjeta "Asignar maestro".
- **Listas "Clases anteriores" del alumno y "Clases archivadas" del maestro (ADMIN-01d2, propuesta aprobada (2026-11-10)):** una `Card` con el título en `h1` y, dentro, una lista con divisores de 1 px en `--border` (sin tarjetas por clase): el nombre de la clase como enlace (`--link`, 700), los maestros y "Archivada el {fecha}" en `--text-small` y `--muted-foreground`. De la archivada más recientemente a la más antigua, de 20 en 20, con «Cargar más» (`outline`, `enEspera={isFetching}`, foco de `useFocoAlCargarMas`, repetidas descartadas por `id`). Si la página siguiente falla, el mensaje de error aparece y «Cargar más» se queda debajo, con el foco. Vacíos: "No tienes clases anteriores" y "No tienes clases archivadas".
- **El enlace del pie de los inicios (ADMIN-01d2, propuesta aprobada (2026-11-10)):** al final del inicio del alumno y del maestro, una `Card` con un enlace de tamaño `enlace` que dice lo mismo que el título de su lista ("Clases anteriores" o "Clases archivadas"). Ninguna de las dos listas va en la barra lateral (§7.4).
- **La vista de una clase anterior del alumno (ADMIN-01d2, propuesta aprobada (2026-11-10)):** `/estudiante/clases-anteriores/:claseId`. El encabezado (una `Card`) lleva "Volver a clases anteriores" (tamaño `enlace`) y el nombre de la clase en `h1`; debajo, el aviso de §7.16 y "Mis calificaciones" (§7.29), sin secciones. Si la clase ya está activa, la vista lleva a su ruta normal. El maestro abre una archivada en su vista de siempre, y su "Volver a mis clases" lleva a "Clases archivadas".

### 7.33 Dashboard, usuarios y ficha de una cuenta (ADMIN-01f, propuesta aprobada (2026-11-10))

Pantallas densas y opacas del administrador (§7.1, §8).

- **Dashboard con cifras (`/admin`, `InicioAdminView`):** una `Card` con el título "Inicio" en `h1` y tres cifras en una lista de definiciones (`dl`, tres columnas desde 640 px, una por debajo): la etiqueta en `--text-small` y `--muted-foreground` ("Alumnos con cuenta activa", "Maestros con cuenta activa", "Clases activas") y la cifra en `--text-display` con cifras tabulares. Sin series ni gráficas. Debajo, otra `Card` con los accesos: una lista de enlaces con forma de botón `outline`, uno por cada destino del administrador de la barra salvo "Inicio", en el mismo orden, con su etiqueta y su icono (`ACCESOS_DEL_INICIO`, que se deriva de `DESTINOS_POR_ROL`); ninguno lleva a una ruta que no exista. Si el resumen falla, su panel se reemplaza por el error.
- **Tabla de usuarios:** §7.9.
- **Ficha de una cuenta (`/admin/usuarios/:usuarioId`, `UsuarioView`):** dentro de una `Card` con el título "Usuarios" en `h1`, una región (`section` con `aria-labelledby` de su `h2`, que es el nombre de la cuenta; cierra R-15 de DESIGN-01). Debajo del nombre, los datos en una lista de definiciones de dos columnas desde 640 px: "Correo", "Rol", "Cuenta" (insignia de §7.8) y "Alta" (fecha corta). Después, las acciones: «Editar nombre» (abre en línea "Nombre completo" con "Guardar nombre" y "Cancelar"), «Dar de baja» (`destructive`, abre el diálogo de §7.11) o «Reactivar» (`outline`, sin confirmación), y, si es alumno, «Restringir acceso» (diálogo) o «Restablecer acceso» (`outline`, sin confirmación) y el estado de pago con el control segmentado de §7.3 y "Guardar". Restablecer la contraseña (§7.13 y §7.14) y corregir el correo siguen en la ficha, como antes de ADMIN-01. Un solo mensaje de error a la vez entre sus controles (E-01). Si la cuenta ya no existe, la ficha dice "Esa cuenta ya no existe." con el enlace "Volver a Usuarios".

### 7.34 Foro (propuesta (FORO-01))

Un foro es una actividad calificable (como una tarea, §7.20 y §7.27) en la que la clase participa por escrito.
- **La fila del foro en «Foro» (FORO-01c1):** la fila de §7.7, con dos diferencias. Al inicio del enlace va "Foro:" oculto (`rotulo`), en lugar de "Tarea:", y a la derecha, un complemento (`complemento`): para el alumno, la insignia de su estado (§7.8); para el maestro y el admin, «{n} participaciones», «1 participación» o «Sin participaciones», en `--text-small` y `--muted-foreground`. Sin `complemento` ni `rotulo`, la fila es la de §7.7. En la lista, «Crear foro» es la acción principal del maestro y del admin, y no se pinta en una clase archivada.
- **En «Actividades» (FORO-01d):** la fila del foro es la de §7.7 con "Foro:" oculto y, a la derecha, la insignia neutra «Foro» con `MessagesSquare`. Enlaza al foro. «Crear foro» (`outline`, `MessagesSquare`) va junto a «Crear tarea», que sigue siendo la única `primary`; no se pinta en una archivada. «Mover» funciona igual que el de una tarea.
- **El detalle del foro (FORO-01c2):** la composición de §7.20, con la insignia «Foro», el `h3` «Planteamiento» y la política del foro en «Detalles». Para el maestro y el admin, en la columna derecha, un panel «Participantes» (`h3`) con «Ver participantes» (`outline`, icono `Users`), también en una clase archivada (es lectura; no pide nada), y debajo las acciones del foro.
- **El panel «Participaciones» (FORO-01d):** un `Card` bajo el planteamiento, con el `h3` «Participaciones» (`tabIndex={-1}`) y «Lo que publiques aquí lo ve toda la clase.».
  - El alumno que puede participar ve «Escribe tu participación» y «Publicar participación», su acción principal. Antes del campo puede ir la nota de retraso, y si ya no puede participar, el texto de cerrado.
  - El admin ve «La administración puede leer este foro, pero no participar en él.».
- **Cada participación:** la lista va de la más antigua a la más reciente, con divisores de 1 px en `--border` (§7.25). Lleva la firma (`FirmaDelAutor`), la fecha y la hora en `--text-small` y `--muted-foreground`, «Tuya» si es propia, la insignia `warning` «Con retraso» con `Clock` (nunca solo color) y el texto plano.
- **El control de réplicas:** un solo botón que conserva el foco al cambiar de texto, con `aria-expanded`.
  - «Ver réplicas (n)» con una o más, y el conteo es el mayor entre el de la lista y lo que el bloque ya cargó.
  - «Replicar» sin réplicas, para quien puede replicar.
  - Desplegado, «Ocultar réplicas».
  - El admin, sin réplicas que leer, no ve control.
- **El bloque de réplicas:** su `h4` «Réplicas», oculto (`sr-only`, `tabIndex={-1}`), la lista ascendente con firma, fecha y hora y «Con retraso», «Ver más réplicas», y «Escribe tu réplica» con «Publicar réplica» (`outline`). El maestro replica siempre; el alumno, si puede; el admin, nunca. En una archivada no hay formulario.
- **Publicar:** lo nuevo aparece al final de lo cargado. Con páginas por cargar, al pulsar «Ver más» queda en su lugar, porque las listas se unen con la última aparición de cada fila. Una recarga antes de «Ver más» lo deja de mostrar hasta cargar más (O-01d-5).
- **«Borrar» (solo el admin, decidido por `puedeBorrar` del dato):** «Borrar» con el nombre oculto («participación de {nombre}», «réplica de {nombre}»), la confirmación en línea de §7.14 con sus textos y «Sí, borrar participación» o «Sí, borrar réplica». Al pedirla, el foco va a «Cancelar». Al borrar, va al mismo control de la vecina o a la vecina y, sin vecinas, al `h3` o al `h4` del bloque.
- **"Tu participación" (alumno):** un `Card` en la columna derecha, una región con el `h3` «Tu participación», la insignia de su estado y «Participaste el {fecha} a las {hh:mm}» («… con retraso») o «Todavía no participas.». Desde 01e, con calificación, debajo de un divisor de 1 px en `--border`: el `h4` «Calificación» con la calificación en lectura de §7.27 (y antes, «No participaste en este foro y ya está calificado.» si no participó) y el bloque «Comentarios de tu maestro» (`h4`, `tabIndex={-1}`), que solo se pide con calificación y no se pinta mientras carga ni si está vacío.
- **El foco cuando desaparece un control dentro de un bloque** (una recarga, un `409`, un `404`, la clase que pasa a solo lectura): va al encabezado de ese bloque (el `h3` «Participaciones», el `h4` «Réplicas» y, desde 01e, el `h2` «Participantes», el `h3` «Sus participaciones» y el `h3` «Comentarios de la devolución» o el `h4` «Comentarios de tu maestro»), nunca a `<body>`. La raíz de la vista queda para la vista reemplazada y para el salto a otro foro. Si la clase pasa a solo lectura con el foco en el panel de calificación, el foco sigue §7.32 (el `h1` de la clase).
- **Errores y vacío:** «Aún no hay participaciones en este foro.».
  - La primera carga fallida de cada bloque dice su texto en el bloque, sin aviso («No pudimos cargar las participaciones.», «No pudimos cargar las réplicas.», «No pudimos cargar las participaciones de este alumno.», «No pudimos cargar los comentarios de la devolución.», «No pudimos cargar los comentarios de tu maestro.»).
  - Una recarga fallida con datos conserva lo que se ve y avisa una vez por fallo.
  - Si la principal desaparece mientras se ven sus réplicas, el aviso es «Esa participación ya no existe.» y la fila sale.
  - El cursor vencido dice su frase, sin «Ver más».
- **"Participantes" (FORO-01e):** §7.26 con los textos del foro: «Volver al foro», el `h2` «Participantes» (`tabIndex={-1}`), el título del foro, «Participaron {n} de {m} alumnos.» («de 1 alumno»), la tabla de entregas con las columnas «Alumno», «Estado», «Participó» y «Acciones», «Ver participación» (`outline`, `sm`) con el nombre oculto, y «Ver más alumnos». Una recarga fallida con datos conserva la lista y avisa «No pudimos actualizar la lista de alumnos. Mostramos la última versión que tenemos.» (DH-20). Estados: error (la vista se reemplaza, como Entregas) → cargando («Cargando las participaciones…») → vacío («Aún no hay alumnos en esta clase.») → datos. Si el cursor ya no sirve, dice «La lista de alumnos cambió mientras la veías. Vuelve a abrir Participantes para verla completa.», sin «Ver más alumnos».
- **La participación de un alumno (FORO-01e):** §7.26 con «Volver a los participantes», su nombre en `h2` con su insignia, el título del foro y «Participó el {fecha} a las {hh:mm}» o «Todavía no participa.». Debajo, cada uno en su `Card`:
  - «Sus participaciones» (`h3`), lo que escribió, de lo más antiguo a lo más reciente con divisores de 1 px: la fecha y la hora, «Con retraso» (`warning`, `Clock`), «En respuesta a» con la firma de la persona a quien responde (`FirmaDelAutor`) en sus réplicas, el texto plano y «Ver más participaciones»;
  - el panel de §7.27 para el maestro, con los textos del foro («Se publica en los comentarios de la devolución.», «Podrás calificar cuando el alumno participe o cuando se cierre el foro.», «Este alumno no participó y el foro ya está cerrado.»); la calificación en lectura para el admin y en una clase archivada;
  - «Comentarios de la devolución» (`h3`), en solo lectura, con «Ver más comentarios» y, vacío, «Aún no hay comentarios de la devolución.».
  - Errores: «No encontramos a ese alumno en esta clase.», «Ese foro ya no existe.» o la falta de acceso reemplazan la vista. Una recarga fallida con datos avisa una vez por fallo «No pudimos actualizar la participación de este alumno. Mostramos la última versión que tenemos.». Si falla la recarga tras un `409` de calificar, el aviso es «No pudimos cargar la participación actual. Revisa tu conexión e inténtalo de nuevo.»; si falla la del foro (sola o con la de la participación), el único aviso de la recarga es el del foro, «No pudimos actualizar el foro. Mostramos la última versión que tenemos.» (T-01). La lista vacía de «Sus participaciones» dice «Aún no hay participaciones de este alumno.». Mientras carga, la vista dice «Cargando la participación…» (DH-22).

### 7.35 Clases en vivo (propuesta (ENVIVO-01))

Una clase en vivo se da en el aula de BigBlueButton, que se abre en una pestaña nueva. La plataforma la programa, la lista y firma la entrada de cada persona.
- **La página «Clases en vivo» de una clase (ENVIVO-01f):** `EnVivoView` (`features/envivo/en-vivo-view.tsx`), en `…/clases/:claseId/en-vivo` de las tres perspectivas, bajo el encabezado de la clase y sin sección activa (§7.16). Se llega por el enlace «Clases en vivo» del encabezado. Arriba, una `Card` con el `h2` «Clases en vivo» y, para el maestro y el administrador en una clase activa, la nota «Si nadie entra al aula en unos minutos, se cierra sola. Si pasa, vuelve a pulsar «Iniciar».» (`--text-small`, `--muted-foreground`). Debajo, para todos, «Las grabaciones de esta clase están en Recursos.» y el enlace «Ir a Recursos» (tamaño `enlace`; ENVIVO-01g2), que lleva a la sección «Grabaciones» de Recursos con el foco en su `h2`; volver a esa página con «atrás» o recargarla también lleva ahí, y pulsar «Recursos» en la barra de la clase sigue llevando al principio (ENVIVO-01g2b). Al llegar, la página deja el título arriba, a 20 px del borde (`scroll-mt-5`), sin animación, y lo vuelve a dejar ahí cada vez que cambia la altura de la página; deja de hacerlo en cuanto la persona toca, desplaza con la rueda o el dedo, pulsa una tecla o mueve el foco a otro control (ENVIVO-01g2c).
- **Programar (maestro y administrador):** una `Card` con el `h3` «Programar clase en vivo», los campos «Título», «Fecha y hora» (el control de fecha y hora del navegador, en la hora local) y «Duración» (`NativeSelect`, de 15 minutos a 5 horas, 1 hora por omisión), y debajo «Programar» (`primary`, la acción principal de la página) e «Iniciar ahora» (`outline`), que crea la clase en vivo con la hora actual y abre el aula. El error de un campo va en `ErrorDeCampo`; cualquier otro, en un `MensajeError` dentro de la tarjeta. Un solo mensaje a la vez. Si falta un dato al programar, al guardar o al iniciar, el foco va al primer campo con error (ENVIVO-01h2).
- **Las listas:** dos `Card`, «Próximas» (de la más cercana a la más lejana; la que está en curso sigue aquí hasta su hora de fin) y «Anteriores» (de la más reciente a la más antigua), cada una con su `h3` y una lista con divisores de 1 px en `--border` (§7.25), de 20 en 20 con «Ver más clases próximas» o «Ver más clases anteriores» (`outline`, `enEspera={isFetching}`, foco de `useFocoAlCargarMas`). Cada fila lleva el título en `h4`; la fecha larga con año, la hora en 24 h y la duración («martes 2 de diciembre de 2026, 18:00 · 1 hora») en `--text-small` y `--muted-foreground`; y, si es hoy, la insignia de evento de §7.8 («En vivo hoy · 18:00»). Los controles van a la derecha y, a 360 px, debajo. En «Próximas»: «Entrar» (alumno) o «Iniciar» (maestro y administrador), `outline` y `size="sm"`, con el título oculto en su nombre; y, mientras nadie la ha abierto, «Editar» y «Cancelar clase» (`ghost`, `sm`). En «Anteriores» no hay «Entrar» ni «Iniciar»; una que nunca se abrió conserva solo «Cancelar clase». Vacíos: «No hay clases en vivo programadas.» y «Aún no hay clases en vivo anteriores.».
- **Editar:** en la misma fila, el formulario de programar con los datos de la clase en vivo, «Guardar cambios» (`outline`) y «Cancelar» (`ghost`); una fila a la vez. Si otra persona la cambió, el formulario dice «Otra persona cambió esta clase en vivo. Revisa los datos y vuelve a guardar.», trae los datos nuevos y lleva el foco a «Título».
- **Cancelar clase:** la confirmación en línea de §7.14 con «Nadie podrá entrar a esta clase en vivo y saldrá de la lista.», «Sí, cancelar clase» (`destructive`, `enEspera`) y «No cancelar» (`outline`, en lugar de «Cancelar», para no repetir el verbo de la acción). Al pedirla, el foco va a «No cancelar».
- **«Entrar» (`BotonEntrar`, `components/en-vivo/boton-entrar.tsx`, compartido):** abre una pestaña nueva en el mismo clic y la lleva al aula cuando la plataforma firma la entrada. Si la entrada falla, cierra la pestaña y avisa una vez con el motivo («Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.», «La clase en vivo está llena. Avisa a tu maestro.»). Si el navegador bloquea la pestaña, va al aula en la misma. El enlace del aula nunca se muestra.
- **Foco:** al cancelar, va al mismo control de la fila vecina, a la vecina o al `h3` de su lista; si la clase en vivo se abre y pierde «Editar» y «Cancelar clase», a su «Iniciar»; si la clase pasa a archivada, §7.32. Nunca a `<body>`.
- **Errores:** la primera carga fallida de una lista dice «No pudimos cargar las clases en vivo. Revisa tu conexión e inténtalo de nuevo.» en su tarjeta, sin aviso, y la otra lista sigue; vuelve a pedirse al pulsar «Clases en vivo» o al volver a la página. Una recarga o un «Ver más» fallidos por la red o el servidor conservan lo que se ve y avisan una vez «No pudimos actualizar las clases en vivo. Mostramos la última versión que tenemos.»; otro error reemplaza la lista por su mensaje. Si el cursor ya no sirve, la lista dice «Las clases en vivo cambiaron mientras las veías. Vuelve a abrir Clases en vivo para verlas completas.», sin «Ver más».
- **Clase archivada:** las dos listas se leen, sin la tarjeta de programar, la nota ni ningún control (§7.32). Si una acción que estaba en curso falla por la red o el servidor después de que la clase se archivó, el aviso dice solo lo que pasó, sin pedir que se repita: «No pudimos guardar la clase en vivo.», «No pudimos cancelar la clase en vivo.» o «No pudimos abrir el aula.».
- **«Próximas clases en vivo» en los inicios (ENVIVO-01g1):** en el inicio del alumno y del maestro, entre el bloque destacado (§7.5) y «Mis clases», una `Card` con el `h2` «Próximas clases en vivo» y las clases en vivo y salas de la administración de hoy y los próximos 7 días (hasta 20), de la más cercana a la más lejana, con divisores de 1 px en `--border`. Cada fila lleva el título (`--text-body`, 700), debajo el nombre de la clase o «Sala de la administración» y la fecha larga con año y la hora en 24 h (`--text-small`, `--muted-foreground`), la insignia de evento de §7.8 si es hoy y, a la derecha (debajo, a 360 px), «Entrar» o, para el maestro en sus clases, «Iniciar» (`outline`, `sm`, el `BotonEntrar` de arriba). Ninguna es la acción principal del inicio. Sin elementos, el bloque no se pinta, y mientras carga, tampoco. Si no se pudo cargar, dice en el bloque «No pudimos cargar tus próximas clases en vivo. Revisa tu conexión e inténtalo de nuevo.» (nota en línea, sin aviso); si se queda sin filas mientras se ve, «No tienes clases en vivo en los próximos 7 días.». Si una fila sale con el foco en su botón, el foco va al bloque, nunca a `<body>`. Los motivos de una sala son los suyos («La administración todavía no inicia esta sala. Inténtalo en unos minutos.», «La sala está llena. Avisa a administración.»).
- **«En vivo» del administrador: salas (ENVIVO-01h):** destino «En vivo» de la barra (`/admin/en-vivo`, icono `Video`, activo en sus subrutas), pantalla densa y opaca (§8). Una `Card` con el `h1` «En vivo» y «Nueva sala» (`primary`, la acción principal); debajo, «Próximas salas» y «Salas anteriores», cada una una tabla (§7.9) con «Sala», «Inicio», «Duración», «Invitados» (el conteo: «2 clases y 5 personas»; los invitados se ven al editar) y «Acciones», de 20 en 20 con «Ver más salas próximas» o «Ver más salas anteriores». En «Próximas», «Iniciar» (`outline`, `sm`; abre el aula en una pestaña nueva, como «Entrar»), y mientras nadie la abrió, «Editar» y «Borrar sala» (`ghost`, `sm`; borrar con la confirmación de §7.14: «Nadie podrá entrar a esta sala y saldrá de la lista.», «Sí, borrar sala» y «No borrar»). En «Anteriores», sin «Iniciar»; una que nunca se abrió conserva solo «Borrar sala». «Nueva sala» y «Editar sala» son vistas propias (`/admin/en-vivo/salas/nueva` y `/admin/en-vivo/salas/:salaId`) con «Volver a En vivo», «Título de la sala», «Fecha y hora», «Duración» e «Invitados»: las clases activas con casillas y «Cargar más clases» (las invitadas que ya no están en la lista, aparte y marcadas), y las personas con «Buscar persona por nombre o correo», «Invitar» y la lista de «Personas invitadas» con «Quitar». Al pie, «Crear sala» (`primary`) e «Iniciar ahora» (`outline`), o «Guardar cambios» y «Cancelar». Una sala ya abierta no se edita: la vista dice «Esta sala ya se abrió: no se puede cambiar ni borrar.». Si otra persona la cambió, el formulario dice «Otra persona cambió esta sala. Revisa los datos y vuelve a guardar.», trae los datos nuevos y lleva el foco a «Título de la sala». Si falta un dato, el foco va al primer campo con error; el error de los invitados queda ligado al título «Invitados», que recibe el foco. Si la búsqueda de personas es muy corta o muy larga, «Buscar» no busca y lleva el foco al campo, con su error ligado (ENVIVO-01h2).
- **«Grabaciones» en Recursos (ENVIVO-01g2):** en «Recursos» de la clase, después de los dos bloques de §7.30, una `section` con el `h2` «Grabaciones», para el alumno, el maestro y el administrador, también en una clase archivada (solo se lee). Debajo, una `Card` con las grabaciones de la más reciente a la más antigua, con divisores de 1 px en `--border` (§7.25), de 20 en 20 con «Ver más grabaciones» (`outline`, `enEspera={isFetching}`, foco de `useFocoAlCargarMas`). Cada fila lleva el título (`h3`, `--text-body`, 700) y debajo «Grabada el {fecha larga con año}, {hora en 24 h} · {duración}» (`--text-small`, `--muted-foreground`); sin duración conocida, solo la fecha, nunca «0 minutos». A la derecha (debajo, a 360 px), «Ver grabación» (`outline`, `sm`, con el título oculto en su nombre), que abierta dice «Ocultar grabación»: un solo botón que conserva el foco, con `aria-expanded`. Abierta, debajo de la fila va el reproductor a todo el ancho, con `--radius-row` y borde de 1 px en `--border`. Con el reproductor del proveedor, primero «Si el reproductor no carga, ábrelo en otra pestaña.» (`--text-small`, `--muted-foreground`) y, en una línea, el enlace «Abrir en otra pestaña» (tamaño `enlace`, icono `ExternalLink`, en una pestaña nueva) y, solo donde el navegador ofrece la pantalla completa (en computadora, Android y iPad; en iPhone no), «Ver en pantalla completa» (`ghost`, `sm`, icono `Maximize`), que pone el reproductor en la pantalla completa del navegador; se sale con lo del navegador y, si el foco se perdió, vuelve al botón; si el navegador la rechaza, el aviso es «No pudimos mostrar la grabación en pantalla completa. Ábrela en otra pestaña.». Después, el reproductor del proveedor dentro de la página: en 16:9 desde 640 px (el mismo corte de la fila) y, por debajo, de 420 px de alto (`h-105`), sin pasar del alto de la ventana, porque en un ancho angosto el reproductor muestra su sección lateral. Con la copia propia, el reproductor de video del navegador en 16:9, sin el aviso, el enlace ni el botón. Se pueden abrir varias a la vez. Vacío: «Aún no hay grabaciones de esta clase.». Si no se pudieron cargar, el bloque dice «No pudimos cargar las grabaciones. Revisa tu conexión e inténtalo de nuevo.» (nota en línea, sin aviso); si el cursor ya no sirve, «Las grabaciones cambiaron mientras las veías. Vuelve a abrir Recursos para verlas completas.», sin «Ver más». Una recarga fallida con filas a la vista las conserva y avisa con el aviso de Recursos (§7.30). Si la grabación ya no existe al abrirla, el aviso es «Esa grabación ya no existe.» y la fila sale; si el proveedor ya no la tiene, «No pudimos abrir esta grabación: el proveedor ya no la tiene.» y la fila se queda. Si una fila sale con el foco en ella, el foco va al «Ver grabación» de la vecina o, sin vecinas, al `h2`; nunca a `<body>`.

## 8. Densidad por rol

| Rol | Densidad | Superficies | Patrón dominante | Medidas |
|---|---|---|---|---|
| Estudiante | Ligera, mucho aire | Vidrio | Bloque destacado, tarjetas de clase y filas de entrega, orientadas a la siguiente tarea | Texto de 16 px, controles de 44 px, 20 px entre bloques |
| Maestro | Intermedia | Vidrio; el gradebook, opaco | Bloque destacado, listas con estado y tablas moderadas | Filas de 48 px; controles de 44 px en formularios y de 36 px en tablas |
| Administrador | Densa | Opacas, sin vidrio | Tablas con buscador, filtros y selección múltiple (§7.9) | Filas de 40 px, texto de 14 px (16 px en campos de texto), controles de 36 px (44 px por debajo de 768 px), sin bloque destacado |

El texto de los campos de texto va a 16 px (`--text-body`) en los tres roles, también en la densidad del administrador. Por debajo de 16 px, Safari en iOS amplía la página al enfocar un campo, y el usuario tiene que alejarla a mano. El texto de 14 px del administrador aplica a tablas, metadatos y botones, no a lo que se escribe. Decisión del humano (2026-09-27).

**Mecanismo (DESIGN-01a, propuesta aprobada (2026-09-28)):** `ContenedorRol` marca su raíz con `data-densidad="densa"` y `data-material="opaco"` solo cuando el rol es `admin`. El token `--control-height` vale `2.75rem` (44 px) en `:root` y `2.25rem` (36 px) desde 768 px de ancho (`@media (width >= 48rem)`) dentro de `[data-densidad="densa"]`: el mismo corte en que la barra lateral pasa a barra inferior (§7.4), porque por debajo de ese ancho la interfaz es de pantalla táctil. `Button` (tamaños `default` e `icon`) e `Input` leen `--control-height`; el tamaño `sm` del botón es fijo, de 36 px, para acciones en línea en cualquier rol. Las acciones de una fila y de la barra de lote de una tabla densa no usan `sm`: van en el tamaño por omisión, que lee `--control-height` (ADMIN-01g, propuesta aprobada (2026-11-10), §7.3 y §7.9).

**El roster del maestro (CLASES-b, propuesta aprobada (2026-10-02)):** es una tabla opaca (`Table`, §7.9) dentro de un panel de vidrio (`Card`), con filas de 48 px (`h-12` en `TableRow`) y botones de 36 px (`size="sm"`). No marca el contenedor con `data-material="opaco"`: la tabla ya lleva su propio fondo `--surface`, y el resto de la pantalla del maestro sigue con vidrio. Columnas: nombre, correo completo, estado de pago (`EstadoPagoBadge`), acceso (`AccesoRestringidoBadge` o "—"), fecha de ingreso y acciones. Quitar a un alumno pide confirmación en línea en la misma fila (§7.14). **La tabla de entregas de una tarea (propuesta aprobada (2026-10-12), §7.26)** sigue la misma regla: tabla opaca dentro del `Card`, filas de 48 px y "Ver entrega" de 36 px, sin `data-material="opaco"` en el maestro (el administrador ya es opaco por su contenedor).

**El gradebook (CALIFICACIONES-01d, propuesta aprobada (2026-10-26), §7.28):** el del maestro (y el del administrador) marca su raíz con `data-material="opaco"`, sin `data-densidad` (sus controles ya son `sm`, de 36 px, y no tiene campos). Su tabla tiene filas de 48 px y la columna del alumno fija. El marco de la clase (encabezado y secciones) sigue con vidrio.

Los tres roles comparten componentes y tokens. Cambian el espaciado, la composición y el material de las superficies, no la biblioteca. Si otras tablas del maestro (por ejemplo, el roster) van opacas, lo decide su encargo y se anota aquí.

## 9. Tono de los textos

- Español de México, con tuteo y frases concretas: "Entrega tu tarea antes del jueves a las 23:59", no "Gestiona tus entregables".
- El dato va antes que el adjetivo: "Tienes 3 entregas esta semana", "Vence en 2 días", "3 nuevas".
- Horas en formato de 24 h ("23:59"). Las fechas llevan el día de la semana cuando ayuda ("lunes 28").
- Mayúscula solo en la primera palabra: "Próximas entregas", "Ver todas".
- Los botones llevan verbo y objeto: "Entrar a la sala", "Entregar tarea".
- Los errores dicen qué pasó y qué hacer, sin culpar ni usar tecnicismos: "No pudimos subir tu entrega. Inténtalo de nuevo."
- Nombre del producto: "CMEP Campus Digital"; forma corta, "Campus Digital".
- Prohibido: "potencia", "desbloquea", "optimiza", "sin fricciones" y similares. Sin emojis.

## 10. Lo que no se hace

- Modo oscuro.
- Escala de grises neutra, o el aspecto por defecto de shadcn/ui o de la paleta de Tailwind.
- Degradados morado-azul, manchas brillantes decorativas, maquetas de dashboards flotantes como ilustración e ilustraciones genéricas.
- Vidrio fuera de las reglas de legibilidad, movimiento y alcance de este documento (§3, §7.1 y §7.2).
- Texto directamente sobre el fondo con orbes, o vidrio con menos del 60 % de opacidad.
- Texto rojo (`--danger`, `--destructive`) sobre vidrio al 62 %: solo sobre vidrio fuerte, sobre una superficie sólida o con fondo `--danger-soft` (§3).
- Vidrio en pantallas densas (gradebook y administrador).
- Animar los orbes con algo que no sea `transform`, agregar más orbes o capas animadas, o mover el fondo con `prefers-reduced-motion: reduce`.
- Cualquier color, logo, tipografía o iconografía de Google Classroom.
- Sombras fuera de las del vidrio y de las capas flotantes (§5).
- Estado comunicado solo con color, o un punto de color sin número ni texto.
- Colores de clase usados para indicar un estado.
- Más de un bloque destacado o más de una acción principal por vista.
- Un botón de acción principal que no sea azul real con texto blanco.
- Texto de menos de 12 px, o frases enteras en mayúsculas.
- Fuentes o iconos cargados desde CDN de terceros.
- Modales donde basta una interfaz en línea o un popover (excepciones en `CLAUDE.md`, "Lo que no se hace").
- Valores sueltos en un componente: todo va por token.
- Clases de las escalas por defecto de Tailwind (`text-sm`, `font-semibold`, `shadow-md`, `rounded-lg`, `backdrop-blur-*`…): están anuladas en `tokens.css` (DESIGN-01a) y no generan CSS. Usa la escala propia (§3 a §5).

## 11. Cómo se mantiene

- Todo patrón visual nuevo que cree un encargo se documenta aquí en ese mismo encargo. El manager lo verifica en la revisión final.
- Un token nuevo o un valor que cambia se actualiza aquí y en `frontend/src/styles/tokens.css` en el mismo cambio, con su contraste verificado en §3. Sobre vidrio, contra el peor caso y con el método de §3.
- Lo marcado como **propuesta** se confirma o se corrige en el encargo que lo aplique. Al aprobarlo el humano, la marca pasa a "propuesta aprobada (fecha)"; no se borra, para conservar de dónde salió el valor.
- Una pantalla nueva se agrega a la tabla de alcance de §7.1 en su encargo.
