# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repositorio. Es la **fuente única** de reglas de trabajo; `CLAUDE.md` la importa.

## Proyecto
**CMEP Campus Digital.** Plataforma educativa web para una sola institución: clases, tareas con rúbrica, calificaciones, clases en vivo, estado de pago y restricción de acceso. Tres roles: `estudiante`, `maestro`, `admin`. Fase experimental. Monolito modular (Fastify, PostgreSQL, pg-boss) en Docker Compose sobre un Droplet de DigitalOcean; frontend en Cloudflare Pages; archivos en Cloudflare R2 (MinIO en local); clases en vivo con BigBlueButton por su API, con un proveedor alojado; correo con Resend. **Sin AWS.** Interfaz en español (México).

## Qué leer y cuándo
| Documento | Cuándo |
|---|---|
| `docs/ARCHITECTURE-ESSENTIALS.md` | **Siempre, antes de escribir código** |
| `docs/PRD.md` | Al implementar o modificar una funcionalidad o una regla de negocio (busca el `RF-xx` o `RN-xx`) |
| `docs/ARCHITECTURE.md` | Solo si ESSENTIALS no alcanza: flujos, atributos de tablas, justificación de decisiones |
| `docs/DESIGN.md` | **En todo encargo que toque `frontend/`**: sistema visual, tokens con valores, patrones, densidad y tono |

No los cargues todos por defecto. Si encuentras una contradicción entre documentos, detente y avisa.

## Comandos
> Se completan al inicializar el proyecto. Mantener esta sección al día es parte de cualquier cambio que los altere.
> El bloque está marcado como `bash` solo para resaltar la sintaxis: las líneas que copian `.env.example` usan la forma con guarda de Windows PowerShell 5.1, la terminal del proyecto. En Git Bash el equivalente es `cp -n .env.example .env`.

```bash
# Raíz del repositorio (una sola vez tras clonar, y cuando cambie un package.json)
npm install              # instala los tres workspaces: shared, backend, frontend
npm run lint / test / build   # en todos los workspaces

# Frontend (desde /frontend)
if (-not (Test-Path .env)) { Copy-Item .env.example .env }   # opcional: solo VITE_API_URL, vacía por defecto
npm run dev          # SPA en http://127.0.0.1:5173 con proxy de /api hacia la API local (127.0.0.1:3000)
npm run build        # tsc -b + vite build → frontend/dist
npm run lint         # ESLint + Prettier + tsc -b
npm run test         # Vitest con jsdom; no necesita la API ni infra

# Backend (desde /backend)
if (-not (Test-Path .env)) { Copy-Item .env.example .env }   # crea tu configuración local sin sobrescribirla
npm run dev              # API con recarga
npm run dev:worker       # worker de la cola (pg-boss): envía los correos de cuenta; fuera de production los escribe en backend/tmp/correos/ y nunca llama a Resend
npm run build
npm run lint             # ESLint, Prettier y tsc de src/ y de las pruebas (tsconfig.test.json)
npm run test             # Vitest: unitarias e integración contra un PostgreSQL desechable por corrida (Testcontainers; necesita Docker Desktop, no infra)
npx prisma migrate dev   # crea y aplica una migración en local
npx prisma generate
npm run seed:admin       # crea la cuenta única de administrador con ADMIN_EMAIL, ADMIN_PASSWORD (≥ 10) y ADMIN_NOMBRE de backend/.env; falla si ya existe
npm run reset:admin      # cambia la contraseña del administrador a ADMIN_PASSWORD y cierra sus sesiones; no activa el cambio obligatorio; nunca imprime la contraseña
npm run envivo:comprobar -- <version|firma|crear|grabaciones|video|borrar>   # comprobaciones con la cuenta de BigBlueButton (llama al proveedor con BBB_URL y BBB_SECRET de backend/.env; `crear` lo corre solo el humano e imprime un enlace de moderador para su navegador; `borrar <recordID>` borra del proveedor solo una grabación de una sala de prueba y se niega con NODE_ENV=production; nunca corre en las pruebas)

# Servicios locales (desde /infra)
if (-not (Test-Path .env)) { Copy-Item .env.example .env }   # crea tu configuración local sin sobrescribirla
docker compose up -d     # PostgreSQL y MinIO
docker compose down
```

## Estructura
```
frontend/src/{app,features,components,lib,services,styles}
backend/src/{core,adapters,middleware,handlers,workers}
backend/prisma/   schema.prisma y migraciones
shared/        tipos y esquemas zod comunes
infra/         docker-compose, Caddyfile, respaldos
docs/          PRD, arquitectura, diseño (DESIGN.md y design/), operación y trabajo/<RF>/ (planes, reportes, revisiones)
.claude/agents/ arquitecto, programador, tester, manager
```

## Reglas que no se rompen
1. **Capas.** `core/` no importa librerías de infraestructura ni `adapters/`. Solo `adapters/` importa `@prisma/client`, `@prisma/adapter-pg`, `pg`, el cliente generado por Prisma (`adapters/db/generated/`), `pg-boss`, `minio`, `resend`, `argon2`, `jose` o `fast-xml-parser`. Los handlers son delgados.
2. **Autorización.** Todo endpoint pasa por la cadena de middleware en su orden. Ninguna verificación de rol, propiedad o inscripción se escribe a mano dentro de un handler. Nada de seguridad solo en el frontend.
3. **Estado de pago.** Nunca devolver el estado de pago de un alumno a otro estudiante. En respuestas para estudiantes el campo se omite.
4. **Consultas sanas.** Sin N+1 (ninguna consulta dentro de un ciclo), toda consulta filtra por columna indexada, toda lista se pagina, y el SQL crudo va siempre parametrizado. Si una consulta no encaja en un índice existente, detente y propón el índice.
5. **Lo lento va por cola.** Ningún handler crea notificaciones ni hace trabajo pesado dentro de la petición. El evento se encola en la misma transacción que el dato.
6. **Los archivos no pasan por Node ni por el servidor.** Solo URLs prefirmadas del almacén (R2 en `prod`, MinIO en `dev`).
7. **Fechas en UTC ISO 8601** al guardar y transportar.
8. **Trabajos diferidos sincronizados.** Editar o borrar una fecha límite o una clase en vivo cancela y recrea su trabajo, en la misma transacción.
9. **Secretos.** Nunca en el código, en el repositorio ni en variables del frontend.
10. **Infraestructura solo en `infra/` y esquema solo por migraciones de Prisma.** Nada se configura a mano en el servidor sin quedar en el repositorio; nunca se altera la base directamente.
11. **Sin AWS y sin proveedores no aprobados.** Aprobados: DigitalOcean, Cloudflare (DNS, Pages, R2), Resend y, para clases en vivo, un proveedor alojado de BigBlueButton que el humano aprueba por escrito al contratarlo, también para el plan gratuito de desarrollo (D-33). LiveKit Cloud salió de la lista el 2026-11-11. No propongas ni instales nada de AWS, Firebase, Supabase, Vercel u otro servicio externo sin aprobación explícita. Todo proveedor va detrás de un adaptador y se cambia por configuración. La regla aplica a servicios y a librerías que nuestro código importa o ejecuta; las dependencias transitivas de herramientas de desarrollo (por ejemplo, del CLI de Prisma) se reportan, pero no bloquean.
12. **Avisos y correos solo por `notifier`.** Nadie más escribe en `notificaciones` ni llama a Resend. Correo solo por la API de Resend (nada de SMTP ni otras librerías). Los correos de aviso respetan los interruptores de `configuracion`, apagados por defecto. **Fuera de `prod` jamás sale un correo real:** en `dev` y pruebas el canal es `registro`.
13. **Autenticación sin atajos.** Contraseñas solo con argon2id; tokens de refresco, enlaces de recuperación e invitación y contraseñas temporales guardados solo como hash; `/auth/recuperar` no revela si un correo existe; una contraseña temporal se muestra una única vez y obliga a cambiarla; el token de acceso nunca en `localStorage`; nada de esto aparece en logs.

## Pide confirmación antes de
- Desplegar, conectarte por SSH a un servidor, o ejecutar cualquier comando contra una base o un almacén que no sea el local.
- `prisma migrate reset`, `docker compose down -v` o cualquier comando que borre datos o volúmenes.
- Cualquier cosa contra `prod`.
- Agregar una dependencia nueva (justifica por qué no basta con lo que hay).
- Crear una migración: cambiar tablas, columnas, restricciones o índices.
- Modificar `middleware/`, `adapters/auth`, o cualquier archivo de `infra/`.
- Borrar archivos o hacer refactors que toquen más de un dominio.
- Apartarte de una decisión de `ARCHITECTURE-ESSENTIALS.md`. Si crees que una decisión es incorrecta, dilo y argumenta; no la cambies por tu cuenta.

## Forma de trabajar
- Para cambios no triviales, presenta primero un plan breve: archivos a tocar, enfoque y riesgos. Espera el visto bueno.
- Cambios pequeños y enfocados. Una funcionalidad por cambio. No mezcles refactor con funcionalidad.
- No inventes requisitos. Si el PRD no lo cubre, pregunta.
- Si algo no se puede verificar (no hay credenciales, no hay red), dilo; no afirmes que funciona.
- Al terminar, resume qué cambió, cómo lo probaste y qué queda pendiente.

## Equipo de agentes y flujo de trabajo
Cuatro subagentes en `.claude/agents/`. El **orquestador** es la sesión principal: invoca a cada agente, le pasa la ruta de la carpeta de trabajo y transmite al humano las preguntas y los veredictos. Los agentes no comparten memoria: **todo traspaso es un archivo** en `docs/trabajo/<RF-xx-nombre-corto>/`.

| Agente | Hace | No hace | Entrega | Modelo |
|---|---|---|---|---|
| `arquitecto` | Analiza, pregunta y planea | No escribe código | `plan.md` | `opus`, esfuerzo `high` |
| `programador` | Implementa el plan aprobado y corrige hallazgos | No cambia el plan ni las pruebas del Tester | Código + resumen | `opus`, esfuerzo `medium` (desde TAREAS-01d, 2026-10-07) |
| `tester` | Intenta romper la implementación con pruebas adversarias | No corrige ni toca código de producción | `*.ataque.test.ts` + `reporte-tester.md` | `opus`, esfuerzo `high` |
| `manager` | Revisa el plan y el resultado final; arbitra y destaca lo importante | No reescribe nada | `revision.md` | `opus`, esfuerzo `high` |

El modelo y el esfuerzo de cada agente se fijan en su frontmatter (`model` y `effort` en `.claude/agents/*.md`). El del `programador` se revisó al cerrar CLASES-01 (decisión del humano, 2026-10-02): sigue `sonnet` con esfuerzo `medium`, con la medida de los "hermanos" de "Resúmenes verificables del programador". Si un encargo vuelve a tener 2 o más rondas extra del tester por subentrega por no aplicar el remedio de un hallazgo a sus hermanos, el `programador` pasa a `opus` en el carril sensible. **Decisión del humano (2026-10-05, al cerrar CLASES-02c):** el `programador` sigue en `sonnet`; si en CLASES-02d o en TAREAS vuelve a haber 2 o más rondas extra del tester por este patrón (hermanos o estados vecinos del mismo mecanismo), pasa a `opus` en el carril sensible sin consultar al humano: el orquestador cambia el frontmatter y lo registra en `docs/ESTADO.md` y en el `aprobacion.md` del encargo. **Estado vigente (corregido el 2026-11-14, al cerrar FORO-01a):** el frontmatter del `programador` dice `opus` con esfuerzo `medium` desde TAREAS-01d (2026-10-07, commit `1118c1a`); lo que este párrafo dice de `sonnet` es el historial de esa decisión.

### Flujo
1. El humano pide una funcionalidad citando su `RF-xx`.
2. `arquitecto` → `plan.md`. Si el estado es `BLOQUEADO`, el orquestador hace las preguntas al humano y vuelve a invocar al arquitecto con las respuestas.
3. `manager` (modo plan) → `revision.md`. Si pide cambios, regresa al paso 2.
4. **El humano aprueba el plan.** Sin aprobación no se programa.
5. `programador` implementa.
6. `tester` ataca. Si el veredicto es `ROTO`, vuelve al paso 5 con el reporte. **Máximo 3 rondas**; a la tercera se escala.
7. `manager` (modo final) → veredicto.
8. **El humano decide** commit y despliegue. Ningún agente hace commit, push ni deploy.

### Carriles (los asigna el arquitecto, los confirma el manager)
| Carril | Cuándo | Recorrido |
|---|---|---|
| **trivial** | Texto, estilo o corrección sin cambio de comportamiento ni de datos | `programador` con pruebas → resumen al humano |
| **normal** | Cualquier funcionalidad | Flujo completo |
| **sensible** | `middleware/`, `adapters/auth`, sesiones y contraseñas, migraciones, `infra/`, estado de pago, restricción de acceso | Flujo completo + aprobación **explícita y por escrito** del plan. La revisión humana del diff es opcional (ver "Commits y cierre de subentregas") |

### Reglas del equipo
- Los hallazgos se identifican (`T-01`, `M-01`) y se responden uno por uno.
- El Programador nunca modifica, desactiva ni borra pruebas `*.ataque.test.ts`. Si considera incorrecta una, argumenta y decide el Manager.
- Ningún agente declara verde algo que no ejecutó.
- Un desacuerdo con `ARCHITECTURE-ESSENTIALS.md` se escala; no se resuelve entre agentes.
- La carpeta `docs/trabajo/` se versiona: es el historial de decisiones de cada funcionalidad.
- Los formateadores y cualquier comando con `--write`, `--fix` o `-i` se ejecutan solo acotados al paquete del encargo (`shared/`, `backend/` o `frontend/`), nunca desde la raíz sobre todo el repositorio.
- Un agente no termina procesos que no arrancó; si el puerto está ocupado por un proceso ajeno o el remedio del plan no aplica, se detiene y pregunta.
- En Windows, un proceso de larga vida (API, Vite, worker) se arranca redirigiendo su salida a un archivo y guardando su PID (por ejemplo, `Start-Process` con `-RedirectStandardOutput` y `-PassThru`); nunca combinado con una tubería, porque el hijo hereda la tubería y el comando no termina.
- Cuando el plan dice detenerse ante una condición, te detienes aunque la alternativa parezca obvia o inofensiva. Resolverlo por tu cuenta es una desviación, aunque salga bien.
- Al inicio de cada sesión el orquestador lee docs/ESTADO.md. Al cerrar cada encargo, o antes de limpiar o compactar la sesión, lo actualiza.
- Antes de instruir a un agente sobre qué archivo modificar, el orquestador comprueba que no esté en la lista 'No se toca' del plan; si lo está, pide autorización al humano.
- Ningún agente abre navegadores (con o sin interfaz) ni otras aplicaciones gráficas salvo que el plan lo autorice de forma expresa, y nunca con el perfil ni la sesión del humano. Si una comprobación exige un navegador, se reporta como no verificada y la decide el humano.
- Todo patrón visual nuevo que cree un encargo se documenta en `docs/DESIGN.md` en ese mismo encargo, y el manager lo verifica en la revisión final.
- **Tamaño de subentregas** (decisión del humano, 2026-11-04): una subentrega se parte solo si pasa de unos 30 archivos tocados, no por tema. En el plan, el arquitecto justifica cada corte con el conteo estimado de archivos de cada parte.
- **Los ids de las pruebas requeridas del plan llevan el prefijo del encargo** (por ejemplo, `ENT-1D07`, no `PR-1D07`): en ENTREGAS-01 los `PR-1D` chocaron con los de TAREAS-01d en `npx vitest list` y en los títulos de los casos. Decisión del humano (2026-10-12, al cerrar ENTREGAS-01).
- **La lista cerrada de pruebas normales que el programador puede cambiar sale de un grep hecho por el arquitecto en el plan, por subentrega** (llamadas directas a cada función cuya firma cambia, dobles de cada tipo que gana o pierde campos y aserciones sobre cada texto que cambia), no de una descripción general. En ENTREGAS-01, las dos PARADAS del programador (Enmiendas 4 y 5) vinieron de pruebas normales que el plan no había inventariado. Decisión del humano (2026-10-12).
- **Todo plan con un formulario nuevo inventaría los `VALIDACION` fuera de contrato como casos requeridos:** por cada formulario o panel que envía datos, el arquitecto escribe en "Pruebas requeridas" qué hace la interfaz cuando el servidor responde un `400 VALIDACION` que el cliente no esperaba: un campo que el formulario no pinta, un mensaje vacío o de solo espacios, y un prefijo con ruta (`campo.<i>.subcampo:`). En los tres casos la persona recibe un mensaje legible (un solo aviso o un `ErrorDeCampo` con texto, nunca ambos ni ninguno), lo escrito se conserva y el botón sale de la espera. Desde CHORE-03, la función de traducción del módulo es un envoltorio de `lib/errores-de-api.ts` y sus pruebas recorren además `ENTRADAS_FUERA_DE_CONTRATO` de `lib/errores-de-api-fuera-de-contrato.ts`. Esa lista incluye también un campo que el formulario pinta solo en otro modo (crear o editar, un tipo u otro), que en este modo cuenta como no pintado, y la secuencia de un rechazo del servidor seguido de un envío que la validación local rechaza: en los dos, la persona lee un solo mensaje, el del envío que acaba de hacer. Motivo: en CALIFICACIONES-01c, las tres rondas del tester (T-02, T-04 y T-05) fueron vecinos de esa misma clase, que el plan no había inventariado. Decisión del humano (2026-10-13).
- **Toda frase de recuperación de la interfaz lleva en el plan los casos que prueban que la acción prometida funciona por cada camino con que la persona puede hacerla.** Una frase de recuperación es un texto que pide a la persona una acción para salir de un error ("Vuelve a abrir Calificaciones…", "Inténtalo de nuevo", "Recarga la lista"). Por cada una, el arquitecto escribe en "Pruebas requeridas" un caso por camino, con el router real (`rutas` de `app/router`) y la configuración de TanStack Query de `app/providers.tsx`: como mínimo, pulsar el enlace o la sección que el texto nombra estando ya en ella (misma ruta, otra `location.key`), ir a otra sección y regresar antes de que venza el `staleTime`, y repetir el control que falló; en una sección montada con `key={claseId}`, también saltar a la misma sección de otra clase y volver; además, cada camino que la interfaz permita (atrás y adelante del historial, otro filtro, otra ventana). En cada caso la acción vuelve a pedir lo que el texto promete, sin servir de la caché lo que ya se sabe viejo, y el texto desaparece. Si un camino no puede cumplir la promesa, el plan cambia el texto o el remedio; no lo deja como observación. Motivo: en CALIFICACIONES-01d, las tres rondas del tester (T-06, T-07 y T-08) fueron caminos de "Vuelve a abrir Calificaciones" que el plan no había inventariado. Decisión del humano (2026-10-26).
- **Inventarios del plan, por subentrega (lecciones de FORO-01; decisión del humano, 2026-11-17).** Además de las listas cerradas por grep, el arquitecto inventaría: (1) las pruebas que leen el código, empezando por las pruebas (cada lista cerrada, cuenta o línea de las que leen `import.meta.glob`, `readFileSync` o `?raw`, y las consultas de `alert` sobre todo el documento), contra los archivos nuevos y cambiados; (2) las pruebas que fijan una conducta con la vista desmontada, sin observador o por conteo de peticiones; (3) las mutaciones, también de otros módulos, que cambian lo que muestra una vista nueva, con la clave que invalidan y su alcance; (4) las claves de caché nuevas: que ningún id ocupe la posición de un segmento fijo y que se armen con el id canónico; (5) en toda lista paginada que escribe la respuesta de una mutación, el caso con páginas pendientes y su regla de unión; (6) en todo bloque nuevo, a dónde va el foco cuando un control desaparece por una recarga, un `409`, un `404` o la clase en solo lectura, y qué ve la persona en lugar de cada aviso excluido; (7) las pruebas que fijan el conjunto exacto de claves, códigos, textos, campos o exportaciones de un mapa o un archivo que el encargo cambia (`Object.keys(…)`/`Object.entries(…)` con `toEqual`, listas de códigos con `toHaveLength(n)`, `textosPorCampo` exactos), buscadas por grep sobre los nombres de los mapas que cambian (decisión del humano, 2026-11-30); desde ENVIVO-01ja (decisión del humano, 2026-12-07), el inventario (7) busca también los conjuntos exactos que una prueba deriva del código con una expresión regular sobre todo `src/` (los modelos que se borran, quién importa una constante, quién usa `_blank`), con `rg -n "matchAll\(/|\.filter\(\(\[, (texto|codigo)\]\) =>|rutasCon\(" --glob '*.test.*'`, cotejando cada expresión con lo que el encargo agrega; y suma a la selección las pruebas que leen sin `import.meta.glob("/src/**`: las de `?raw` de un solo archivo o de `docs/` (como `tokens-r1.ataque`, que lee `DESIGN.md`), los globs de varias líneas y las del frontend que leen `shared/src` o `backend/src` (como `errores-ch3-r2.ataque`); y, al revés, las del backend que leen `frontend/src` (hoy `envivo-sin-livekit`, `muro-c-r1.ataque` y `muro-c-r2.ataque`, buscadas con `rg -ln "frontend/src" backend/test`), que corren aunque la subentrega solo cambie el frontend (desde ENVIVO-01jb, N-59; decisión del humano, 2026-12-07); las consultas al catálogo de la base (`pg_indexes`, `pg_constraint`, `information_schema`) se revisan por si arman la lista entera de una tabla que el encargo cambia; (8) en toda vista donde la respuesta de un envío y una recarga que cambia esa vista pueden llegar en cualquier orden, la matriz trae los tres órdenes (la respuesta antes, la recarga antes y las dos en el mismo render), cada uno con el arnés que lo produce, comprobado con una traza real y no trasladado de otra petición; cada invariante del plan del tipo «X nunca pasa porque…» se coteja, fila por fila, con la tabla de destinos; y cada línea que el remedio cambia lleva al menos un caso determinista que cae al mutarla (un caso que acepta dos ramas no cuenta como vigilancia) (decisión del humano, 2026-12-07, al cerrar ENVIVO-01jb). En una vista que recarga dos lecturas a la vez, la matriz trae las cuatro combinaciones de fallo; y un caso de "sin ciclo" afirma también que la acción ocurrió. Motivo: las PARADAS y las rondas de FORO-01c2, 01d y 01e; y, para el punto (7), la PARADA del programador de ENVIVO-01g2 (CH3-B01), que vino de una prueba de esa clase que ningún inventario buscaba, y la de ENVIVO-01ja (PARADA-3: O-4 de `lecturas-fx-r2.ataque`, que deriva del código la lista de modelos que se borran; C-58), la segunda de esa clase; y, para el punto (8), T-58, PARADA-4 y T-59 de ENVIVO-01jb, dos rondas extra seguidas sobre el mismo mecanismo.
- **Transcripción con cotejo (regla de respaldo).** Cuando un agente no puede escribir su entregable (por ejemplo, un plan demasiado grande para reescribirlo entero, o una herramienta que rechaza el archivo), lo entrega como texto o como ediciones con ancla literal y el orquestador lo aplica tal cual, sin cambiar contenido, con una nota de transcripción al inicio, un cotejo mecánico (`git diff -U0` contra el commit base, con cada hunk mapeado a su encabezado) y el SHA-256 resultante en `aprobacion.md`; el manager verifica el diff. Los agentes escriben sus archivos grandes por partes (`Edit` o `cat >>`), nunca reescribiéndolos completos. Decisión del humano (2026-10-02). **Antes de cada enmienda del plan, el orquestador guarda una copia de `plan.md` (en el scratchpad de la sesión, con el SHA-256 en `aprobacion.md`) para que el manager verifique la enmienda con un `git diff --no-index` completo contra esa copia** (O-3 del manager en ENTREGAS-01; decisión del humano, 2026-10-12).

### Commits y cierre de subentregas
Decisión del humano (2026-09-28). Aplica a todos los encargos, de cualquier carril.
- **Sin commit de aprobación del plan.** La aprobación es por escrito y el orquestador la registra en `aprobacion.md`.
- **Base de la verificación de "No se toca":**
  - Fuera de los paquetes, es el commit con que arrancó la rama del encargo.
  - Dentro de los paquetes, es ese mismo commit para la primera subentrega y el commit de la subentrega anterior para las siguientes.
  - Los cambios en `docs/trabajo/<encargo>/` y en `docs/ESTADO.md` quedan fuera de esa verificación.
  - Si el orquestador cambia con autorización del humano un archivo de la lista (por ejemplo, `AGENTS.md`), anota en `aprobacion.md` el SHA-256 del archivo resultante, y ese archivo se verifica contra el hash en lugar del commit.
- **Un commit por subentrega** (uno por encargo si no se divide), nada intermedio: ni en el plan, ni en la ronda 0, ni en las correcciones.
  - Al cerrar cada subentrega, el orquestador le da al humano el bloque de comandos listo para copiar: `git status`, `git add` con las rutas y `git commit` con el mensaje.
  - La subentrega siguiente arranca después de ese commit.
- **El orquestador nunca le pide un hash al humano:** después del commit, lo lee con `git log` y lo anota en `aprobacion.md`.
- **La revisión humana del diff no es obligatoria**, tampoco en el carril sensible: basta el APROBADO del manager y las rondas del tester. Al cerrar cada subentrega, el orquestador le entrega al humano un resumen de máximo 15 líneas.
- **Con el plan aprobado, el orquestador avanza sin esperar indicaciones.** Solo se detiene a preguntar si algo queda BLOQUEADO o surge una decisión que el plan no cubre.

### Resúmenes verificables del programador
Decisión del humano (2026-09-28). Aplica a todos los encargos y a toda entrega del programador: implementación y cada corrección.
- **Pruebas requeridas:** el resumen indica, junto a cada viñeta de "Pruebas requeridas" del plan, el archivo y el título exacto del caso que la cubre.
- **Conteos:** toda cifra de archivos, pruebas o casos sale de `npx vitest list` o de la corrida, con el comando incluido.
- **lint, test y build:** el resumen trae el comando exacto y la última línea de salida de cada uno, no un "pasaron".
- **Verificación del manager:** antes de aceptar el resumen, y antes de que el tester ataque, el manager corre `lint`, la suite de los módulos tocados y `build` (la suite completa, solo al cerrar la subentrega: "Pruebas", "Suites por ronda") y contrasta cada cifra del resumen con su propia corrida. Una cifra que no coincide devuelve el resumen al programador; no se corrige a mano. El detalle está en `.claude/agents/manager.md`, "Verificación del resumen del programador", y en `.claude/agents/programador.md`, "Resumen verificable".
- **Hermanos de un hallazgo** (decisión del humano, 2026-10-02, al cerrar CLASES-01): al corregir un hallazgo, el resumen lista los controles, rutas, campos o unidades hermanos (los que comparten el mismo patrón que el hallazgo) y dice, uno por uno, si el remedio también les aplica y si se aplicó. **Desde el 2026-10-05 (decisión del humano al cerrar CLASES-02c), los hermanos cubren también los estados vecinos del mismo mecanismo:** al corregir un remedio, el programador lista todos los estados o caminos por los que pasa ese mecanismo (por ejemplo, para un gancho de foco: primera carga, recarga, error en caché, cambio de clave, fallos seguidos) y dice si el remedio les aplica. El manager lo contrasta con el código. Motivo: en CLASES, la mayoría de las rondas extra del tester vinieron de remedios que no se extendieron por analogía (T-30/T-31 en c; T-38/T-39 y T-43/T-44 en d); en CLASES-02c, T-04, T-05 y T-06 fueron tres rondas seguidas sobre el mismo mecanismo (el foco tras una recarga fallida), que el humano contó como una sola ronda extra por hermanos.
- **Matriz de avisos y recargas** (decisión del humano, 2026-10-12, al cerrar ENTREGAS-01): en toda subentrega con interfaz, el primer resumen del programador (no solo las correcciones) trae la matriz de cada vista nueva: por cada disparador (cada mutación y cada consulta, incluidos "Ver más" y las descargas) y cada clase de error (reemplaza la vista, redirige, `409`, `5xx` o red), qué se renueva, qué se anuncia (un solo aviso) y a dónde va el foco, en los estados "en vuelo a la vez" y "con la vista desmontada". El manager la contrasta con el código antes de que el tester ataque. Motivo: en ENTREGAS-01d, las rondas 1 y 2 fueron por avisos y recargas tras errores del servidor; en 01e, con la matriz desde el primer resumen, no hubo rondas extra por vecinos.

### Trabajo visual
Decisión del humano (2026-09-27). Aplica a los encargos de diseño y de interfaz. La base de "No se toca" y los commits siguen "Commits y cierre de subentregas".
- **Ajustes visuales que pide el humano después de ver la pantalla:** van por el carril trivial. El `programador` los aplica y las pruebas quedan en verde, sin plan ni ronda 0. Salvo que toquen pruebas `*.ataque` o lógica: entonces siguen el carril que corresponda.
- **Validaciones sobre datos que solo escribe el humano en un archivo de configuración** (por ejemplo, los enlaces del pie): no justifican más de una ronda del tester por casos extremos. Lo que quede se anota como observación o como pendiente con destino.
- **La comprobación humana en navegador es de máximo 10 minutos y máximo 7 puntos: solo lo que las pruebas automáticas no pueden ver. Nada de mediciones manuales de contraste.** El contraste lo verifican las pruebas de tokens. Lo demás se registra como "no verificada por decisión del humano, cubierta por pruebas automáticas". Decisión del humano (2026-09-28).

### Trabajo en paralelo
Decisión del humano (2026-11-04). Puede haber dos copias de trabajo (git worktree) activas en la misma máquina, cada una en su rama.
- Cada copia tiene su propia base de desarrollo: `DATABASE_URL` distinta en su `backend/.env`. Las pruebas del backend ya están aisladas por Testcontainers.
- "Nunca dos suites a la vez" vale entre las dos copias: antes de correr una suite, el agente pregunta al humano si la otra copia está corriendo una. Un subagente no habla con el humano: el orquestador pregunta antes de invocarlo y le pasa la respuesta; si no la trae, el subagente se detiene y la pide.
- Solo una copia levanta servidores de desarrollo a la vez (API, worker, Vite), porque comparten puertos. Los servicios de `infra/` son los mismos para las dos: ninguna los baja sin preguntar.
- `docs/ESTADO.md` se concilia al fusionar: cada copia registra su encargo y la segunda en fusionar conserva las entradas de las dos.

## Estilo de código, módulos y sistema de diseño
La guía de código está en `CLAUDE.md`: estructura de módulos de `features/`, reglas técnicas de tokens y componentes, retornos tempranos, manejo de errores en frontend y backend, y la lista de lo que no se hace. El sistema visual (tokens con valores, tipografía, patrones, densidad por rol y tono) está en `docs/DESIGN.md`. Ambos aplican a cualquier agente, no solo a Claude.

## Pruebas
- Toda función de `core/` lleva pruebas unitarias. El cálculo de calificaciones cubre: categorías sin tareas calificadas, pesos redistribuidos, tareas sin calificar, rúbrica parcial, entregas tardías.
- Todo endpoint nuevo lleva pruebas de autorización: rol incorrecto, clase ajena, alumno restringido y, si aplica, que no se filtre el estado de pago.
- Las pruebas unitarias de `core/` usan dobles en memoria. Las de integración (handlers y repositorios) corren con Vitest contra un PostgreSQL desechable que Testcontainers levanta en cada corrida (`backend/test/global-setup.ts`): la misma imagen que `infra/`, las migraciones aplicadas con `prisma migrate deploy` y un único administrador creado con `seed:admin`. Ninguna prueba se conecta a `campus_dev`, a una base compartida ni a `prod`: una guarda en `backend/test/setup.ts` detiene la suite si la base no es la desechable. Toda corrida del backend necesita Docker Desktop encendido.
- **Riesgo residual de Testcontainers:** durante cada corrida del backend, Ryuk (el contenedor que limpia los de la corrida) publica su puerto en todas las interfaces, tiene acceso a Docker y no pide autenticación; Testcontainers 12.1 no permite ligarlo a `127.0.0.1`. El PostgreSQL de pruebas sí se liga a `127.0.0.1`. **No corras la suite del backend en una red pública o no confiable sin la mitigación aplicada en el equipo:** una regla del firewall de Windows que bloquee la entrada a `com.docker.backend.exe` en el perfil de esa red (Docker Desktop 4.48 ignora la opción `"ip"` del motor). La regla solo cubre el perfil en que se crea: una red no confiable clasificada como Privada no queda cubierta. Pasos y verificación en `docs/trabajo/CHORE-01-testcontainers/mitigacion-ryuk.md`. En el equipo de Carlos está aplicado el bloqueo del firewall en el perfil Público; la opción de Docker Engine no aplica en Docker Desktop 4.48.
- Avisos y correos se prueban a través de `notifier` con un doble en memoria que registra lo que se habría enviado. Ninguna prueba llama a Resend.
- No marques nada como terminado con pruebas en rojo ni las desactives para que pase.
- Toda prueba debe ejecutar al menos una aserción. Nunca termines una prueba con un return temprano cuando falte una condición previa: si falta, la prueba falla con un mensaje que lo explique.
- Una prueba que dice vigilar una guarda se comprueba quitando la guarda (mutación real, restaurada); si pasa sin ella, no la vigila: se reescribe o se declara la redundancia con su mecanismo (decisión del humano, 2026-11-11, CHORE-04).
- **Mutaciones en archivos de "No se toca"** (decisión del humano, 2026-11-14, al cerrar FORO-01a). Un archivo de "Se toca" se puede mutar sin preguntar: copia previa, un solo cambio en un ancla que aparece una sola vez, restauración desde la copia y comparación byte a byte. Antes de mutar un archivo de "No se toca", el agente pregunta a través del orquestador, con el archivo, el ancla exacta y el caso que quiere comprobar, y el orquestador pide la autorización al humano (como manda "Reglas del equipo" para la lista "No se toca"); con su permiso, la mutación es temporal y se restaura igual, y el reporte trae la comprobación de que el archivo quedó idéntico (`git diff --quiet <base> -- <archivo>`). Nunca se mutan, ni con permiso: las migraciones, `schema.prisma`, el cliente generado de Prisma, `infra/`, los `.env*`, `.claude/` ni las `*.ataque` de otros encargos. Motivo: en CHORE-06 (K14) y en FORO-01a (M14 y M15) se mutó sin preguntar un archivo de "No se toca"; quedó idéntico las dos veces, pero el plan pedía detenerse.
- **Bloqueos en las pruebas (CHORE-02).** Ninguna prueba pide un bloqueo de tabla (`LOCK TABLE`) que pueda esperar: solo con `NOWAIT` y un reintento acotado, para no formar una cola delante de las demás pruebas (lo comprueba `higiene-de-pruebas.integracion.test.ts`). Una retención deliberada de una fila da por formada una operación solo cuando un proceso espera **esa fila** (`wait_event` `transactionid` o `tuple`), nunca por cualquier proceso bloqueado detrás (`formadasDetrasDe` de `backend/test/ayudas-concurrencia.ts`). Toda transacción de una prueba que retiene filas o bloqueos pasa un `timeout` explícito mayor que su espera más larga.
- **Nunca se corren dos suites a la vez** (backend y frontend, o dos corridas del backend): la carga deja la corrida sin verificar (antes de CHORE-02, además tumbaba el backend por la espera en cadena de `LOCK TABLE usuarios`). Se corre una, se espera a que termine y se corre la otra. Decisión del humano (2026-10-02).
- **Suites por ronda** (decisión del humano, 2026-11-04). En las rondas del programador y del tester (implementación, correcciones y ataques) se corre solo la suite del módulo tocado (por ejemplo, `npx vitest run src/features/admin` en el frontend o `npx vitest run test/admin` en el backend, más las pruebas que el plan nombre), más `lint`. La suite completa de cada paquete se corre una sola vez por subentrega, en la verificación del manager al cerrarla. **Desde ENVIVO-01g2 (decisión del humano, 2026-12-01):** en toda subentrega que agrega o cambia archivos de producción del frontend, la selección de cada ronda suma las pruebas que leen todo `src/` (las que usan `import.meta.glob("/src/**…`; hoy son 36, buscadas por grep), además de la suite del módulo tocado. Motivo: en ENVIVO-01g2, la suite completa del cierre fue el primer lugar donde se vio un comentario que una prueba estática de otro encargo prohíbe (V-17), y la revisión final se devolvió una vez. **Desde ENVIVO-01e (decisión del humano, 2026-12-01; DH-41):** lo mismo vale para el backend: en toda subentrega que agrega o cambia archivos de producción del backend, la selección de cada ronda suma las pruebas que leen el código (las que usan `readFileSync`, `readdirSync`, `readdir(`, `readFile(`, `import.meta.glob` o `printRoutes` sobre `src/` o `test/`; hoy son 48), buscadas por grep en cada corrida, con la cifra en el resumen; si la lista sale vacía, el agente se detiene. **Desde ENVIVO-01e2 (decisión del humano, 2026-12-01):** cuando una subentrega cambia el camino de una ruta o de una función de producción (otra consulta, otro bloqueo, otra transacción, otro callback), la selección de cada ronda suma, por grep en cada corrida, toda prueba que ejercita esa ruta (por su URL) o llama a esa función (por su nombre), además de la suite del módulo y de las pruebas que leen el código. El plan escribe el patrón literal, con la guarda de lista no vacía; el resumen trae la cifra y, si cambia, por qué. Una selección por prefijo de archivo o por módulo no basta. Vale en los dos paquetes: en el frontend, «la ruta» es la URL de la API o la de la pantalla, y «la función», el gancho o el componente. Si el grep reúne casi toda la suite (por ejemplo, porque cambia `enTransaccion` o `apiClient`), la ronda corre la suite completa del paquete. Motivo: M-01 de la revisión final de ENVIVO-01g2, M-02 de la enmienda de ENVIVO-01e y M-01 de la enmienda de ENVIVO-01e2.
- **Si un encargo toca `shared/`, se verifican el backend y el frontend**, una suite después de otra (además del `build` de `shared/`): en las rondas, `lint`, `build` y la suite de los módulos tocados de cada paquete; en la verificación del manager al cerrar, las dos suites completas. Vale en cada subentrega que cambie `shared/`, aunque el plan solo nombre un paquete. Los archivos de `npx vitest list` se cuentan con `grep -a`. Motivo: en CLASES-03a, una prueba del frontend que lee los mensajes de `shared/src` estuvo en rojo desde el primer paso sin que nadie la viera, porque el plan solo pedía verificar el backend. Decisión del humano (2026-10-29).

## Git
- Ramas: `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- Commits convencionales en español: `feat(tareas): permite enlaces en la entrega`.
- No hagas commit ni push sin que se te pida. Nunca `push --force` a `main`.
- No subas `.env`, respaldos, volcados de base ni `node_modules`.

## Definición de terminado
- [ ] Cumple el `RF-xx` / `RN-xx` correspondiente
- [ ] Respeta las capas y pasa por el middleware
- [ ] `lint`, `build` y `test` en verde
- [ ] Pruebas de autorización incluidas si hay endpoint nuevo
- [ ] Migración de Prisma incluida y compatible hacia atrás si cambió el esquema
- [ ] `infra/` y `.env.example` actualizados si cambió la infraestructura o la configuración
- [ ] Documentos actualizados si cambió una decisión, una tabla o un comando
