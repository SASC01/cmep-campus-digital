# ARCHITECTURE — CMEP Campus Digital

> Tecnología, stack, flujos y modelo de datos. El **qué** y el **para quién** están en `PRD.md`.
> Versión resumida para agentes: `ARCHITECTURE-ESSENTIALS.md`.
>
> **Versión 3 — fase experimental.** Sin AWS. Un servidor pequeño rentado, servicios de pago por uso para archivos y un plan mensual de video que se ajusta entre periodos, y todo reemplazable por configuración el día que el colegio tenga servidor propio. **Correo con Resend:** activo para cuentas (recuperar contraseña, alta de maestros); los avisos por correo están construidos pero apagados por defecto.

## 1. Principios

1. **Sin AWS y sin ataduras.** Ningún servicio de AWS. Todo proveedor externo debe poder sustituirse cambiando configuración, no código. Proveedores aprobados: **DigitalOcean** (servidor), **Cloudflare** (DNS, frontend y archivos), **Resend** (correo) y, para clases en vivo, **un proveedor alojado de BigBlueButton** que el humano aprueba por escrito al contratarlo (D-33). Cualquier otro requiere aprobación explícita.
2. **El núcleo es portátil.** API, worker y base de datos corren en Docker Compose: lo mismo en el Droplet y, mañana, en un servidor del colegio. En `dev` la API y el worker corren en el anfitrión con `npm run dev` / `npm run dev:worker`, y solo PostgreSQL y MinIO se usan en Compose.
3. **Piso fijo pequeño, pago por uso en lo que varía.** Un servidor mínimo de costo fijo; archivos y frontend solo cuestan si se usan; el video, un plan mensual por capacidad que se sube o se baja entre periodos sin cambiar código.
4. **Monolito modular.** Una sola API con módulos por dominio.
5. **Autorización en el backend, en un solo lugar.**
6. **Lo lento va por cola.**
7. **Consultas con índice y paginadas.** Sin recorridos completos ni consultas dentro de ciclos.
8. **Portabilidad por adaptadores.** Ningún código de negocio importa una librería de infraestructura.
9. **Operar es parte del producto.** Respaldos, actualizaciones y monitoreo son obligatorios.
10. **Diseñado para 2,000 usuarios simultáneos, desplegado para uso experimental.** La arquitectura soporta el peor caso; el tamaño del servidor se ajusta al uso real.

## 2. Stack

| Capa | Tecnología | Dónde corre |
|---|---|---|
| Frontend | React + Vite + TypeScript (SPA) · Tailwind con tokens propios · shadcn/ui reestilizado · lucide-react · sonner · React Router · TanStack Query · FullCalendar | **Cloudflare Pages** |
| DNS y protección | Cloudflare (proxy, DDoS, TLS en el borde) | Cloudflare |
| Proxy inverso y TLS de origen | Caddy | Droplet |
| API | Node.js LTS + Fastify + TypeScript · zod | Droplet |
| Worker | Misma imagen que la API, otro arranque | Droplet |
| Base de datos | PostgreSQL 17 con `pg_trgm` y `unaccent` · Prisma | Droplet |
| Cola y trabajos diferidos | pg-boss (sobre PostgreSQL) | Droplet |
| Autenticación | Propia: argon2id + JWT (`jose`) + token de refresco rotativo | Droplet |
| Archivos | Almacén compatible con S3, cliente `minio`: **Cloudflare R2** en producción, **MinIO** en desarrollo | Cloudflare / local |
| Clases en vivo | **BigBlueButton** por su API, con un proveedor alojado (D-33); en desarrollo, el plan gratuito del proveedor | Proveedor alojado |
| Notificaciones | Dentro de la plataforma (canal principal) | Droplet |
| Correo | **Resend**, por API HTTPS, paquete `resend`. En desarrollo: canal `registro` (no envía nada) | Resend / local |
| Logs | pino (JSON) + rotación de Docker | Droplet |
| Monitoreo | Monitoreo y verificación de disponibilidad de DigitalOcean | DigitalOcean |
| Respaldos | `pg_dump` diario cifrado hacia un bucket de R2 + respaldos del Droplet | Cloudflare / DigitalOcean |
| Empaquetado | Docker + Docker Compose | — |
| Integración continua | GitHub Actions: lint, test, build y publicación de imágenes | GitHub |
| Pruebas | Vitest. Backend: unitarias e integración contra un PostgreSQL desechable por corrida con Testcontainers (misma imagen que `infra/`, migraciones con `prisma migrate deploy`; nunca `campus_dev`, una base compartida ni `prod`). Frontend: jsdom + Testing Library · Playwright (hito 3) | — |

No se usa ninguna librería de AWS: el cliente de archivos es el paquete `minio`, que habla el protocolo S3 con cualquier almacén compatible.

## 3. Vista general

```mermaid
flowchart TD
  B[Navegador]
  subgraph CF[Cloudflare]
    PG_[Pages<br/>frontend estático]
    DNS[DNS + proxy]
    R2[(R2<br/>archivos y grabaciones)]
  end
  subgraph DO[Droplet DigitalOcean - Docker Compose]
    C[Caddy]
    API[API Fastify]
    W[Worker pg-boss]
    DB[(PostgreSQL<br/>datos + cola)]
  end
  BBB[Proveedor alojado<br/>de BigBlueButton]

  B -- campus.dominio --> PG_
  B -- api.dominio --> DNS --> C --> API
  B -- subida y descarga prefirmada --> R2
  B -- abre el aula --> BBB
  API --> DB
  API -- firma URLs --> R2
  API -- encola en la misma transacción --> DB
  DB --> W --> DB
  W -- API HTTPS --> RS[Resend<br/>correo]
  API -- crea salas y firma entradas --> BBB
  BBB -. aviso de grabación lista desde DEPLOY .-> API
  W -. sondeo de grabaciones previsto en ENVIVO .-> BBB
  DB -. pg_dump cifrado .-> R2
```

## 4. Infraestructura

### Qué corre dónde
| Pieza | Proveedor | Modelo de costo |
|---|---|---|
| API, worker, PostgreSQL, Caddy | Droplet de DigitalOcean | Fijo y pequeño |
| Frontend | Cloudflare Pages | Gratuito |
| DNS, proxy y protección | Cloudflare | Gratuito |
| Archivos, grabaciones y respaldos | Cloudflare R2 | Por GB almacenado, sin costo de descarga |
| Video | Proveedor alojado de BigBlueButton (por contratar) | Plan mensual por capacidad simultánea (personas y salas a la vez); plan gratuito para desarrollo |
| Correo | Resend | Plan gratuito (3,000 al mes); de pago si se encienden los avisos masivos |

### Tamaño del Droplet
| Fase | Tamaño | Nota |
|---|---|---|
| Experimental | 2 vCPU · 2–4 GB RAM · Ubuntu LTS | Suficiente para uso esporádico |
| Uso institucional | 4 vCPU · 8 GB RAM | Se redimensiona con un reinicio; la arquitectura no cambia |

- Con poca memoria **no se compilan imágenes en el servidor**: GitHub Actions las construye y publica, y el Droplet solo las descarga.
- Un Droplet apagado se sigue cobrando. Para pausar el proyecto: instantánea → destruir → recrear después.

### Dominio (requisito a cargo del colegio)
Un dominio a nombre del colegio, con el DNS administrado en Cloudflare:
- `campus.<dominio>` → Cloudflare Pages (frontend)
- `api.<dominio>` → Droplet, a través del proxy de Cloudflare
- `archivos.<dominio>` → bucket público de R2 (imágenes del login)
- Registros **SPF, DKIM y DMARC** que indica Resend, para enviar como `notificaciones@<dominio>`. No hace falta que el colegio tenga buzones institucionales
- Opcional y gratuito: reenvío de correo de Cloudflare para que `contacto@<dominio>` llegue al Gmail del colegio, y sirva de dirección de respuesta

Frontend y API comparten dominio registrable, condición para que la cookie de sesión `SameSite=Strict` funcione.

### Contenedores
Producción (`infra/docker-compose.prod.yml`, pendiente de escribir): `caddy` · `api` · `worker` · `postgres`.
Desarrollo (`infra/docker-compose.yml`, proyecto `campus-dev`): `postgres` · `minio` · `minio-init` (efímero: crea los buckets y termina). La API y el worker no van en contenedor en `dev`: corren en el anfitrión con `npm run dev` y `npm run dev:worker` desde `backend/`; el frontend, con `npm run dev` desde `frontend/`.

### Entornos
| Entorno | Dónde | Notas |
|---|---|---|
| `dev` | Computadora del desarrollador | Todo local salvo el plan gratuito de video. Solo datos ficticios. Los correos no se envían: el canal `registro` los escribe en el log y guarda el HTML en `backend/tmp/correos/` para revisarlos. Clases en vivo contra el plan gratuito con API del proveedor alojado de BigBlueButton, la única cuenta externa de `dev` (datos ficticios; URL y secreto en `backend/.env`); las pruebas usan un doble y no llaman al proveedor; las grabaciones se recuperan por sondeo (§12, D-33) |
| `prod` | Droplet + Cloudflare + proveedor alojado de BigBlueButton | Despliegue aprobado por un humano |

Configuración en variables de entorno: `.env` fuera del repositorio, `.env.example` versionado. En `dev` hay un `.env` por paquete, cada uno con su `.env.example`, donde se consultan los nombres y los valores de desarrollo:
- `infra/.env`: lo lee Docker Compose; credenciales y puertos de PostgreSQL y MinIO en local.
- `backend/.env`: lo cargan la API y el worker al arrancar y lo valida `config/env.ts`; el CLI de Prisma lo lee vía `prisma.config.ts`. Arranque de la API y conexión a la base. Debe apuntar a la base que levanta `infra/.env`: los dos archivos tienen que coincidir.
- `frontend/.env`: lo lee Vite; dirección de la API. Ninguna variable `VITE_*` puede llevar un secreto: todas terminan en el bundle público.

## 5. Estructura del repositorio

```
/
├── package.json            workspaces de npm: shared, backend, frontend
├── frontend/
│   ├── components.json     configuración del CLI de shadcn
│   └── src/
│       ├── app/            rutas, layouts y guardas por rol
│       ├── features/       un módulo por dominio: types, data, lib, hooks, components/, *-view.tsx
│       ├── components/     ui/ (shadcn reestilizado) y layout/
│       ├── lib/            utilidades compartidas por 2+ módulos
│       ├── services/       authService, apiClient
│       ├── styles/         index.css (entrada de Tailwind) y tokens.css (tokens de diseño)
│       └── test/           configuración de Vitest (jsdom)
├── backend/
│   ├── prisma.config.ts    configuración del CLI de Prisma: esquema, migraciones y DATABASE_URL
│   ├── prisma/             schema.prisma y migraciones
│   ├── test/               configuración de Vitest (base desechable con Testcontainers) y pruebas de integración
│   └── src/
│       ├── config/         validación de las variables de entorno (zod) y opciones del logger
│       ├── core/           lógica pura, sin I/O ni librerías de infraestructura
│       ├── adapters/       db (con el cliente generado en db/generated/, no versionado), auth, storage, notifier, queue, scheduler, live
│       ├── middleware/     cadena de autorización
│       ├── handlers/       un plugin de Fastify por dominio
│       ├── workers/        consumidores de la cola
│       ├── app.ts          construcción de la app de Fastify (la usan server.ts y las pruebas)
│       ├── server.ts       arranque de la API
│       └── worker.ts       arranque del worker
├── shared/                 tipos y esquemas zod comunes
├── infra/                  docker-compose de desarrollo y postgres/init/; Caddyfile, Compose de prod y scripts de respaldo, pendientes
└── docs/                   PRD, arquitectura, operación y trabajo/<RF>/
```

### Regla de capas

```
handlers ──► middleware ──► core ──► (interfaces) ◄── adapters ──► librerías de infraestructura
```

- `core/` no importa nada de `adapters/` ni librerías de infraestructura. Recibe sus dependencias por parámetro.
- `adapters/` es el **único** lugar donde se importa `@prisma/client`, `@prisma/adapter-pg`, `pg`, el cliente generado por Prisma (`adapters/db/generated/`, no versionado; lo produce `prisma generate`), `pg-boss`, `minio`, `resend`, `argon2`, `jose` o `fast-xml-parser`.
- `handlers/` son delgados: validar entrada → llamar a `core` → responder.

| Adaptador | Implementación | Responsabilidad |
|---|---|---|
| `db` | Prisma | Repositorios por entidad. Única puerta a PostgreSQL |
| `auth` | argon2 + jose | Hash de contraseñas, emisión y verificación de tokens |
| `storage` | minio (→ R2 o MinIO según configuración) | URLs prefirmadas, borrado, metadatos |
| `notifier` | Canales **in-app** (tabla `notificaciones`) y **correo** (`resend` en `prod`, `registro` en `dev` y pruebas) | Única puerta de salida de avisos y correos. Decide el canal según el tipo de aviso y la configuración; quien lo llama no sabe por dónde sale |
| `queue` | pg-boss | Encolar eventos |
| `scheduler` | pg-boss | Trabajos diferidos: crear, reprogramar, cancelar |
| `live` | API de BigBlueButton por HTTP, con `checksum` (previsto, ENVIVO) | Crear o reabrir salas, emitir la entrada de cada persona, grabaciones y verificar el aviso de grabación lista |

## 6. Autenticación y autorización

### Autenticación propia
- **Contraseñas:** argon2id. Mínimo 10 caracteres. Nunca en logs.
- **Token de acceso:** JWT firmado (HS256, secreto de 256 bits), 15 minutos, solo `sub`. Vive en memoria del navegador, nunca en `localStorage`.
- **Token de refresco:** aleatorio de 256 bits, cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/auth`. En la base, **solo su hash** (tabla `sesiones`). 30 días, **rotación en cada uso**; si llega un token ya rotado se revocan todas las sesiones del usuario.
- **Límite de intentos:** 5 por 15 minutos por IP + correo. Mismo mensaje para usuario inexistente y contraseña incorrecta.
- **Registro público:** solo estudiantes. El correo es el identificador de acceso y **no se verifica**, así que puede estar mal escrito: por eso existe el respaldo del Administrador.
- **Maestros:** no hay registro público abierto de maestros (D-04). Se dan de alta de tres formas:
  1. **Invitación individual** (`POST /admin/maestros`).
  2. **Invitación masiva** (`POST /admin/maestros/lote`): el admin pega hasta 100 líneas con un correo y, opcionalmente, un nombre. Una línea sin nombre usa un nombre provisional (la parte local del correo, el correo completo o "Maestro invitado"). El lote se rechaza completo (`409 CUPO_DIARIO_INSUFICIENTE`) si sus correos nuevos rebasan el cupo `INVITACIONES_LIMITE_DIARIO` (80 por defecto), que cuenta las invitaciones creadas en las últimas 24 horas. Las cuentas, sus tokens y un trabajo de correo por maestro se crean en una sola transacción, bajo un bloqueo consultivo que deja en serie dos lotes simultáneos.
  3. **Enlace de registro** que genera el admin (`POST /admin/enlaces-registro`): token aleatorio de 256 bits, mostrado una sola vez y guardado solo como SHA-256 (`enlaces_registro`). Vigencia de 1 a 30 días, 7 por defecto; sin límite de usos; revocable. Con él, `POST /auth/registro-maestro` crea una cuenta de maestro con la sesión iniciada y guarda en `usuarios.enlace_registro_id` el enlace usado; el admin ve quién se registró con cada uno. El registro toma `FOR NO KEY UPDATE` sobre la fila del enlace y la revocación fija su hora después de obtener ese mismo bloqueo, así que ninguno confirma después de que la revocación respondió y ningún registrado queda con fecha posterior a la revocación.

  En las formas 1 y 2, la cuenta nace con una contraseña inutilizable y el maestro recibe por correo un enlace de un solo uso (72 horas) para establecer su contraseña. Al abrirlo ve su nombre (`POST /auth/invitacion`) y puede corregirlo antes de guardar.
- **Administrador:** cuenta única creada con `npm run seed:admin`. No existe endpoint que cree administradores.

### Recuperación de contraseña
**Camino principal, por correo:**
- `POST /auth/recuperar` responde siempre lo mismo, exista o no el correo, y tarda lo mismo.
- Si existe, se envía un enlace de **un solo uso**, vigencia de 30 minutos. En la base se guarda solo el hash del token (`tokens_cuenta`).
- Al usarlo se revocan todas las sesiones del usuario. Límite: 3 solicitudes por hora por correo e IP.
- `POST /auth/recuperar` no consulta la cuenta: encola siempre `CORREO_DE_CUENTA` y responde 204; el worker decide si envía. `restablecer` y `establecer-contrasena` no inician sesión. `POST /auth/cambiar-contrasena` solo con `debe_cambiar_contrasena`, permitido también con acceso restringido; conserva la sesión con la que se hizo el cambio y revoca las demás.

**Respaldo, por el Administrador** (correo mal escrito o inaccesible):
- "Restablecer contraseña" en Gestión de usuarios genera una **contraseña temporal aleatoria, mostrada una sola vez**; se guarda solo su hash.
- Activa `debe_cambiar_contrasena` y revoca las sesiones. Con esa bandera, tras iniciar sesión **el único endpoint permitido es el cambio de contraseña**. Pide solo la contraseña nueva, que debe ser distinta de la temporal, y exige una sesión viva del mismo usuario (la cookie de refresco del login con la temporal): un filtro previo sin bloqueo responde `401 SESION_INVALIDA` sin gastar intentos, y la decisión definitiva se toma bajo el bloqueo del usuario. Un futuro cambio voluntario desde el perfil pedirá la contraseña actual.
- El Administrador también puede corregir el correo de un usuario.
- La contraseña del Administrador se restablece con `npm run reset:admin`, con acceso al servidor.

### Cadena de middleware (en este orden)

| # | Paso | Falla con |
|---|---|---|
| 1 | `authenticate`: verifica firma y vigencia del JWT → `userId` | 401 |
| 2 | `withProfile`: lee el usuario → `{ userId, rol, activo, accesoRestringido, debeCambiarContrasena }` | 401 |
| 3 | `withPasswordGate`: si `debeCambiarContrasena`, solo pasa `POST /auth/cambiar-contrasena` | 403 `CAMBIO_DE_CONTRASENA_REQUERIDO` |
| 4 | `withAccess`: si `accesoRestringido`, solo pasan `GET /me` y `GET /me/estado-pago` | 403 `ACCESO_RESTRINGIDO` |
| 5 | `requireRole(...)` | 403 |
| 6 | `requireMembership` / `requireOwnership` sobre el parámetro `:claseId` de la ruta. `requireMembership` deja pasar al estudiante inscrito y a cualquier maestro de la clase; `requireOwnership`, solo a un maestro de la clase (de uno a dos, en `maestros_de_clase` desde CLASES-02; hasta entonces, el único de `clases.maestro_id`). Clase inexistente o ajena: la misma respuesta. El administrador pasa el sexto paso en cualquier clase que exista (relación `admin`), solo en las rutas cuyos `roles` lo nombran de forma explícita; en una ruta con sexto paso y sin `roles`, se le niega (cerrado por defecto; CLASES-02). Después de la pertenencia, la clase archivada (ADMIN-01): cada ruta declara `enClaseArchivada` en `protegido()` (`"lectura"`: pasan los maestros de la clase y el admin; `"lectura-del-alumno"` y `"gestion"`: pasan los roles de la ruta; `"gestion"` solo con `roles: ["admin"]`); sin declararla, ninguna petición pasa en una archivada (cerrado por defecto). Lo decide `evaluarClaseArchivada` (`core/clases/archivada.ts`) con la misma lectura por PK de la pertenencia, así que una clase inexistente o ajena responde `403` antes de revelar que está archivada | 403 `SIN_ACCESO_A_LA_CLASE` (400 `VALIDACION` si `:claseId` no es un UUID) · 409 `CLASE_ARCHIVADA` en una archivada, según la política de la ruta |
| 7 | Handler | |

- Rol, restricción y banderas **no viajan en el token**: se leen en cada petición, así cualquier cambio tiene efecto inmediato.
- Toda ruta bajo `/api` que declare el parámetro `claseId` en cualquier posición de su URL, y todo comodín bajo `/clases` (`/clases*` y `/clases/*`, a cualquier profundidad), lleva el sexto paso; bajo `/clases/`, el único parámetro permitido en el segmento siguiente es `:claseId`. La guarda `onRoute` no deja arrancar la API si falta. El paso deja la clase y la relación del usuario con ella en la petición (`claseDe(request)`). Las consultas por un recurso de la clase (publicación, comentario, archivo) filtran además por el `claseId` de la ruta (CLASES-a). Desde CHORE-02, la guarda revisa **toda** ruta, con cualquier URL, no solo las que pueden atender `/api/*` (M-15): fuera de la lista pública, ninguna arranca sin la cadena completa, y ninguna puede tener un parámetro o un comodín en sus dos primeros segmentos (`/api/*`, `/api/:seccion/*`, `/:seccion/*`, `*`), porque atendería `/api/clases/…` sin la regla de `:claseId`.
- Las rutas de clases del administrador (`/api/admin/clases/:claseId…`) llevan el sexto paso como cualquier otra ruta con `:claseId`: la guarda no tiene excepciones (CLASES-02, que sustituye la excepción prevista en CLASES-a, N-01).
- Política de cada ruta en una clase archivada (ADMIN-01, DH-01; una prueba recorre `printRoutes` y falla si una ruta con `:claseId` no está en la tabla del plan): `"lectura-del-alumno"` en `GET /clases/{claseId}` y `GET …/mis-calificaciones`; `"lectura"` en las demás lecturas de la clase (personas, alumnos, publicaciones y sus comentarios, recursos, dudas y respuestas, temas, categorías, trabajo, tareas, entregas, hilos privados, gradebook y exportación) y en las tres descargas de archivos; `"gestion"` en archivar, restaurar, conteo de borrado, borrar y duplicar. Sin declarar, y por eso cerradas con `409 CLASE_ARCHIVADA`: toda escritura (también la del admin, `PUT /admin/clases/{claseId}` incluido), asignar y quitar maestros, `GET …/codigo` y `GET …/alumnos/candidatos` (solo sirven para inscribir).
- La restricción también impide emitir entradas a una clase en vivo y URLs de archivos o grabaciones.
- El estado de pago de otro alumno solo se devuelve a admin, o a un maestro de una clase donde ese alumno está inscrito. Para estudiantes el campo **se omite**.

## 7. API

Fastify, un plugin por dominio, prefijo `/api`, servida en `api.<dominio>`. CORS con credenciales y origen exacto `https://campus.<dominio>`. `@fastify/helmet` y `@fastify/rate-limit`.

| Módulo | Rutas principales |
|---|---|
| `auth` | `POST /auth/registro` · `POST /auth/login` · `POST /auth/refrescar` · `POST /auth/logout` · `POST /auth/recuperar` · `POST /auth/restablecer` · `POST /auth/invitacion` (nombre del maestro invitado, con el token del enlace) · `POST /auth/establecer-contrasena` (invitación de maestro; admite corregir el nombre) · `POST /auth/registro-maestro` (con un enlace de registro del admin) · `POST /auth/cambiar-contrasena` (solo la contraseña nueva; exige una sesión viva) |
| `usuarios` | `GET /me` · `GET /me/estado-pago` |
| `clases` | `GET /clases/inscritas` (estudiante) · `GET /clases/impartidas` (maestro) · `POST /clases/unirse` · `GET /clases/{claseId}` · `GET/POST /clases/{claseId}/codigo` (ver y regenerar) · `GET /clases/{claseId}/personas` · `GET/POST /clases/{claseId}/alumnos` · `GET /clases/{claseId}/alumnos/candidatos?q=` (correo enmascarado) · `DELETE /clases/{claseId}/alumnos/{alumnoId}` · `GET/POST /clases/{claseId}/publicaciones` (con adjuntos: `archivoIds` al crear, hasta 5; `adjuntos` en cada publicación, también `[]`) · `DELETE /clases/{claseId}/publicaciones/{publicacionId}` · `GET/POST /clases/{claseId}/publicaciones/{publicacionId}/comentarios` · `DELETE /clases/{claseId}/publicaciones/{publicacionId}/comentarios/{comentarioId}` (maestro) · `DELETE /clases/{claseId}/mis-comentarios/{comentarioId}` (autor). Desde CLASES-02, las rutas del maestro aceptan a cualquier maestro de la clase y, donde la matriz del plan lo dice, al administrador: detalle, código, roster, buscador, alta y baja; el muro y los archivos desde 02b. `GET /clases/impartidas` lee `maestros_de_clase`. `personas` devuelve al alumno el correo completo de maestros y compañeros (02b) · Desde CLASES-03a: `GET /clases/{claseId}/publicaciones?tipo=anuncio` ("Avisos": solo anuncios, también al comprobar el cursor; sin `tipo`, la lista completa, por compatibilidad hasta su retiro) · `GET /clases/{claseId}/recursos?bloque=&tema=` ("Recursos", por bloque y tema, paginado; alumnos inscritos, maestros de la clase y admin) · `GET/PUT /clases/{claseId}/recursos/{recursoId}` (maestros de la clase y admin; el `PUT` exige `version`: `409 RECURSO_MODIFICADO`; un id que no es un material de la clase, `404 RECURSO_NO_ENCONTRADO`). Un recurso es un material: se publica (con el bloque del rol del autor), se borra y se comenta por las rutas de publicaciones; borrar una publicación toma primero su fila y después descarta sus archivos. En `archivoIds`, un id repetido, también con otra capitalización, responde `400 VALIDACION` "No repitas un archivo adjunto" (publicaciones, tareas y recursos) · Desde CLASES-03b: `GET/POST /clases/{claseId}/dudas` (la lista, de la más reciente a la más antigua, paginada; publicar: alumnos inscritos y maestros de la clase) · `PUT /clases/{claseId}/dudas/{dudaId}/resuelta` (marcar y quitar «Resuelta»: maestros de la clase y admin; marcar dos veces no cambia la fecha) · `DELETE /clases/{claseId}/dudas/{dudaId}` (con sus respuestas) · `GET/POST /clases/{claseId}/dudas/{dudaId}/respuestas` · `DELETE /clases/{claseId}/dudas/{dudaId}/respuestas/{respuestaId}`. El admin lee, marca y borra, sin escribir (`403 ROL_NO_PERMITIDO`); un estudiante, también el autor, no marca. Quién marcó una duda no sale en ninguna respuesta, y nada de esto encola avisos (los decide NOTIFICACIONES) · Desde ADMIN-01a: `GET /clases/inscritas` y `GET /clases/impartidas` no traen clases archivadas (tampoco en `total`; un cursor cuya clase se archivó entre dos páginas responde `400 VALIDACION` "cursor: no es válido") · `GET /clases/anteriores?cursor=&cursorArchivadaEn=&limite=` (estudiante y maestro, cada uno las suyas: `{ id, nombre, maestros, archivadaEn }`, de la archivada más recientemente a la más antigua; cursor con posición, abajo) · `GET /clases/{claseId}` trae `archivadaEn` (ISO o `null`) · unirse con el código de una archivada responde `404 CODIGO_INVALIDO`, como un código inexistente · las respuestas que listan maestros marcan al dado de baja con `cuentaDesactivada: true`, presente solo en ese caso (ADMIN-01e) |
| `tareas` | `GET/POST /clases/{claseId}/temas` · `PUT/DELETE /clases/{claseId}/temas/{temaId}` · `PUT /clases/{claseId}/temas/orden` (el orden completo) · `PUT /clases/{claseId}/publicaciones/{publicacionId}/tema` (mover un material o una tarea) · `GET/PUT /clases/{claseId}/categorias` (en bloque) (TAREAS-01a) · `POST /clases/{claseId}/tareas` · `GET/PUT/DELETE /clases/{claseId}/tareas/{tareaId}` · `GET /clases/{claseId}/trabajo?tema=` ("Trabajo de clase", por tema o `sin-tema`, paginado) · `GET/POST /clases/{claseId}/tareas/{tareaId}/entrega` (la del alumno: ver y entregar) · `POST …/entrega/anular` · `POST …/entrega/archivos` y `POST …/entrega/archivos/{archivoId}/descarga` · `GET …/entregas` (maestros y admin: quiénes entregaron, paginado) · `GET …/entregas/{alumnoId}` · `POST …/entregas/{alumnoId}/archivos/{archivoId}/descarga` (ENTREGAS-01b) · `GET/POST …/entrega/comentarios` (hilo privado del alumno) · `GET/POST …/entregas/{alumnoId}/comentarios` (maestros de la clase; el admin solo lee) (ENTREGAS-01c). El `PUT` de una tarea exige `version` y responde `409 TAREA_MODIFICADA` si otra persona guardó antes (ENTREGAS-01a). Con alguna entrega calificada, responde `409 TAREA_CON_CALIFICACIONES` si cambia los puntos o la rúbrica. `GET …/entrega` y `GET …/entregas/{alumnoId}` traen la calificación (`null` sin calificar; el alumno, sin `version`), y en `GET …/entregas` cuenta como entregada la fila con `fecha_entrega` (CALIFICACIONES-01). El `DELETE` de una tarea con entregas (`entregado` o `calificado`) responde `409 TAREA_CON_ENTREGAS` con el conteo; solo el admin la borra, con `?confirmar=entregas`, en cascada (entregas, sus archivos a `descartado` y los hilos privados) (ENTREGAS-01b). Todo cuelga de `/clases/{claseId}` para pasar por el sexto paso (TAREAS-01) · Desde CLASES-03a: `GET /clases/{claseId}/temas?seccion=actividades|aprendizaje|docente` (conteos por sección, misma forma) · `GET /clases/{claseId}/trabajo?seccion=actividades` ("Actividades de aprendizaje": solo tareas; sin `seccion`, por compatibilidad, también materiales) · mover un recurso de aprendizaje es solo del admin (`403 MOVER_NO_PERMITIDO`), mover un recurso sube su `version`, y el `puedeMover` de un material en `GET …/trabajo` sigue la regla de su bloque |
| `calificaciones` | `PUT /clases/{claseId}/tareas/{tareaId}/entregas/{alumnoId}/calificacion` (maestros de la clase; el admin no califica. El cuerpo lleva la `version` de la entrega y los `puntosDeLaTarea` con que se abrió el panel, los puntajes por criterio o la calificación directa, y un comentario opcional que va al hilo privado. `409 ENTREGA_MODIFICADA` si cambió la entrega; `409 RUBRICA_MODIFICADA` si cambiaron los puntos o la rúbrica; `409 ENTREGA_NO_CALIFICABLE` si el alumno no entregó y la entrega sigue abierta. Responde con la entrega del alumno y su calificación; CALIFICACIONES-01) · `GET /clases/{claseId}/gradebook?cursor=&limite=&cursorTareas=&limiteTareas=` (los maestros de la clase y el admin, en cualquier clase. Alumnos × tareas por ventanas: de 1 a 50 alumnos (25) con el cursor del roster, y de 1 a 50 tareas (20) en orden `(fecha_limite DESC, id DESC)`. Cada fila trae sus celdas, su porcentaje, sus vencidas sin entregar y sus motivos de riesgo. El resumen (modo, total de alumnos, promedio de la clase y alumnos en riesgo) es de toda la clase, no de la página. Nunca trae el correo, el estado de pago, la restricción, el rol ni la `version`) · `GET /clases/{claseId}/mis-calificaciones?estado=&cursor=&limite=` (solo el alumno inscrito, y siempre el de la sesión. `estado` = `todas`, `asignadas`, `entregadas`, `calificadas` o `sin-entregar`; de 1 a 100 tareas (20). Cada página trae la calificación general con su desglose por categorías. Sin `version`, sin el promedio de la clase y sin nada de otro alumno) · `GET /clases/{claseId}/calificaciones/exportacion?cursor=&limite=&cursorTareas=&limiteTareas=` (los maestros de la clase y el admin. La lectura del gradebook por ventanas de 1 a 100 alumnos y de 1 a 100 actividades, 100 por omisión, más el nombre de la clase, el correo de cada alumno y los totales de alumnos y actividades; sin resumen ni riesgo. Nunca trae el estado de pago, la restricción, el rol ni la `version`. El navegador recorre las ventanas y arma el .xlsx) (CALIFICACIONES-01 y CALIFICACIONES-02) |
| `foros` (FORO-01; `handlers/foros.ts`) | bajo `/clases/{claseId}/foros`: `POST` y `GET` (lista paginada) · `GET`, `PUT` y `DELETE /{foroId}` (con participaciones, solo el admin y con `?confirmar=entregas`) · `GET /{foroId}/mi-participacion` y `…/mi-participacion/devoluciones` (alumno) · `GET` y `POST /{foroId}/participaciones` (publica el alumno) · `GET` y `POST …/participaciones/{participacionId}/replicas` (replican el alumno y los maestros) · `DELETE …/participaciones/{participacionId}` (solo el admin) · `GET /{foroId}/participantes`, `…/participantes/{alumnoId}`, `…/{alumnoId}/participaciones` y `…/{alumnoId}/devoluciones` (maestros y admin) · `PUT …/participantes/{alumnoId}/calificacion` (solo maestros). En una clase archivada, maestros y admin leen y las escrituras quedan cerradas. Hasta el retiro de compatibilidad: `conForos=si` (con `seccion=actividades`) en `GET …/trabajo` y `GET …/temas`, y `conTipo=si` en el gradebook y "Mis calificaciones" |
| `archivos` | `POST /clases/{claseId}/archivos` (maestro de la clase y, desde CLASES-02, el administrador: registra un archivo `pendiente` y devuelve la URL prefirmada de subida) · `POST /clases/{claseId}/archivos/{archivoId}/descarga` (alumno inscrito, maestro de la clase y, desde CLASES-02, el administrador: URL prefirmada de descarga de un archivo `confirmado`). Sustituyen a `POST /archivos/subida` y `POST /archivos/descarga`. Sin almacén configurado, `503 ALMACEN_NO_CONFIGURADO`. Los adjuntos de una tarea son archivos de su publicación (TAREAS-01); ENTREGAS agrega su contexto |
| `notificaciones` | `GET /notificaciones` · `PUT /notificaciones/{id}/leida` · `PUT /notificaciones/leidas` |
| `calendario` | `GET /calendario?desde=&hasta=` |
| `envivo` | Sin rutas fijadas: las fija el plan de ENVIVO. Previsto (DOCS-05): programar y listar las sesiones de una clase bajo `/clases/{claseId}/…` (sexto paso); las salas del administrador bajo `/admin/…`; «Entrar», que responde la entrada firmada (`join`) por persona y por petición; y una ruta pública sin JWT para el aviso de grabación lista, que verifica la firma con el secreto compartido, responde rápido y encola. El aviso de sesión terminada (`meetingEndedURL`) lleva un token no adivinable. |
| `publico` | `GET /publico/anuncios` (sin JWT, caché de 60 s) |
| `admin` | usuarios (`POST /admin/maestros` (invitación), `POST /admin/maestros/lote` (invitación masiva), `GET/POST /admin/enlaces-registro`, `POST /admin/enlaces-registro/{id}/revocar`, `GET /admin/enlaces-registro/{id}/registrados`, `POST /admin/usuarios/buscar` (solo por compatibilidad: el frontend de ADMIN-01 ya no la llama; se retira antes del primer DEPLOY), `POST /admin/usuarios/{id}/restablecer-contrasena`, `PUT /admin/usuarios/{id}/correo`) · desde ADMIN-01e (plugin `handlers/admin/usuarios.ts`): `GET /admin/usuarios?q=&rol=&estadoPago=&cursor=&cursorNombre=&limite=` (todas las cuentas; `q` de 3 a 120 caracteres normalizados busca a la vez en el nombre y en el correo parcial, `400 BUSQUEDA_MUY_CORTA` si es más corto; `estadoPago` solo con `rol=estudiante`; orden `(nombre_busqueda, id)`, de 1 a 100 (50); cursor con posición, abajo; el estado de pago, el acceso y sus fechas solo en las filas de estudiantes) · `GET /admin/usuarios/{id}` (`404 USUARIO_NO_ENCONTRADO`) · `PUT /admin/usuarios/{id}/nombre` (cualquier rol) · `PUT /admin/usuarios/{id}/activo` (baja y reactivación: `409 CUENTA_DE_ADMINISTRACION`, `409 MAESTRO_CON_CLASES`) · `POST /admin/alumnos` (alta con contraseña temporal, `Cache-Control: no-store`; `409 CORREO_EN_USO`) · `PUT /admin/alumnos/estado-pago` (por lote, de 1 a 100 alumnos; un id que no es de un alumno hace fallar todo el lote con `400 VALIDACION`) · `PUT /admin/alumnos/{id}/acceso` (restringir con motivo opcional, que revoca las sesiones, o restablecer; `409 NO_ES_ALUMNO`) · `GET /admin/resumen` (alumnos y maestros con cuenta activa y clases activas) · `GET /admin/movimientos-inscripcion?cursor=&limite=` (orden `secuencia DESC`, de 1 a 100 (50), sin filtros). Clases (CLASES-02, plugin `handlers/clases/gestion.ts`: `GET/POST /admin/clases`, `PUT /admin/clases/{claseId}`, `POST /admin/clases/{claseId}/maestros`, `DELETE /admin/clases/{claseId}/maestros/{maestroId}`, `GET /admin/maestros/candidatos?q=`; el admin inscribe, publica y borra con las rutas de `clases`) · desde ADMIN-01a y 01b: `GET /admin/clases?estado=activas|archivadas` (sin `estado`, todas, por compatibilidad; `activas` en `(creado_en DESC, id DESC)` y `archivadas` en `(archivada_en DESC, id DESC)`, con `cursorArchivadaEn`) · `POST /admin/clases/{claseId}/archivar` y `…/restaurar` (`409 CLASE_YA_ARCHIVADA` / `409 CLASE_NO_ARCHIVADA`) · `GET /admin/clases/{claseId}/conteo-de-borrado` (alumnos, actividades, entregas, calificaciones y archivos; solo de una archivada) · `DELETE /admin/clases/{claseId}?confirmar=borrar` (solo una archivada; sin `confirmar`, `409 CONFIRMACION_REQUERIDA`; con copias en curso, `409 CLASE_CON_COPIAS_EN_CURSO`; `204`) · `POST /admin/clases/{claseId}/duplicar` (`{ nombre, maestroIds }`, también desde una archivada; la copia nace activa; `201`). Pendientes para ADMIN-02 y NOTIFICACIONES: anuncios, `GET/PUT /admin/configuracion/avisos-correo` y analytics |
| — | `GET /salud` |

**Rutas previstas (DOCS-04), no implementadas.** Orientativas: cada encargo fija en su plan las rutas exactas, sus códigos de error y su cadena de middleware. Todo lo de una clase cuelga de `/clases/{claseId}` para pasar por el sexto paso.
- **EXAMENES:** sin rutas: las fija el plan de EXAMENES, con los requisitos de DOCS-06 (PRD §4.8, RN-11, RN-13 y RN-14).

Formato de error único: `{ "error": { "codigo": "...", "mensaje": "..." } }`. Toda lista paginada, máximo 100 elementos.

**Cursor con posición (ADMIN-01, Enmienda 5; decisión del humano, 2026-11-04).** En `GET /clases/anteriores`, `GET /admin/clases?estado=archivadas` y `GET /admin/usuarios`, la clave de orden de una fila puede cambiar entre dos páginas (una clase restaurada y vuelta a archivar, una cuenta renombrada). Por eso, junto con `cursor` (el id, `z.uuid()`), la petición manda la posición que la respuesta anterior dio en `siguienteCursorArchivadaEn` o `siguienteCursorNombre`: `cursorArchivadaEn` (el `archivadaEn` ISO de la fila del cursor) o `cursorNombre` (su `nombre`). El servidor lee la fila del cursor por su PK y compara su clave actual con la posición **como texto**, sin interpretarla. Responde `400 VALIDACION` "cursor: no es válido", el mismo cuerpo que cualquier cursor inválido, si falta el cursor o la posición, si se manda una posición en una lista que no la lleva (`cursorArchivadaEn` sin `estado` o con `estado=activas`), si no coinciden o si la fila no cumple el filtro. La posición protege solo la fila del cursor: si otra fila se mueve entre dos páginas, la siguiente responde `200` con esa fila saltada o repetida (R-19, riesgo aceptado); el frontend descarta las repetidas por `id`. Las listas cuya clave no cambia (la del admin sin `estado` o con `activas`, inscritas, impartidas y movimientos) siguen sin posición.
Detrás del proxy de Cloudflare, la IP real del cliente se toma de la cabecera que Cloudflare agrega, y Caddy solo acepta tráfico de los rangos de Cloudflare.

Textos que escribe el usuario: todo nombre, título o texto obligatorio exige contenido visible, es decir, un mínimo de puntos de código de letra, número, puntuación o símbolo que no sean ignorables por defecto (2 en el nombre de una clase; 1 en el título de un material, un anuncio o un comentario). Se cuentan con `contarCaracteresVisibles`, de `shared/src/clases.ts`; `shared/src/auth.ts` tiene una copia equivalente para los nombres de persona hasta que se unifiquen. Los caracteres de formato (`Cf`) no se rechazan, salvo los inversores de dirección, pero no cuentan: así un emoji compuesto o un texto en otro alfabeto pasan, y uno hecho solo de invisibles no. Los textos largos se normalizan antes de validarse, en el servidor y en los formularios, con `normalizarTextoLargo` (también de `shared/src/clases.ts`: CRLF y CR pasan a LF y se recortan los extremos). Los máximos se miden aparte, después de normalizar y en puntos de código, no en unidades de UTF-16. Los nombres de persona siguen su propia regla, más estricta (`shared/src/auth.ts` rechaza todo `Cf`).

## 8. Procesamiento asíncrono

La API guarda el dato y encola el evento **en la misma transacción** (pg-boss usa la misma base). El proceso `worker` consume la cola.

| Evento | Lo que hace el worker |
|---|---|
| `PUBLICACION_CREADA`, `MATERIAL_CREADO`, `TAREA_CREADA` | Aviso a cada alumno de la clase (también el de cada copia de un recurso compartido, a los alumnos de su vinculada; ENVIVO-01e2) |
| `ENTREGA_REALIZADA` | Aviso a los maestros de la clase. Datos `{ entregaId, tareaId, claseId, version }`; id nuevo por entrega; el consumidor descarta el aviso si la entrega ya no está entregada o su versión cambió (ENTREGAS-01) |
| `CALIFICACION_PUBLICADA` | Aviso al alumno. Datos `{ entregaId, tareaId, claseId, version }`; id nuevo por publicación (también al recalificar); el consumidor descarta el aviso si la entrega ya no existe, si no está calificada o si su versión cambió. Cubre el comentario de la devolución, que entra al hilo privado sin `COMENTARIO_CREADO`. Sin consumidor hasta NOTIFICACIONES (CALIFICACIONES-01) |
| `COMENTARIO_CREADO` | Aviso a la contraparte: en el muro, al autor de la publicación; en el hilo privado, a los maestros de la clase si escribió el alumno, o al alumno si escribió un maestro. Datos: unión de dos formas estrictas (muro e hilo), solo ids; el consumidor termina sin avisar si el comentario ya no existe (ENTREGAS-01) |
| `RECORDATORIO_24H` (diferido) | Aviso a quienes no han entregado |
| `CLASE_POR_COMENZAR` (diferido o inmediato) | Aviso a los alumnos de la clase |
| `CORREO_DE_CUENTA` | Recuperación de contraseña o invitación de maestro: siempre por correo, nunca in-app. La invitación masiva encola un trabajo por maestro con un solo `insert` dentro de su transacción. |
| `ENVIAR_CORREO` | Un envío individual a Resend. Los avisos con correo activado generan uno por destinatario |
| `GRABACION_LISTA` (desde el aviso de grabación lista de BigBlueButton o, hasta DEPLOY, desde el sondeo) | Copia la grabación a nuestro almacenamiento y la liga a su clase y a sus vinculadas (previsto; cómo copia, R-01 de DOCS-05, lo fija ENVIVO) |
| `LIMPIEZA_DIARIA` (cron) | Borra notificaciones de más de 90 días, sesiones y tokens vencidos, archivos `pendiente` de más de 24 h y `descartado` (el objeto y la fila) |
| `RESPALDO_DIARIO` (cron) | `pg_dump` cifrado hacia R2 |
| `COPIAR_OBJETOS` (ADMIN-01b) | Lo encola duplicar una clase con recursos de aprendizaje, y publicar un recurso de aprendizaje con adjuntos en una clase de origen, para los adjuntos de sus copias en las vinculadas (ENVIVO-01e2): un trabajo por cada 100 archivos nuevos (`{ archivoIds }`). El worker lee en una sola consulta las copias que siguen pendientes, copia cada objeto del lado del almacén (`copyObject`) y, después del ciclo, pone `copia_de` en nulo en las copiadas y pasa a `descartado` las que no tienen original, con una sentencia por lista. Un error del almacén se propaga después de escribir lo ya hecho, y el reintento solo copia lo pendiente. Su cola de fallidos, `COPIAR_OBJETOS_FALLIDO`, tiene consumidor: descarta las copias de ese trabajo que sigan pendientes (así una copia imposible no deja la descarga en `409` ni impide borrar las dos clases) y lo registra en `warn` |
| `BORRAR_OBJETOS` (ADMIN-01b, diferido 10 min) | Lo encola el borrado definitivo de una clase: un trabajo por cada 1000 claves (`{ claves }`), de todos los archivos de la clase en cualquier estado. Nace diferido 10 minutos para que una URL de subida firmada antes de archivar ya haya vencido. El worker borra con `removeObjects`; borrar un objeto que no existe no falla, y cualquier otro error por clave se propaga (3 reintentos y cola de fallidos `BORRAR_OBJETOS_FALLIDO`) |

"Aviso" significa: notificación in-app **siempre**, y además correo **solo si** ese tipo de evento está activado en la configuración.

- El worker nunca escribe notificaciones ni llama a Resend directamente: usa `notifier.avisar(destinatarios, aviso)` y `notifier.correoDeCuenta(...)`.
- Los correos se envían de uno en uno, con límite de ritmo acorde al del proveedor. Un fallo de Resend reintenta ese correo, no todo el evento.
- Idempotencia: `eventId` como `id` del trabajo de pg-boss (un segundo envío con el mismo id no crea otro trabajo) y como `idempotencyKey` de Resend; restricción única `(usuario_id, evento_id)` en `notificaciones`.
- El encolado transaccional pasa a pg-boss la conexión de la transacción de Prisma (`db` de `send`) mediante `ejecutorSqlDe` de `adapters/db`, equivalente al adaptador `fromPrisma` que publica pg-boss. `createQueue` no actualiza la política de una cola que ya existe: cambiarla exige `updateQueue`. Las colas de correos de cuenta retienen sus trabajos 1 día.
- 3 reintentos con espera exponencial; después, cola de fallidos vigilada. `TAREA_CREADA` (id del trabajo = id de la tarea) y `RECORDATORIO_24H` (diferido) se encolan desde TAREAS-01 con la misma política, sin consumidor hasta NOTIFICACIONES. Borrar una tarea cancela los dos en su transacción. El consumidor de `RECORDATORIO_24H` descarta un trabajo cuyo id ya no está en `tareas.trabajo_id`.
- Un trabajo que pasa a la cola de fallidos recibe otro id; el consumidor lee el original en `sourceId` (pg-boss 12, `includeMetadata: true`) y lo registra como `trabajoId`.
- `PUBLICACION_CREADA`, `MATERIAL_CREADO` y `COMENTARIO_CREADO` se encolan desde CLASES en la misma transacción que el dato, con el id del dato (generado en el handler antes del `INSERT`) como id del trabajo y solo ids en sus datos. Sus colas tienen 3 reintentos con espera exponencial, la cola de fallidos `AVISO_FALLIDO` y una retención de 7 días. Su consumidor llega con NOTIFICACIONES; hasta entonces los trabajos esperan en la cola. Un trabajo puede apuntar a una publicación o un comentario ya borrados: el consumidor lo descarta sin error.
- **DOCS-04 no decide eventos nuevos.** Los recursos siguen con `MATERIAL_CREADO` y los anuncios de "Avisos" con `PUBLICACION_CREADA`; crear un foro encola `TAREA_CREADA` y su `RECORDATORIO_24H` (uno por actividad con fecha límite), y participar y replicar no encolan nada (FORO-01). Los avisos de "Dudas" y del foro los decide el plan de NOTIFICACIONES (P-11 de DOCS-04, decisión del humano, 2026-10-26); candidatos: duda nueva, respuesta a una duda y participación en un foro. Si una clase está archivada, los consumidores de sus avisos y recordatorios terminan sin avisar (P-08 de DOCS-04, decisión del humano, 2026-10-26).
- **ADMIN-01** agrega `COPIAR_OBJETOS` y `BORRAR_OBJETOS` (tabla de arriba; `core/eventos/objetos.ts`), con la misma política de 3 reintentos con espera exponencial y retención de 7 días, y sus colas de fallidos. Archivar no cancela los recordatorios ni los trabajos ya encolados y restaurar no los recrea; un recordatorio cuyo momento pasó mientras la clase estaba archivada ya no avisa (S-02, para NOTIFICACIONES). Borrar definitivamente cancela en su transacción los `RECORDATORIO_24H` de las tareas de la clase (`cancelarVarios`, una sola llamada con la lista). Los consumidores de avisos que llegan con NOTIFICACIONES deben tolerar una clase borrada: terminan sin avisar si la clase o el dato ya no existen (N-10).

## 9. Correo

**Proveedor: Resend**, por API HTTPS. No se usa SMTP: DigitalOcean bloquea esos puertos en sus Droplets, y la API no tiene esa limitación.

### Dos niveles
| Nivel | Correos | Estado |
|---|---|---|
| **1. De cuenta** | Recuperación de contraseña · invitación de maestro para establecer contraseña | **Siempre activos.** Volumen mínimo |
| **2. De aviso** | Nueva publicación, material o tarea · calificación publicada · recordatorio de 24 h · clase por comenzar | **Construidos y apagados por defecto.** El Administrador enciende cada tipo por separado en Configuración |

Se recomienda encender primero los dos sensibles al tiempo (clase por comenzar y recordatorio de 24 h) y observar el volumen antes de activar los demás.

### Reglas
- Remitente `notificaciones@<dominio>`; dirección de respuesta configurable. Plantillas HTML con la identidad del producto, más versión en texto plano.
- Requiere SPF, DKIM y DMARC en el dominio del colegio. Sin ellos, los correos caen en spam.
- La llave de Resend vive solo en el `.env` del servidor.
- Los interruptores viven en la tabla `configuracion`. `notifier` los consulta con caché de 60 s.
- En `dev` y en pruebas el canal es `registro`: **jamás sale un correo real fuera de `prod`**.
- Plan gratuito: 3,000 correos al mes, 100 al día (por día calendario UTC) y 10 peticiones por segundo por equipo. Si el nivel 2 lo rebasa, se pasa a un plan de pago o se apagan tipos de aviso; los correos de cuenta tienen prioridad en la cola.
- Un correo que Resend rechaza de forma permanente (`400`/`422`, por ejemplo una dirección mal formada) no se reintenta y queda registrado. Un `403` (dominio no verificado o llave inválida) y un fallo de red se tratan como transitorios: tres reintentos y después la cola de fallidos. Los buzones inexistentes se conocen después, como rebote, por webhook (pendiente).
- El canal lo decide la configuración: Resend solo con `NODE_ENV=production` y llave; cualquier otro caso, `registro` (HTML en `backend/tmp/correos/`).
- Cambiar de proveedor es escribir otro canal dentro de `adapters/notifier`.
- El worker deja al menos 250 ms entre dos intentos de envío a Resend: antes de cada trabajo espera lo que falte desde el último intento que llegó al notifier, también si lanzó. En la práctica, el sondeo de pg-boss (cada 2 s, un trabajo a la vez) marca el paso, así que un lote de 80 invitaciones tarda unos 2.7 minutos en salir. La invitación masiva respeta además un cupo de 80 invitaciones en una ventana móvil de 24 horas (`INVITACIONES_LIMITE_DIARIO`), más estricta que el día UTC de Resend, que deja margen a las recuperaciones.

## 10. Tareas programadas

Trabajos diferidos de pg-boss (`startAfter`). Viven en `adapters/queue` (`encolar` con `inicio` y `cancelar`, dentro de la transacción del dato; TAREAS-01).

| Trabajo | Momento | Se crea al |
|---|---|---|
| `RECORDATORIO_24H` | `fecha_limite − 24 h` | Crear la tarea; editar su fecha lo cancela y lo recrea con un id nuevo; borrarla lo cancela (en la misma transacción) |
| `CLASE_POR_COMENZAR` | `fecha_inicio − 15 min` | Programar la clase en vivo |

Desde FORO-01, el recordatorio es uno por actividad con fecha límite, tarea o foro, en la misma fila de `tareas` (FORO-01).

El identificador se guarda en `trabajo_id`. **Editar o borrar la fecha obliga a cancelar y recrear el trabajo, en la misma transacción.** Si el momento ya pasó, no se programa. Fechas `timestamptz` en UTC.

## 11. Archivos

1. El cliente pide `POST /clases/{claseId}/archivos` con nombre, tipo y tamaño; el contexto es la clase de la ruta (las entregas usan su propia ruta, `…/tareas/{tareaId}/entrega/archivos`, con clave `entregas/{tareaId}/{alumnoId}/{archivoId}`; ENTREGAS-01).
2. La API valida permisos, tipo y tamaño, registra el archivo como `pendiente` y devuelve una URL prefirmada de 5 minutos.
3. El navegador sube **directo al almacén**. Los archivos nunca pasan por Node ni por el Droplet.
4. Al confirmar la entrega o publicación, el archivo pasa a `confirmado`. Los `pendiente` de más de 24 h los borra la limpieza diaria.
5. La descarga es simétrica: URL prefirmada tras verificar permisos.
6. Materiales, anuncios y adjuntos de tareas (CLASES-d, TAREAS-01): solo sube un maestro de la clase o, desde CLASES-02, el administrador. Límites: 25 MB por archivo y 5 por publicación; tipos PDF, PNG, JPEG, WebP, GIF, Word, Excel y PowerPoint (formatos actuales y 97-2003) y texto plano; el SVG no se admite. El nombre del archivo no admite `/`, `\`, caracteres de control, separadores de línea, inversores de dirección ni sustitutos sueltos. La clave es `materiales/{claseId}/{archivoId}` y nunca lleva el nombre del archivo. Al publicar, la API lee los archivos por id, acotados a la clase, a quien los subió, al estado `pendiente`, sin publicación y de las últimas 24 h; compara con `statObject` el tamaño y el tipo reales con lo declarado; y los confirma dentro de la transacción de la publicación, con un `UPDATE` que repite esas condiciones y compara el conteo. La URL de subida no limita el tamaño (R2 no admite `POST` con política): un objeto que no coincide no se confirma y queda para la limpieza. Un archivo pasa a `descartado` si se borra su publicación. Toda publicación responde `adjuntos` (también `[]`). La descarga fuerza el tipo declarado y `attachment`; las imágenes se muestran en vista previa con una URL `inline` de 5 minutos. Las tres URL del almacén son `http` o `https` (`urlDelAlmacenSchema`, de `shared/src/archivos.ts`). El firmado es local (región fija en `STORAGE_REGION`); el bucket se elige con `STORAGE_BUCKET_PRIVADO`. Sin `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY` y `STORAGE_SECRET_KEY` (una variable vacía cuenta como ausente), la API arranca, pero subir y descargar responden `503`; en `production` son obligatorias, también para el worker, que es la misma imagen. Los archivos de una entrega los sube el alumno, con los mismos tipos y límites (5 por entrega); se confirman con `entrega_id` dentro de la transacción de la entrega y la confirmación exige el prefijo de la clave (`materiales/{claseId}/` o `entregas/{tareaId}/{alumnoId}/`). La descarga de la clase solo sirve archivos de publicaciones; los de entrega se descargan por las rutas de la entrega. Anular una entrega o borrar su tarea los pasa a `descartado` (ENTREGAS-01).
7. `LIMPIEZA_DIARIA`, que se construye antes de DEPLOY, borra el objeto del almacén y la fila de cada `pendiente` de más de 24 h y de cada `descartado`.
8. Previsto (DOCS-04). Los recursos (CLASES-03) son archivos de publicaciones de tipo material, con la misma clave `materiales/{claseId}/`; los adjuntos del planteamiento de un foro son los de una tarea (FORO-01). La exportación .xlsx (CALIFICACIONES-02) no deja archivo en el servidor ni en el almacén: la API devuelve los datos en JSON por ventanas (`GET /clases/{claseId}/calificaciones/exportacion`) y el navegador arma el .xlsx con `frontend/src/lib/xlsx.ts`, sin cola ni bucket, así que cumple el punto 3 y la regla de la cola sin apartamiento (R-01 de DOCS-04, decisión del humano, 2026-10-26; D-30).
9. Duplicar y borrar una clase (ADMIN-01b; DH-03 a, objetos propios). **Duplicar** crea en su transacción las filas de `archivos` de los recursos de aprendizaje de la copia (`confirmado`, clave `materiales/{claseNueva}/{archivoNuevo}`, mismo nombre, tipo, tamaño y `subido_por`) con `copia_de` apuntando al archivo original, y encola `COPIAR_OBJETOS`; el worker copia cada objeto con `copyObject`, del lado del almacén, sin pasar por Node (§8). Así borrar una clase nunca rompe la otra. Mientras `copia_de` no es nulo: la descarga de la clase responde `409 ARCHIVO_EN_COPIA` ("Este archivo todavía se está copiando. Inténtalo en unos minutos."; solo esa descarga: un archivo de entrega nunca es copia), ninguna de las dos clases se borra y la copia no se duplica (`409 CLASE_CON_COPIAS_EN_CURSO`); la vista previa de una imagen puede no cargar unos segundos (R-06, aceptado). Descartar un archivo que todavía se copia (borrar la publicación, quitar el adjunto al editar el recurso) pone también `copia_de` en nulo; si su `copyObject` estaba en vuelo, el objeto queda con su fila `descartado` y lo alcanzan la limpieza o el borrado de la clase (R-14). **Borrar definitivamente** lee las claves de todos los archivos de la clase, en cualquier estado, y encola `BORRAR_OBJETOS` diferido 10 minutos (§8): a esa hora toda subida firmada antes de archivar ya terminó o venció, porque en una archivada ya no se firman subidas. **Pendiente para `LIMPIEZA_DIARIA`** (R-07): no debe borrar el objeto de un archivo `descartado` que otro archivo tiene en `copia_de`.
10. Previsto (DOCS-05). Las grabaciones se copian a `campus-privado/grabaciones/` y quedan ligadas a su clase (decisión del humano, 2026-11-11), si el proveedor entrega el video por API. Un video es un solo objeto que las clases vinculadas muestran por referencia (decisión del dueño): a diferencia de duplicar (punto 9, D-32), aquí la referencia es lo pedido. Consecuencias para ENVIVO: borrar definitivamente una clase y `LIMPIEZA_DIARIA` no pueden borrar el objeto de una grabación que otra clase muestra; el conteo del borrado distingue lo que se borra de lo que se conserva. La clave del objeto (hoy, el prefijo `grabaciones/{claseId}/` de la tabla de buckets) la fija ENVIVO, porque una grabación se muestra en varias clases y una sala del administrador no tiene clase. **Abierto:** cómo llega el video del proveedor a nuestro almacenamiento y si cabe en el punto 3 (los archivos no pasan por Node) o necesita una excepción, que decide el humano en el plan de ENVIVO.

| Bucket | Prefijos | Acceso |
|---|---|---|
| `campus-privado` | `materiales/{claseId}/` · `entregas/{tareaId}/{alumnoId}/` · `grabaciones/{claseId}/` | Solo por URL prefirmada |
| `campus-publico` | `anuncios/` | Lectura pública en `archivos.<dominio>` |
| `campus-respaldos` | `postgres/` | Solo el token de respaldos |

- El bucket privado lleva una política CORS que solo admite el origen `https://campus.<dominio>`.
- Credenciales del almacén distintas y de mínimo privilegio: aplicación y respaldos. Si copiar las grabaciones necesita una credencial propia (solo escritura en `grabaciones/`), la define ENVIVO.
- En `dev`, MinIO (`infra/docker-compose.yml`) crea solo `campus-privado` (sin acceso anónimo) y `campus-publico` (lectura anónima); `campus-respaldos` existe solo en `prod`, en R2. El almacén de desarrollo es reemplazable por cualquier otro compatible con S3 (riesgo 10 de la sección 19). Cambiar de almacén es cambiar `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY` y `STORAGE_SECRET_KEY`.

## 12. Clases en vivo

- **BigBlueButton por su API, con un proveedor alojado** (D-33; decisión del humano con el cliente, 2026-11-11). El proveedor concreto se aprueba por escrito al contratarlo; el candidato no ha confirmado que entregue la URL y el secreto de la API (`docs/trabajo/ENVIVO-investigacion-bigbluebutton.md`, §9). La API es la misma contra un proveedor alojado, un servidor propio o uno del colegio: cambiar es cambiar la URL y el secreto (`BBB_URL` y `BBB_SECRET`, nombres previstos). Zoom queda como alternativa registrada (otra implementación del adaptador, no un cambio de configuración); LiveKit se descartó porque obligaba a construir el aula.
- **Lo que no cambia:** la API emite la entrada de cada persona tras toda la cadena de middleware y la pertenencia a la clase; el secreto vive solo en el `.env` del backend, nunca en el frontend ni en los logs; un alumno restringido no recibe entrada ni grabaciones; una clase archivada no abre sesiones; el trabajo diferido `CLASE_POR_COMENZAR` (§10), cuyo aviso llega con NOTIFICACIONES, que se publica después de DEPLOY (`docs/ESTADO.md` 2b): la plataforma sale a producción sin ese aviso.
- **El aula es de BigBlueButton.** El navegador abre el cliente de BigBlueButton con el enlace firmado que responde la API (`join`, con nuestro id, el nombre y el rol `MODERATOR` o `VIEWER`). Chat, pizarra, láminas, encuestas y grupos son suyos; no hay canales de datos nuestros. Nuestra interfaz es la antesala: programar, entrar y la lista de grabaciones.
- **Grabaciones** (decisiones del humano y del dueño, 2026-11-11): se copian a nuestro almacenamiento y quedan ligadas a su clase, si el proveedor entrega el video por API; un solo objeto, que las clases vinculadas muestran por referencia y reciben en cuanto está listo; nada se borra automáticamente y solo el administrador las borra (§11, punto 10). El aviso de grabación lista (`meta_bbb-recording-ready-url`: un POST con un JWT HS256 firmado con el secreto compartido) encola `GRABACION_LISTA`; necesita una URL pública, así que se conecta en DEPLOY. Hasta entonces, las grabaciones se recuperan por sondeo (`getRecordings`, paginado) (hoja de ruta del 2026-11-11).
- **Desarrollo:** sin servidor local de video. Se desarrolla contra el plan gratuito con API del proveedor (una sala y pocos usuarios bastan hasta la subentrega de grabaciones) y las pruebas usan un doble del adaptador, sin llamar al proveedor.
- **Cupo:** el plan se elige por el pico de personas conectadas a la vez, sin confirmar todavía (PRD, pregunta 7); algunos proveedores limitan también las salas a la vez. El cupo por sala y lo que ve el alumno con la sala llena los decide ENVIVO (RNF-06).
- **Previsto (DOCS-05), no decidido: lo fija el plan de ENVIVO** (entrada de la investigación, §4): un puerto propio en `core/` con tres operaciones (crear o reabrir la sala de una sesión, emitir la entrada de una persona con su rol, resolver una grabación lista), sin que `core/` conozca a BigBlueButton; `adapters/live` con la firma de las llamadas, el XML de respuesta y la verificación del aviso; `meetingID` propio y no adivinable; `create` idempotente; la entrada emitida justo al pulsar «Entrar», sin mostrarla, como mitigación del enlace reenviable.
- **Abierto (PRD, preguntas 18 a 22):** pestaña nueva o aula embebida; grabación automática o controlada por el maestro (RF-41); modo webinar o dar la palabra; cupo por sala; para qué son las salas del administrador y quién entra; las preguntas de clases vinculadas; cómo llega una grabación a nuestro almacenamiento, si cabe en §11 punto 3 o necesita una excepción que decide el humano; y las preguntas al proveedor.

## 13. Notificaciones

**Canal principal de avisos**, siempre activo. Ícono con contador para Estudiante y Maestro.

- Sondeo cada 60 s y al volver a la pestaña. Sin WebSockets. Un aviso de "clase por comenzar" se genera 15 minutos antes, así que el retraso del sondeo es irrelevante.
- El contador es un `COUNT` sobre un índice parcial `(usuario_id) WHERE leida = false`.
- Cada notificación enlaza a su contenido. Retención de 90 días.
- Como los avisos por correo arrancan apagados, el dashboard del estudiante refuerza lo urgente: próximas entregas y clases en vivo del día aparecen siempre arriba.

## 14. Modelo de datos

PostgreSQL. Tablas y columnas en `snake_case` en español; `camelCase` en TypeScript mediante `@map`. Llaves primarias UUID. Todas las tablas llevan `creado_en` y, donde aplica, `actualizado_en`.

```mermaid
erDiagram
  usuarios ||--o{ sesiones : tiene
  enlaces_registro ||--o{ usuarios : registra
  usuarios ||--o{ maestros_de_clase : imparte
  clases ||--o{ maestros_de_clase : tiene
  usuarios ||--o{ inscripciones : tiene
  clases ||--o{ inscripciones : agrupa
  clases ||--o{ movimientos_inscripcion : registra
  usuarios ||--o{ movimientos_inscripcion : afecta
  clases ||--o{ categorias : pondera
  clases ||--o{ temas : organiza
  temas |o--o{ publicaciones : agrupa
  clases ||--o{ publicaciones : contiene
  clases ||--o{ tareas : asigna
  publicaciones ||--o| tareas : es
  clases ||--o{ clases_en_vivo : programa
  categorias ||--o{ tareas : clasifica
  tareas ||--o{ criterios_rubrica : define
  tareas ||--o{ entregas : recibe
  usuarios ||--o{ entregas : envia
  entregas ||--o{ puntajes_rubrica : desglosa
  criterios_rubrica ||--o{ puntajes_rubrica : evalua
  usuarios ||--o{ notificaciones : recibe
  publicaciones ||--o{ comentarios : hilo_publico
  entregas ||--o{ comentarios : hilo_privado
  clases ||--o{ dudas : pregunta
  usuarios ||--o{ dudas : escribe
  dudas ||--o{ comentarios : responde
  tareas ||--o{ participaciones_foro : foro_de
  usuarios ||--o{ participaciones_foro : escribe
  participaciones_foro |o--o{ participaciones_foro : replica
  usuarios ||--o{ archivos : sube
  clases ||--o{ archivos : guarda
  publicaciones ||--o{ archivos : adjunta
  archivos |o--o{ archivos : copia_de
```

| Tabla | Columnas principales | Restricciones e índices |
|---|---|---|
| `usuarios` | `id`, `email`, `hash_contrasena`, `debe_cambiar_contrasena`, `nombre`, `nombre_busqueda`, `rol`, `activo`, `estado_pago`, `fecha_estado_pago`, `acceso_restringido`, `motivo_restriccion`, `fecha_restriccion`, `enlace_registro_id` | `email` único (en minúsculas) · índice GIN `gin_trgm_ops` sobre `nombre_busqueda` (`usuarios_nombre_busqueda_idx`), que se normaliza en `core/` al escribir (sin acentos, minúsculas, espacios colapsados); `unaccent` no se usa en las consultas · para la gestión de usuarios (ADMIN-01e): índice GIN `gin_trgm_ops` sobre `email` (búsqueda por correo parcial) e índices `(nombre_busqueda, id)` y `(rol, nombre_busqueda, id)` (la lista en orden de nombre, con o sin filtro por rol) · índice `(rol)` · único parcial que garantiza **un solo** `rol = 'admin'` · índice `(enlace_registro_id, creado_en)` · FK a `enlaces_registro` con `ON DELETE RESTRICT` |
| `sesiones` | `id`, `usuario_id`, `hash_token`, `expira_en`, `revocada_en`, `reemplazada_por`, `ip`, `agente` | `hash_token` único · índice `(usuario_id)` |
| `tokens_cuenta` | `id`, `usuario_id`, `tipo` (`recuperacion` / `invitacion`), `hash_token`, `expira_en`, `usado_en`, `revocado_en`, `creado_en`, `actualizado_en` | `hash_token` único · índice `(usuario_id)` · índice `(tipo, creado_en)` (cupo diario de invitaciones) · FK con `ON DELETE CASCADE` |
| `enlaces_registro` | `id`, `hash_token`, `expira_en`, `revocado_en`, `creado_en`, `actualizado_en` | `hash_token` único · índice `(creado_en DESC, id DESC)`. El estado (vigente, vencido, revocado) se deriva; no se guarda |
| `clases` | `id`, `nombre`, `descripcion`, `codigo_invitacion`, `activa`, `archivada_en` (ADMIN-01a), `maestro_id` (solo compatibilidad) | `codigo_invitacion` único (7 caracteres de un alfabeto sin I, O, 0 ni 1) · índice `(creado_en DESC, id DESC)` para la lista del admin (CLASES-02) · `archivada_en` (`timestamptz` nulo): archivar pone `activa = false` y la fecha, restaurar pone `activa = true` y `archivada_en` nulo; `CHECK clases_activa_segun_archivada` (`activa = (archivada_en IS NULL)`) · índices parciales `clases_activas_idx` `(creado_en DESC, id DESC) WHERE archivada_en IS NULL` y `clases_archivadas_idx` `(archivada_en DESC, id DESC) WHERE archivada_en IS NOT NULL`, escritos a mano en la migración (Prisma no los expresa), para la lista del admin por estado y el resumen (ADMIN-01a) · borrar definitivamente una archivada (ADMIN-01b) toma su fila `FOR UPDATE`, borra primero sus `movimientos_inscripcion` (FK `RESTRICT`) y deja que la cascada se lleve lo demás · `maestro_id` se conserva `NOT NULL` y con su índice solo por compatibilidad: el código lo escribe (el primer maestro al crear; el que queda al retirar al que estaba ahí) y nunca lo lee; se retira en una migración posterior |
| `maestros_de_clase` | `clase_id`, `maestro_id`, `creado_en` | PK `(clase_id, maestro_id)` · índice `(maestro_id, creado_en DESC, clase_id DESC)` para `GET /clases/impartidas` · FK a `clases` con `ON DELETE CASCADE` y a `usuarios` con `ON DELETE RESTRICT` (P-09) · de uno a dos maestros por clase: el tope y el mínimo se validan en `core/` dentro de la transacción que cambia la asignación, con la fila de la clase bloqueada (`UPDATE` de `actualizado_en`); solo escribe el administrador · orden de los maestros: `(creado_en, maestro_id)` (CLASES-02) |
| `categorias` | `id`, `clase_id`, `nombre`, `peso` | índice `(clase_id, creado_en, id)` · `CHECK (peso BETWEEN 1 AND 100)`; la suma de 100 y el tope de 10 se validan en `core/`, con la fila de la clase bloqueada; se guardan en bloque |
| `temas` | `id`, `clase_id`, `nombre`, `orden` | índice `(clase_id, orden, id)` · `CHECK (orden >= 0)` · hasta 30 por clase y sin nombres repetidos, validado en `core/` con la fila de la clase bloqueada |
| `inscripciones` | `clase_id`, `usuario_id`, `origen` (`codigo` / `manual`), `creado_en` | PK `(clase_id, usuario_id)` · índice `(usuario_id, creado_en DESC, clase_id DESC)` · FK con `ON DELETE CASCADE` a los dos lados |
| `movimientos_inscripcion` | `id`, `secuencia`, `clase_id`, `alumno_id`, `maestro_id`, `tipo` (`alta` / `baja`), `creado_en` | Registro de cada alta manual y cada baja efectivas, escrito en la misma transacción que la inscripción, como su último paso; unirse con código no se registra. Desde CLASES-02 registra también las altas y bajas que hace el administrador: la columna `maestro_id` guarda a quien lo hizo, maestro o administrador (`actorId` en el código; P-08 de CLASES-02). **El orden es `secuencia`** (`BIGSERIAL`, asignada en el `INSERT`: respeta el orden real de los cambios, sin empates; puede tener huecos). `creado_en` es la fecha para mostrar, no el orden (es la hora de inicio de la transacción). FK a `clases` y a `usuarios` con `ON DELETE RESTRICT`. Índices de ADMIN-01: `(clase_id, secuencia DESC)` (01b, para el borrado definitivo de la clase, que borra sus movimientos en la misma transacción: el registro muere con la clase, DH-04 a, R-11) y `(secuencia DESC)` (01e, para `GET /admin/movimientos-inscripcion`). Sin índice por alumno: la consulta no tiene filtros |
| `publicaciones` | `id`, `clase_id`, `autor_id`, `tipo` (`anuncio` / `material` / `tarea` / `foro`), `titulo`, `texto` | índice `(clase_id, creado_en DESC, id DESC)` · `CHECK publicaciones_titulo_segun_tipo`: el anuncio no lleva título; el material, la tarea y el foro sí (FORO-01) · una tarea es una publicación de tipo `tarea` (título e instrucciones aquí) con su fila 1:1 en `tareas`; el muro y "Trabajo de clase" la leen de aquí; el borrado del muro y los comentarios solo aceptan anuncios y materiales · desde CLASES-02 `autor_id` puede ser el administrador; la firma "Administración" se deriva del rol del autor al leer y no se guarda (RN-07) · el autor sale como `{ id, nombre, administracion }`: con `administracion: true`, `nombre` es "Administración"; el rol nunca sale · `tema_id` (FK a `temas`, `ON DELETE SET NULL`; un anuncio no lleva tema, `CHECK`) · índices `(clase_id, tema_id, creado_en DESC, id DESC)` y `(tema_id)` · `bloque` (`aprendizaje` / `docente`; `CHECK publicaciones_bloque_solo_material`: solo un material lo lleva; se escribe al publicar con el rol del autor y la migración `clases_03_recursos` repartió los existentes; nulo permitido solo por compatibilidad, leído con el bloque del rol del autor) · `version` (entero desde 0, `CHECK publicaciones_version_no_negativa`; precondición del `PUT` de un recurso; mover un material la sube) · índices `(clase_id, tipo, tema_id, creado_en DESC, id DESC)` y `(clase_id, bloque, tema_id, creado_en DESC, id DESC)` · editar un recurso toma su fila `FOR NO KEY UPDATE`; borrar una publicación la toma `FOR UPDATE` antes de descartar sus archivos (CLASES-03a) |
| `tareas` | `id` (= `publicaciones.id`, FK con `ON DELETE CASCADE`), `clase_id`, `categoria_id` (FK `ON DELETE NO ACTION`; nulo = "Sin categoría"), `fecha_limite`, `puntos`, `acepta_tardias` (por defecto `true`), `trabajo_id`, `requiere_adjuntos` (por defecto `true`; ENTREGAS-01), `version` (entero, desde 0; precondición del `PUT`; ENTREGAS-01) | índices `(clase_id, fecha_limite)` y `(categoria_id)` · `CHECK (puntos BETWEEN 1 AND 1000)` · `CHECK (version >= 0)` |
| `criterios_rubrica` | `id`, `tarea_id`, `criterio`, `puntos_max`, `orden` | único `(tarea_id, orden)` · `CHECK (puntos_max BETWEEN 1 AND 1000)`; editar la rúbrica reemplaza sus criterios solo si cambió (una rúbrica idéntica conserva sus ids), y nunca en una tarea con entregas calificadas (`409 TAREA_CON_CALIFICACIONES`; CALIFICACIONES-01) |
| `entregas` | `id`, `tarea_id` (FK `CASCADE`), `alumno_id` (FK `RESTRICT`), `estado` (`asignado` / `entregado` / `calificado`), `fecha_entrega`, `con_retraso`, `enlaces` (jsonb, lista de hasta 5), `version`, `calificacion` (`NUMERIC(7,2)`, de 0 a 1000) y `fecha_calificacion` (CALIFICACIONES-01) | único `(tarea_id, alumno_id)` · índice `(alumno_id)` · `CHECK`: `asignado` sin `fecha_entrega` y `entregado` con ella; `calificado` con o sin ella (sin ella cuando se calificó a quien no entregó, con la entrega cerrada; CALIFICACIONES-01); sin `fecha_entrega`, sin retraso ni enlaces; `calificacion` si y solo si está `calificado`, y `fecha_calificacion` si y solo si hay `calificacion`; `version >= 0`. Una fila por alumno y tarea, creada al primer uso (entregar, comentar o calificar). "Entregó" es tener `fecha_entrega`, no el estado. La cascada desde `tareas` solo se alcanza sin entregas `entregado` o `calificado`, o por el borrado confirmado del admin (S-06 de ENTREGAS-01) |
| `puntajes_rubrica` | `entrega_id` (FK `CASCADE`), `criterio_id` (FK `NO ACTION DEFERRABLE INITIALLY DEFERRED`, escrita a mano en la migración porque Prisma no expresa la diferibilidad. Se comprueba al confirmar, junto con su `FOR KEY SHARE` sobre el criterio: así el borrado en cascada de una tarea o una clase calificada no depende del orden de los disparadores, y un reemplazo indebido de los criterios de una tarea calificada hace fallar la transacción en lugar de borrar el desglose; Enmienda 1, M-01), `puntos` (`NUMERIC(7,2)`, de 0 a 1000), `creado_en` | PK `(entrega_id, criterio_id)` · índice `(criterio_id)` · el desglose de una calificación con rúbrica; se reemplaza al recalificar; una tarea calificada no reemplaza sus criterios (P-04) (CALIFICACIONES-01) |
| `archivos` | `id`, `clave_objeto`, `nombre`, `tipo`, `tamano`, `subido_por`, `estado` (`pendiente` / `confirmado` / `descartado`), `clase_id`, `publicacion_id`, `entrega_id` (FK `NO ACTION`; ENTREGAS-01) | `clave_objeto` único · índices `(publicacion_id)` y `(entrega_id)` · `CHECK`: un archivo está `confirmado` si y solo si tiene exactamente un contexto (`publicacion_id` o `entrega_id`); `pendiente` y `descartado`, ninguno. `clase_id` autoriza mientras el archivo está pendiente. Los adjuntos de una tarea usan `publicacion_id` (TAREAS-01); los de una entrega, `entrega_id` (ENTREGAS-01a) · `copia_de` (ADMIN-01b): UUID nulo, FK a `archivos` con `ON DELETE RESTRICT` (decisión del humano, Enmienda 6 de ADMIN-01), índice `(copia_de)`; `CHECK archivos_copia_solo_confirmado` (solo un archivo `confirmado` es copia en curso); el worker de `COPIAR_OBJETOS` lo pone en nulo al terminar (§11, punto 9) · índice `(clase_id, estado)` (ADMIN-01b, para el conteo de borrado y las copias en curso de una clase) |
| `comentarios` | `id`, `publicacion_id` (admite nulo desde ENTREGAS-01a), `entrega_id` (FK `CASCADE`; ENTREGAS-01a), `duda_id` (FK `CASCADE`; CLASES-03b), `autor_id`, `texto` | índices `(publicacion_id, creado_en, id)`, `(entrega_id, creado_en, id)` y `(duda_id, creado_en, id)` · `CHECK comentarios_un_solo_contexto`: exactamente un contexto entre `publicacion_id`, `entrega_id` y `duda_id` (CLASES-03b, mismo nombre). Al comentar, la publicación se lee `FOR SHARE` en la misma transacción; al responder una duda, la duda se lee `FOR SHARE` |
| `dudas` | `id`, `clase_id` (FK `CASCADE`), `autor_id` (FK `RESTRICT`), `texto`, `resuelta_en`, `resuelta_por` (FK `RESTRICT`), `creado_en`, `actualizado_en` | índice `(clase_id, creado_en DESC, id DESC)` · `CHECK dudas_resuelta_completa`: `resuelta_en` y `resuelta_por` juntos · sus respuestas son `comentarios` con `duda_id`, que se borran con ella · `resuelta_por` nunca sale en una respuesta · borrar una duda toma primero su fila `FOR UPDATE`, así queda en serie con una respuesta en curso (CLASES-03b) |
| `participaciones_foro` | `id`, `foro_id` (FK a `tareas`, `CASCADE`), `autor_id` (FK `RESTRICT`), `principal_id` (nulo en la principal; FK a sí misma, `CASCADE`), `texto`, `con_retraso`, `creado_en` | índices `(foro_id, principal_id, creado_en, id)`, `(principal_id, creado_en, id)` y `(foro_id, autor_id, creado_en, id)` · único parcial `participaciones_foro_una_principal (foro_id, autor_id) WHERE principal_id IS NULL`, escrito a mano en la migración. El estado, el retraso y la calificación del alumno siguen en su fila de `entregas`: la principal fija `fecha_entrega` (FORO-01) |
| `notificaciones` | `id`, `usuario_id`, `evento_id`, `tipo`, `mensaje`, `enlace`, `leida` | único `(usuario_id, evento_id)` · índice `(usuario_id, creado_en DESC)` · parcial `WHERE leida = false` |
| `clases_en_vivo` | `id`, `clase_id`, `titulo`, `fecha_inicio`, `estado`, `trabajo_id` (sin migrar; las columnas de grabación del diseño con LiveKit se quitaron: ver «Previsto (DOCS-05)») | índices `(clase_id, fecha_inicio)` y `(estado)` |
| `anuncios_login` | `id`, `titulo`, `texto`, `archivo_id`, `orden`, `activo` | índice `(activo, orden)` |
| `configuracion` | `clave`, `valor` (jsonb), `actualizado_por` | PK `clave`. Guarda, entre otros, los interruptores de avisos por correo |

`estado` de entrega: `asignado` · `entregado` · `calificado`. "Sin entregar" se deriva de `asignado` con fecha vencida.
Las tablas de pg-boss viven en su propio esquema (`pgboss`) y no se tocan a mano.

**Previsto (DOCS-04), no migrado.** Cada encargo confirma o cambia esto en su plan, con su migración compatible hacia atrás. El diagrama de arriba no cambia hasta que las tablas existan.

| Tabla o columna | Encargo | Qué se prevé |
|---|---|---|
| Exportación .xlsx | CALIFICACIONES-02 | Sin tabla. Se calcula con las consultas agregadas del gradebook y la API la devuelve en JSON (nombre y correo del alumno; nunca estado de pago ni restricción); el navegador arma el .xlsx y nada pasa por el almacén (R-01 y P-13 de DOCS-04, decisiones del humano, 2026-10-26). El .xlsx lo arma un escritor propio del frontend (`lib/xlsx.ts`), sin dependencia nueva (DH-01 de CALIFICACIONES-02); la ruta pagina por ventanas de hasta 100 × 100 (DH-02). Nada fuera de los proveedores aprobados |
| Exámenes | EXAMENES | Sin modelo: lo fija el plan de EXAMENES, con el SQL a la vista antes de la migración (requisitos en PRD §4.8). Sin catálogos de materias ni de ciclos: el colegio respondió en el segundo cuestionario que "clase" y "materia" son lo mismo (DOCS-08, D-36), así que los bancos de preguntas son de la clase y de cada maestro; D-31 sigue sin implementarse |
| Previsto (DOCS-05) | ENVIVO | Borrador de la investigación (§4.5 y §4.7); lo decide ENVIVO |
| `sesiones_en_vivo` | ENVIVO | `clase_id` opcional, nulo en una sala del administrador; quién la creó, título, inicio y fin programados, `meeting_id` propio y no adivinable, estado |
| `grabaciones` | ENVIVO | El archivo, la sesión de origen, fecha de grabación, duración y tamaño |
| `grabaciones_de_clase` | ENVIVO | Qué clases muestran cada grabación; se escribe al procesar `GRABACION_LISTA` para la clase de origen y sus vinculadas en la misma transacción |
| Vínculo entre clases | ENVIVO | La clase que recibe y la de origen |
| Invitados de una sala del administrador | ENVIVO | Por definir (PRD, pregunta 19) |

### Reglas de acceso a datos
- **Prisma solo dentro de `adapters/db`.**
- **Sin consultas N+1:** nunca una consulta dentro de un ciclo.
- **Toda consulta filtra por una columna indexada y toda lista se pagina.** Una consulta que no encaje en un índice existente exige proponer el índice en el plan.
- **SQL crudo solo con parámetros.** Nunca se concatena entrada del usuario. La única excepción de texto no literal es el SQL de pg-boss que ejecuta `ejecutorSqlDe`; sus datos también viajan como parámetros.
- **Escrituras compuestas en transacción**, incluido el encolado del evento.
- **Protocolo de bloqueo por usuario.** Crear o rotar una sesión bloquea antes la fila del usuario con `FOR SHARE`. Revocar sesiones en bloque, cambiar la contraseña o escribir `tokens_cuenta` la bloquea antes con `FOR NO KEY UPDATE`. Así esas transacciones quedan en serie sin deadlocks, y una revocación siempre ve las sesiones creadas antes que ella. El login solo crea la sesión si el hash que verificó sigue vigente bajo el bloqueo (AUTH-02, Enmienda 2).
- **Transacción que expira (`P2028`).** Toda transacción interactiva se abre con `enTransaccion` (`adapters/db/cliente.ts`), el único `$transaction` de `backend/src`. Si expira esperando un bloqueo (pasa su límite de 5 s) o no obtiene una conexión a tiempo, Prisma la revierte y `enTransaccion` lanza `503 SERVICIO_OCUPADO` ("El servicio está ocupado en este momento. Inténtalo de nuevo en unos segundos."), nunca `500`: nada se escribió ni se encoló. El envoltorio de errores lo registra en `warn` con el error original. La espera no se acota con `lock_timeout` (CHORE-02).
- **Lecturas en una sola instantánea.** Sin la vista previa `relationJoins`, Prisma resuelve cada relación anidada con otra sentencia; en READ COMMITTED cada una ve su propia instantánea, y un borrado confirmado entre dos deja una respuesta incompleta (una clase sin maestros, una fila sin su clase). Lo mismo pasa con la paginación por cursor: con el `cursor` de Prisma, si la fila del cursor se borra entre su comprobación y la página, la página sale vacía aunque queden filas detrás. Las lecturas cuya respuesta exige una relación obligatoria o una cardinalidad mínima, y las que comprueban el cursor antes de leer la página, corren con `enTransaccion(…, { instantaneaUnica: true })`: REPEATABLE READ, sentencias en serie, sin escrituras dentro. Una transacción de solo lectura en ese nivel no falla por serialización ni toma bloqueos; ocupa una conexión mientras lee y, con el pool lleno, responde `503 SERVICIO_OCUPADO`. Las lecturas cuya relación apunta a `usuarios` quedan fuera porque no hay bajas físicas de usuarios. Inventario y motivos en `docs/trabajo/FIX-CLASES-lista-de-clases-del-admin/plan.md`, §D-3 (FIX-CLASES).
- **Altas en lote** (invitación masiva): una transacción con el bloqueo consultivo de invitaciones (`pg_advisory_xact_lock`, tomado con `$executeRaw`) y, después de él, el conteo del cupo; `createMany` con `skipDuplicates`, la relectura por id de lo insertado y un solo `insert` de pg-boss con la conexión de la transacción. Ninguna consulta por línea y ningún `P2002` atrapado.
- **Promedios, gradebook, alumnos en riesgo y KPIs se calculan con consultas agregadas**, no se guardan. El gradebook lee en una sola instantánea, con dos `GROUP BY` sobre toda la clase: lo calificado por alumno y categoría, y las vencidas sin entregar por alumno. "Mis calificaciones" lee con uno: lo calificado del alumno por categoría, por `entregas_alumno_id_idx`. Los dos aplican las mismas funciones de `core/calificaciones/` sobre la misma suma, así que el porcentaje de un alumno es el mismo en las dos vistas (CALIFICACIONES-01).
- Búsqueda de alumnos: `LIKE '%término%'` sobre `nombre_busqueda`, con `%`, `_` y `\` escapados; índice GIN `gin_trgm_ops`. El término mide de 3 a 120 caracteres **ya normalizados** (con un tope de 1000 en crudo); la normalización está definida una sola vez en `shared/` (`normalizarTerminoDeBusqueda`) y equivale a la que aplica `core/` a `nombre_busqueda` al escribir. Hasta 20 resultados con indicador de "hay más". El correo de cada resultado sale enmascarado desde el backend (`core/`); el completo solo en el roster de la clase (sus maestros y el administrador) y en "Personas" del alumno inscrito y de los maestros de la clase. Frontend: espera de 300 ms. El buscador de maestros del administrador (`GET /admin/maestros/candidatos`, CLASES-02) usa la misma normalización, el mismo índice y los mismos límites, solo sobre maestros activos, y muestra el correo completo (solo lo ve el administrador).
- **Paginación por cursor:** el cursor es el id de la última fila de la página anterior. Con cursor, la consulta lee primero esa fila por su llave, filtrada por el dueño de la lista (el alumno, el maestro, la clase o la publicación). Si no existe (se borró, es ajena o nunca existió), responde `400 VALIDACION` "cursor: no es válido", igual en los tres casos, sin revelar cuál es. La interfaz lo explica con un texto que dice qué pasó y cómo recuperar la lista (CLASES-a, T-18; CLASES-c, T-29 y T-34).
- Todo cambio de esquema es una migración de Prisma versionada y compatible hacia atrás.

## 15. Capacidad

Supuesto de diseño: 2,000 usuarios simultáneos, ~450 req/s. **El Droplet experimental no está dimensionado para eso, ni hace falta:** la arquitectura sí lo está, y el servidor se redimensiona cuando el uso lo pida.

| Componente | Peor caso | Con el Droplet de 4 vCPU / 8 GB | Estado |
|---|---|---|---|
| Cloudflare (Pages, proxy) | Todo el tráfico del frontend | Sin límite práctico | Sobrado |
| API Fastify | ~450 req/s | Varios miles de req/s en consultas simples | Holgado |
| PostgreSQL | ~1,500 consultas/s, casi todas lecturas por índice | Holgado con un pool de 20–30 conexiones | Bien |
| Login (argon2id) | ~35 logins/s en ráfaga | Costoso a propósito: ~50–100 ms de CPU cada uno | Vigilar; el límite de intentos protege |
| Worker | Ráfagas de cientos de notificaciones y, si se activan, de correos | Inserciones por lote; correos limitados por el ritmo del proveedor | Sobrado; los correos masivos pueden tardar minutos |
| R2 | Cientos de subidas cerca de una fecha límite | No pasa por nuestro servidor | Sobrado |
| Proveedor alojado de BigBlueButton | 200 alumnos en un día pesado, en aulas de 40 o menos, más hasta 16 maestros y el administrador; el pico a la vez está sin confirmar | Limitado por el plan contratado (personas y salas a la vez; los proveedores consultados limitan cada sesión a 100 o 150) | **Cuello de botella: depende de presupuesto**; el plan se elige por el pico |

Escalado, en este orden y solo si las métricas lo piden: redimensionar el Droplet → PostgreSQL a su propia máquina o servicio gestionado → segunda instancia de la API (no guarda estado).

## 16. Seguridad

**Aplicación**
- Validación de toda entrada con zod en el borde del handler.
- `@fastify/helmet`, CORS de origen exacto con credenciales, límite de peticiones global y más estricto en `/auth/*`.
- Cookies `HttpOnly`, `Secure`, `SameSite=Strict`; el token de acceso solo en memoria.
- URLs prefirmadas de 5 minutos. La de subida no fija el tipo ni el tamaño (R2 no admite `POST` con política): antes de confirmar, la API compara el objeto real con lo declarado (`statObject`); la descarga fuerza el tipo declarado y `attachment`; y solo el maestro dueño sube. Un objeto reescrito mientras la URL sigue vigente es un riesgo residual aceptado (CLASES-01, R-03), que se vigila en DEPLOY. Buckets privados salvo `campus-publico`.
- Los enlaces de recuperación e invitación son de un solo uso, caducan y se guardan solo como hash. Las respuestas de `/auth/recuperar` no revelan si un correo existe.
- Las contraseñas temporales se muestran una sola vez, se guardan solo como hash y obligan al cambio inmediato.
- Clases en vivo (previsto, ENVIVO): las llamadas a la API de BigBlueButton llevan `checksum` con SHA-256 o superior; el aviso de grabación lista verifica su firma (JWT HS256 con el secreto compartido); el de sesión terminada lleva un token no adivinable y va por HTTPS. El enlace de entrada se puede reenviar: la mitigación la decide ENVIVO.
- Secretos solo en `.env` del servidor (permisos `600`) y en los secretos del repositorio para CI.
- Logs sin contraseñas, tokens ni datos de pago.

**Servidor**
- SSH solo con llave; sin contraseña y sin `root` directo.
- Cortafuegos de DigitalOcean y `ufw`: 80 y 443 **solo desde los rangos de Cloudflare**, y SSH.
- PostgreSQL nunca expuesto a internet: solo red interna de Docker.
- `fail2ban` y actualizaciones de seguridad automáticas.
- Imágenes de contenedor con versión fijada y revisión mensual.

## 17. Operación

| Tema | Mínimo aceptable |
|---|---|
| **Respaldos** | `pg_dump` diario, cifrado, hacia `campus-respaldos` en R2 (otro proveedor que el del servidor). Retención: 7 diarios, 4 semanales, 6 mensuales. Además, respaldos semanales del Droplet |
| **Prueba de restauración** | Una restauración completa en otra máquina antes de abrir a alumnos, y después cada trimestre |
| **Archivos** | R2 replica internamente. En esta fase no se respaldan aparte; riesgo aceptado y documentado |
| **Monitoreo** | Verificación de disponibilidad sobre `/salud` y alertas de CPU, memoria y disco al 80 %, con aviso al responsable. Alerta de gasto en DigitalOcean y en Cloudflare |
| **Logs** | pino en JSON con `requestId` y `userId`; rotación de Docker (50 MB × 5). Retención de 14 días. Las líneas de cada petición registran la ruta sin la cadena de consulta: `serializers.req` de `config/logger.ts` devuelve los campos del serializador por omisión de Fastify con la `url` cortada en el primer `?`, en todas las peticiones (ADMIN-01e, M-09). Así un filtro de estado de pago, la posición de un cursor o un correo escrito en un buscador no quedan en el log |
| **Actualizaciones** | Parches del sistema automáticos; PostgreSQL y dependencias, revisión mensual |
| **Documentación** | `docs/OPERACION.md`: cuentas y a nombre de quién, accesos, secretos, cómo desplegar, cómo restaurar, cómo revocar un acceso, cómo restablecer la contraseña del administrador |

## 18. Despliegue

**Frontend:** Cloudflare Pages despliega solo en cada push a la rama principal; cada rama obtiene su URL de vista previa.

**Backend:**
1. GitHub Actions ejecuta `lint`, `test` y `build` en cada *pull request*.
2. Al fusionar, construye la imagen y la publica en el registro de contenedores de GitHub.
3. En el Droplet, con aprobación humana: `docker compose pull` → `npx prisma migrate deploy` → `docker compose up -d`.
   Pendiente para el encargo de despliegue, con Prisma 7: `migrate deploy` necesita, en la imagen o en un contenedor de migración aparte, `backend/prisma.config.ts`, `backend/prisma/schema.prisma`, `backend/prisma/migrations/` y el CLI `prisma` (hoy devDependency); `DATABASE_URL` llega del entorno (`prisma.config.ts` solo carga `.env` si existe). `prisma generate` en la etapa de build también exige una `DATABASE_URL`, aunque no se conecte, porque `env()` de `prisma/config` se evalúa al cargar el archivo: basta un valor de relleno sin secreto. Y `package-lock.json` no marca el CLI como `dev`: `node_modules/prisma` figura como `peer` (además de `devOptional`) por el par opcional `prisma *` que declara `@prisma/client`, y sus dependencias (`mysql2`, `postgres`, `@prisma/dev`, `@prisma/studio-core`) solo como `devOptional`; el encargo de despliegue debe comprobar con un `npm ci` real qué instala `--omit=dev` en la imagen y cómo aislar el CLI (imagen de build o contenedor de migración aparte).
4. Verificación: `/salud` y una prueba de humo del login. En el encargo DEPLOY, además, dos verificaciones de punta a punta con servicios reales: un correo de recuperación de contraseña que llegue a la bandeja de entrada (D-26), y una grabación completa de una clase en vivo que llegue a nuestro almacenamiento por el aviso de grabación lista y aparezca en la lista del alumno (D-33).
5. Reversión: etiqueta anterior de la imagen. **Las migraciones se escriben compatibles hacia atrás** (agregar antes de quitar), porque el frontend y el backend se despliegan por separado y pueden convivir versiones distintas unos minutos.

### Requisitos previos a abrir la plataforma
Los trae el encargo DEPLOY antes de abrir la plataforma a alumnos. Entre paréntesis, el encargo donde se decidió cada uno (carpetas en `docs/trabajo/`).

- `trustProxy` en Fastify: sin él, la llave del límite de intentos de login es la IP de Caddy más el correo, y cualquiera podría bloquear el acceso de otra cuenta (AUTH-01).
- `NODE_ENV=production` obligatorio: activa `Secure` en la cookie de refresco y la guarda que rechaza el `JWT_SECRET` de ejemplo (AUTH-01).
- Límite de tasa en `/auth/*` y global, registrado con `hook: "preHandler"` para no chocar con la guarda de rutas (AUTH-01).
- Tope de memoria del almacén de intentos de login (AUTH-01).
- CORS con credenciales y `OPTIONS *` en `rutas-publicas.ts`; orden de los plugins transversales frente a `registrarMiddleware`; `@fastify/helmet` (AUTH-01).
- `seed:admin` ejecutable desde `dist/` (AUTH-01).
- Imagen o contenedor de migración con `prisma.config.ts`, `prisma/` y el CLI; `DATABASE_URL` de relleno para `prisma generate` en el build; comprobar con un `npm ci` real qué instala `--omit=dev` (paso 3 de esta sección; DOCS-01, CHORE-01).
- CI con Docker para Testcontainers; en el CI, Ryuk también publica su puerto en todas las interfaces (CHORE-01).
- Para salir a producción con clases en vivo: la cuenta del proveedor de BigBlueButton contratada a nombre del colegio (el gasto, pendiente de aprobación del cliente), su URL y su secreto en el `.env` del servidor, y el aviso de grabación lista conectado a la URL pública de la API (hasta entonces, sondeo) (DOCS-05, D-33).
- Verificación de punta a punta con servicios reales: un correo de recuperación de contraseña que llegue a la bandeja de entrada (DOCS-02a, D-26).
- Verificación de punta a punta con servicios reales: una grabación completa de una clase en vivo que llegue a nuestro almacenamiento y aparezca en la lista del alumno (DOCS-05, D-33).
- Worker en `prod` con `RESEND_API_KEY`, `CORREO_REMITENTE` de un dominio verificado en Resend (el worker rechaza en `production` el remitente de ejemplo `@campus.local`) y `URL_PUBLICA_FRONTEND` con `https://` (AUTH-02).
- Archivos de entorno separados para la API y el worker: son la misma imagen, y solo el worker debe recibir `RESEND_API_KEY` y las variables de correo (mínimo privilegio) (AUTH-02).
- La API y el worker necesitan PostgreSQL para arrancar (pg-boss): sus servicios de Compose llevan `depends_on: postgres: condition: service_healthy` (el `healthcheck` de `postgres` ya existe en `infra/docker-compose.yml`) (AUTH-02).
- El usuario de la base puede crear el esquema `pgboss` (AUTH-02).
- Alerta sobre el evento de log `correo_de_cuenta_fallido` (AUTH-02).
- El límite de tasa de `/auth/*` cubre también `POST /auth/recuperar`, que por petición es más barato que el login (sin argon2) y encola un trabajo por solicitud; con `trustProxy`, la llave de su límite propio (IP + correo) también deja de ser la IP de Caddy (AUTH-02).
- Retención de las colas de correos de cuenta: 1 día (`retentionSeconds` y `deleteAfterSeconds` en `adapters/queue/colas.ts`); cambiar la política de una cola que ya existe en la base exige `updateQueue` (AUTH-02).
- Una sola instancia del worker: el tope de recuperaciones por cuenta y el consumo con `batchSize: 1` lo suponen, igual que los límites en memoria de la API (AUTH-02).
- El límite de tasa del borde cubre también `POST /auth/registro-maestro` y `POST /auth/invitacion` (AUTH-03).
- Desplegar el backend antes que el frontend cuando un encargo cambia un cuerpo de petición (AUTH-03: `cambiar-contrasena` y `establecer-contrasena`). Para el volumen de correo en producción, ver el pendiente de DEPLOY en `docs/ESTADO.md` ("Evaluar plan de pago de Resend") (AUTH-03).

### Migración a un servidor propio
1. Instalar Docker en el servidor del colegio y clonar el repositorio.
2. Restaurar el último respaldo de PostgreSQL.
3. Copiar el `.env`.
4. Apuntar `api.<dominio>` a la nueva IP en Cloudflare.
5. Archivos: se quedan en R2, o se sincronizan a un MinIO local y se cambian tres variables.
6. Frontend: se queda en Pages, o lo sirve Caddy desde el mismo servidor.
7. Clases en vivo: se quedan con el proveedor alojado, o se apunta a un servidor de BigBlueButton propio cambiando la URL y el secreto; ese servidor es dedicado y no comparte máquina con la API (`docs/trabajo/ENVIVO-investigacion-bigbluebutton.md`, §6).

## 19. Riesgos técnicos

1. **Correos no verificados.** Un alumno que escribió mal su correo no recibirá el enlace de recuperación; para eso existe el respaldo del Administrador. Con los avisos por correo apagados, un aviso solo se ve si el usuario entra a la plataforma.
1b. **Entregabilidad:** depende de que SPF, DKIM y DMARC estén bien configurados en el dominio del colegio.
2. **Operación propia del Droplet:** respaldos, disco y parches.
3. **Clases en vivo:** proveedor alojado sin probar (prueba piloto antes de contratar), con ubicación de servidores y latencia sin verificar; alumnos en celular sin app nativa; enlaces de entrada que se pueden reenviar; y la copia de las grabaciones a nuestro almacenamiento, que depende de que el proveedor entregue el video por API.
4. **Autenticación propia:** más superficie de error que un servicio administrado. Mitigación: diseño de la sección 6 sin atajos y pruebas adversarias en cada cambio.
5. **Un solo servidor = un solo punto de falla.** Aceptable con respaldos probados.
6. **Frontend y backend desplegados por separado:** versiones desalineadas por minutos. Mitigación: cambios de API compatibles hacia atrás.
7. **Autorización:** un endpoint que olvide el middleware filtra datos.
8. **Cálculo de calificaciones:** casos borde.
9. **Trabajos diferidos desincronizados** al editar fechas.
10. **Distribución de MinIO en desarrollo.** MinIO comunitario dejó de distribuirse por Docker Hub: `minio/minio` y `minio/mc` niegan la descarga incluso de etiquetas existentes. En `dev` se usan `quay.io/minio/minio:RELEASE.2025-09-07T16-13-09Z` y `quay.io/minio/mc:RELEASE.2025-08-13T08-35-41Z`, imágenes sin mantenimiento; `quay.io` es solo el registro de descarga de una herramienta local, no un proveedor del proyecto. Mitigación: el almacén de desarrollo es reemplazable por cualquier otro compatible con S3 cambiando `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY` y `STORAGE_SECRET_KEY`; `prod` usa R2 y no depende de estas imágenes.
11. **Exámenes en línea (EXAMENES; DOCS-06).** Las medidas (cámara encendida para empezar, con la imagen solo en el dispositivo del alumno; salidas de la pantalla del examen con una advertencia y el cierre del intento a la segunda; bloqueo de copiar y pegar) actúan sobre lo que el navegador informa: no impiden capturas de pantalla, otro dispositivo u otra persona; no detectan otra ventana encima mientras la página siga visible; al salir no distinguen una recarga de un cierre de pestaña (al volver, el navegador informa si fue una recarga en la misma pestaña; por comprobar en EXAMENES), ni bloquear el teléfono de cambiar de aplicación o de una llamada, y el colegio respondió (DOCS-07): la recarga no cuenta como salida, el cierre identificado sí, una señal ambigua se registra para revisión sin penalizar y, en un teléfono, una llamada o un bloqueo que oculte el examen puede contar; qué distingue cada navegador solo se comprueba en los navegadores admitidos (PRD RNF-14), y pasar a otra pestaña del mismo navegador cuenta como salida (confirmado de forma expresa por el colegio en DOCS-08); en un teléfono, el aviso de una salida puede no llegar al servidor hasta que el alumno vuelve; y se saltan con las herramientas del navegador. La cámara solo funciona con HTTPS (o en la dirección local en desarrollo), y no se transmite ni se guarda video. No se usa ningún servicio externo de supervisión. Lo que sí garantiza el servidor: el cierre común, una sola entrega definitiva, el rechazo de cambios después del cierre, las claves fuera del navegador y el acceso por inscripción y habilitación. El riesgo es de expectativas y de falsos positivos (en un teléfono, una llamada puede contar como salida): se explica en el aviso inicial y el remedio es otro intento (PRD RF-83). Detalle en `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md`, sección 3.

## 20. Registro de decisiones

| # | Decisión | Alternativa descartada | Motivo |
|---|---|---|---|
| D-01 | **Sin AWS; proveedores aprobados y reemplazables por configuración** | Arquitectura serverless en AWS (v1) · todo autoalojado (v2) | Decisión del proyecto; fase experimental con costo mínimo y migración fácil |
| D-02 | Autenticación propia (argon2id + JWT + refresco rotativo) | Keycloak · servicios de identidad | Un método de acceso y tres roles no justifican más |
| D-03 | Sin verificación de correo al registrarse | Código por correo | Decisión de producto |
| D-04 | Maestros dados de alta por el admin: por invitación individual o masiva, o con un **enlace de registro** que genera el admin (vigencia configurable, 7 días por defecto; revocable; guardado solo como hash; el admin ve quién se registró con cada enlace). Actualizada el 2026-09-26 por decisión del humano; el enlace y la invitación masiva se implementan en AUTH-03 | Registro público abierto | Sin verificación, el registro abierto de maestros es un riesgo. El enlace del admin acota quién se registra y por cuánto tiempo, y es revocable y auditable, así que los maestros ya no dependen solo del alta manual |
| D-05 | PostgreSQL + Prisma | MySQL · MongoDB | Datos muy relacionales; agregados y búsqueda resueltos en la base |
| D-06 | Monolito modular con Fastify | Microservicios · NestJS · Express | Una sola unidad que desplegar y depurar |
| D-07 | pg-boss | Redis + BullMQ | La cola vive en PostgreSQL: transaccional y un servicio menos |
| D-08 | **Correo con Resend por API HTTPS.** Correos de cuenta siempre activos; avisos por correo construidos y apagados por defecto | SNS · SMTP del colegio · sin correo | El colegio solo usa Gmail y DigitalOcean bloquea SMTP; una API con dominio propio resuelve ambas cosas. Sin correo, recuperar contraseñas y dar de alta maestros dependía por completo del Administrador |
| D-09 | Archivos en Cloudflare R2 con URLs prefirmadas; MinIO en desarrollo | MinIO en el servidor · Spaces | Pago por GB, descargas sin costo, nada que operar; mismo protocolo que MinIO |
| D-10 | **Sustituida por D-33 (DOCS-05, 2026-11-11).** LiveKit Cloud | LiveKit autoalojado | Evita operar un servidor de video; la migración es de configuración |
| D-11 | Caddy | Nginx + certbot | Configuración mínima |
| D-12 | Docker Compose | Kubernetes · plataformas gestionadas | Idéntico en local, en el Droplet y en un servidor propio |
| D-13 | React + Vite (SPA) | Next.js | Sin SEO ni SSR que justificar |
| D-14 | Sondeo de notificaciones | WebSockets · SSE | Simplicidad |
| D-15 | Rol, restricción y banderas leídos por petición | Datos en el token | Efecto inmediato |
| D-16 | Agregados por consulta | Contadores precalculados | SQL los resuelve |
| D-17 | Capas `core` / `adapters` / `handlers` | Librerías en cualquier parte | Portabilidad y capacidad de prueba |
| D-18 | shadcn/ui reestilizado | Componentes a mano · shadcn por defecto | Accesibilidad sin aspecto genérico |
| D-19 | Solo modo claro en el piloto | Claro y oscuro | Mitad de trabajo de diseño |
| D-20 | Droplet pequeño de DigitalOcean, redimensionable | Equipo en el colegio · Vultr · Hetzner · Railway | Costo fijo bajo, documentación, y es un servidor Linux estándar: migrar es restaurar un respaldo |
| D-21 | Frontend en Cloudflare Pages y DNS en Cloudflare | Servido por Caddy · Vercel | Gratuito, despliegue automático con vistas previas, protección delante del servidor |
| D-22 | Restablecimiento por el Administrador con contraseña temporal de un solo uso, como **respaldo** | Único camino · no tenerlo | Los correos no se verifican al registrarse, así que habrá direcciones mal escritas |
| D-23 | Imágenes de MinIO para `dev` desde `quay.io`, con etiqueta fija; `quay.io` no cuenta como proveedor del proyecto | MinIO desde Docker Hub (ya no disponible) · otro almacén S3 local | Docker Hub niega la descarga de `minio/minio` y `minio/mc`; es solo el registro de una herramienta local y el almacén de `dev` sigue siendo reemplazable por configuración. Decisión escrita del humano en INFRA-01 |
| D-24 | Prisma 7 con generador `prisma-client`, `@prisma/adapter-pg` y `pg`; cliente generado en `adapters/db/generated/`, no versionado | Prisma 6 con `prisma-client-js` y motor de consultas nativo | Última línea estable; sin motor nativo en la API ni en el worker, el adaptador habla con PostgreSQL a través de `pg`. Decidido en BACK-01 y aplicado en BACK-02 |
| D-25 | Pruebas de integración contra un PostgreSQL desechable por corrida con Testcontainers (imagen fijada de `infra/`, `migrate deploy` al iniciar, un administrador sembrado con `seed:admin`); la imagen `testcontainers/ryuk` de Docker Hub es una herramienta local y no cuenta como proveedor | PostgreSQL de `infra/` (`campus_dev`) · un contenedor por archivo | Las pruebas escribían en la base de desarrollo; un contenedor por corrida aísla los datos sin multiplicar el tiempo de la suite. Acordado en M-05 de AUTH-01 y aplicado en CHORE-01 |
| D-26 | **Sustituida por D-33 (DOCS-05, 2026-11-11) en lo de clases en vivo; sigue vigente la verificación del correo de recuperación en DEPLOY.** Clases en vivo en `dev` con el LiveKit local de `infra/`; LiveKit Cloud se conecta en el encargo DEPLOY por configuración (URL, llaves, destino de grabaciones, URL pública del webhook). Las grabaciones no se prueban de punta a punta en `dev`: su código se prueba con dobles y el botón de grabar va detrás de un interruptor de configuración, desactivado en `dev` ("Grabación disponible solo en el servidor"). DEPLOY verifica con servicios reales un correo de recuperación en la bandeja de entrada y una grabación completa en R2 y en la lista del alumno | Un proyecto de LiveKit Cloud para `dev` · probar grabaciones de punta a punta desde `dev` | El LiveKit local ya corre en `infra/` sin cuentas externas; Egress hacia R2 y el webhook necesitan servicios reales y una URL pública que solo existen al desplegar |
| D-27 | Token de enlace de cuenta derivado de su id con HMAC (clave HKDF de `JWT_SECRET`); la cola solo lleva el id | Token aleatorio dentro de los datos del trabajo | El token no queda en claro en `pgboss.job` ni en los respaldos (regla 13) y los reintentos reenvían el mismo enlace. El id del token no es secreto (sale en los logs como `trabajoId`): la seguridad descansa en la clave, y filtrar `JWT_SECRET` ya es un compromiso total. Decidido en AUTH-02 |
| D-28 | **Dirección visual D3, "Vidrio líquido con fondo flotante":** paneles de vidrio translúcido sobre un fondo claro con tres orbes de color en movimiento lento, con reglas de legibilidad (el texto siempre sobre vidrio o sólido, opacidad mínima del 60 %, AA contra el peor caso), de movimiento (solo `transform`, quietos con `prefers-reduced-motion` y respaldo sólido sin `backdrop-filter`) y de alcance (orbes en movimiento solo en el login y en el inicio de estudiante y maestro; sin vidrio en pantallas densas). Sistema completo en `docs/DESIGN.md`; referencia en `docs/design/referencia-direccion-d3.png`. Decisión del humano del 2026-09-27; reemplaza a la dirección C del 2026-09-26 | A · B · C (papel crema, tinta y superficies planas con bordes, sin sombras en la página; captura en `docs/design/referencia-direccion-c.png`) · D · D2 | Decisión del humano. De C se conservan el azul real como acción principal (nunca tinta), la tinta del texto, el verde pino, las tipografías, el borde tinta de los campos y el tono. Las direcciones A, B, D y D2 no están descritas en el repositorio |
| D-29 | **Clases administradas y de uno a dos maestros.** Solo el administrador crea clases, edita su nombre y descripción y asigna de uno a dos maestros (`maestros_de_clase`), que cambia en cualquier momento; inscriben el administrador y los maestros, y el código de invitación se conserva. Regla general de autoría: cada autor borra solo lo suyo, un maestro nunca borra ni edita lo del administrador, y el administrador borra cualquier publicación o comentario; lo suyo se firma "Administración" sin nombre de persona. El administrador alcanza cualquier clase, incluido su muro. Decisión del humano del 2026-10-02; se implementa en CLASES-02 | Un solo maestro dueño que crea sus clases (modelo de CLASES-01) · co-docencia sin tope | La institución controla el catálogo de clases y quién las imparte; dos maestros cubren la co-docencia real sin complicar la autorización; la autoría con el administrador por encima evita que un maestro borre comunicados institucionales |
| D-30 | **Cambio de alcance antes de ADMIN (DOCS-04).** La clase se organiza en siete secciones (Avisos, Actividades de aprendizaje, Foro, Recursos, Dudas, Personas, Calificaciones); "actividad" es lo que se califica (tarea, foro y, por confirmar, examen), y el foro se plantea, se califica y pondera como una tarea; recursos en dos bloques con la autoría vigente; dudas como hilo abierto de la clase; exportar las calificaciones a .xlsx, sin servicio externo; archivar, restaurar, borrar y duplicar clases, solo el administrador. Exámenes (EXAMENES-01 y EXAMENES-02) registrados en el hito 3, pendientes por confirmar. ENVIVO sin cambios. Decisión del humano del 2026-10-26, con el cliente: el alcance y el orden de los encargos (`docs/ESTADO.md`, 2b). Requisitos RF-60 a RF-74 y RN-08 a RN-11 del PRD; preguntas abiertas en `docs/trabajo/DOCS-04-nuevos-requisitos/plan.md`. **Previsión del arquitecto, no decidida:** que el foro reutilice la fila de `tareas` y la de `entregas` (§14; a decidir en el plan de FORO-01, que también pesa la alternativa de una tabla aparte). **Exportación, decidida por el humano el 2026-10-26 (R-01 y P-13 de DOCS-04):** la API devuelve JSON y el navegador arma el .xlsx (§11 punto 8), con nombre y correo del alumno y nunca estado de pago ni restricción; el .xlsx lo arma `frontend/src/lib/xlsx.ts`, sin dependencia nueva (DH-01 de CALIFICACIONES-02, decisión del humano) | Seguir con ADMIN tal como estaba · exportar con un servicio externo | Decisión de producto. Un servicio externo para la exportación rompería la regla de proveedores. La previsión de reutilizar `tareas` y `entregas` para el foro busca una sola forma de calificar, ponderar y calcular el riesgo; es del arquitecto y la confirma FORO-01 |
| D-31 | **Concepto "Materia", anotado como alternativa futura a duplicar; no se implementa.** Una materia sería un molde administrado por el administrador (nombre, descripción, recursos de aprendizaje, temas y, si se decide, categorías) del que nacen las clases (grupos) de cada periodo; cambiar el molde podría alcanzar a sus grupos. Hoy se duplica una clase (RF-71, ADMIN-01), que copia lo mismo una sola vez y deja las dos independientes. Pedido por el humano el 2026-10-26 (DOCS-04) | Implementar "Materia" ya, en lugar de duplicar | Duplicar resuelve el caso del cliente con una tabla menos y sin la pregunta de cómo se propagan los cambios del molde. Si el colegio repite las mismas materias cada periodo y mantener copias se vuelve costoso, se planea "Materia" como encargo propio (tabla `materias`, `clases.materia_id`, recursos del molde y su propagación) |
| D-32 | **Duplicar una clase con archivos: objetos propios, copiados del lado del almacén** (DH-03 a de ADMIN-01: la recomendada, cerrada por el manager con el plan que aprobó el humano el 2026-11-04). La copia tiene sus propias filas de `archivos` y sus propios objetos (`materiales/{claseNueva}/{archivoNuevo}`); `archivos.copia_de` marca la copia en curso y el worker de `COPIAR_OBJETOS` copia con `copyObject`, sin pasar por Node. Mientras dura, la descarga responde `409 ARCHIVO_EN_COPIA` y ninguna de las dos clases se borra; la cola de fallidos descarta las copias que nunca terminan | Copiar los recursos sin sus archivos · compartir objetos con un conteo de referencias | Con objetos propios, borrar una de las dos clases nunca rompe la otra (§11, punto 8 de DOCS-04); el conteo de referencias suma estado y una limpieza que sepa contar. Copiar del lado del almacén cumple "los archivos nunca pasan por Node" |
| D-33 | **Clases en vivo con BigBlueButton por su API, con un proveedor alojado** (decisión del humano con el cliente, 2026-11-11; DOCS-05). Sustituye a D-10 y, en lo de clases en vivo, a D-26 (la verificación del correo de recuperación en DEPLOY sigue en D-26). La API crea las salas y firma la entrada de cada persona; el aula, el chat y la pizarra son de BigBlueButton. Decisiones del humano y del dueño del mismo día: las grabaciones se copian a nuestro almacenamiento y quedan ligadas a su clase; un video es un solo archivo que las clases vinculadas muestran por referencia y reciben en cuanto está listo; nada se borra automáticamente y solo el administrador borra grabaciones. En `dev`, el plan gratuito del proveedor; el aviso de grabación lista espera a DEPLOY y, mientras tanto, las grabaciones se recuperan por sondeo. El proveedor concreto está por contratar (candidato sin verificar); las preguntas abiertas, en el PRD (18 a 22) y en `docs/trabajo/ENVIVO-investigacion-bigbluebutton.md` | Zoom Pro (queda como alternativa registrada, si la prueba piloto sale mal o el colegio prefiere no depender de un proveedor chico; sería otra implementación del adaptador) · LiveKit Cloud o autoalojado (D-10) · BigBlueButton en un servidor propio desde ya | Aula completa que maestros y alumnos ya conocen; las salas del administrador son una llamada a la API, sin licencia; la identidad la firma el backend, así que la asistencia es confiable; cambiar de proveedor o pasar a un servidor propio es cambiar dos variables. LiveKit obligaba a construir el aula. La referencia en lugar de la copia (distinto de D-32) es lo que pidió el dueño para que la clase vinculada no se quede sin sus grabaciones |
| D-34 | **Exámenes: requisitos del colegio (DOCS-06; decisión del humano, 2026-12-10).** El colegio entregó el requisito de exámenes el 2026-12-10 y pausó lo que resta de ENVIVO para hacerlo antes de DEPLOY (`docs/ESTADO.md`, 2b), en un solo encargo, EXAMENES. Banco de preguntas por maestro, organizado por materia y parcial; cada maestro prepara con su banco, y los dos maestros de la clase ven y califican todos sus exámenes; el Administrador, además de leer, califica exámenes, autoriza otros intentos y elige el que cuenta (excepción a S-01); examen con versión congelada al publicar, sorteo único para la clase y orden aleatorio por alumno si se elige; ventana con un cierre común que calcula el servidor; la cámara solo en el dispositivo, salidas con una advertencia y cierre del intento a la segunda, y copiar y pegar bloqueados; guardado automático, trabajo sin conexión y una sola entrega definitiva. Sustituye, en exámenes, el "pendiente por confirmar" de D-30. Requisitos en PRD §4.8 (RF-72 a RF-74 y RF-78 a RF-91) y RN-11, RN-13 y RN-14; decisiones y preguntas al colegio en `docs/trabajo/DOCS-06-requisitos-de-examenes/plan.md` | Un servicio externo de supervisión · grabar o transmitir la imagen de la cámara | Requisito literal del colegio (no transmitir ni almacenar video, audio, fotos ni capturas) y la regla de proveedores (`AGENTS.md`, regla 11). Las medidas disuaden y registran; lo que decide una calificación lo garantiza el servidor |
| D-35 | **Sustituida en parte por D-36 (DOCS-08) en los catálogos de materias y ciclos, el banco por materia, la habilitación por ciclo, duplicar con la materia, «Exento» y lo que quedaba pendiente con el colegio.** **Exámenes: respuestas del colegio (DOCS-07; decisión del humano, 2026-12-11).** El colegio contestó el primer cuestionario de DOCS-06 el 2026-12-11 con una versión nueva de su documento («Reglas aprobadas del cuestionario del colegio»), que el humano aceptó en bloque (DH-18). Materias y ciclos escolares como catálogos del admin, asignados a cada clase, también a las existentes; el banco de cada maestro por materia y parcial se conserva entre clases y ciclos, y la habilitación de parciales empieza en uno en cada ciclo, en el banco del maestro (DH-19 y DH-28). La materia es un catálogo, no el molde de clases de D-31, que sigue sin implementarse. «Publicar puntajes» por examen, desde el cierre común y sin vuelta atrás: hasta entonces el alumno ve «Entregado», su calificación general se calcula solo con lo publicado, sin marca ni aviso, y el servidor no le envía el puntaje (DH-30 y DH-26); no mostrar la marca de provisional se aparta de la línea 14 del documento del colegio por decisión del humano, y se informa al colegio en el segundo cuestionario. El Excel lleva también los puntajes sin publicar, marcados en el encabezado de su columna. Los ordinarios cuentan por puntos en su categoría; el extraordinario, aparte. «No presentó», «Exento» y «Pendiente de selección»; la calificación nunca cambia sola (DH-25). Reposición con la misma versión o con un examen distinto, cuya forma de contar está pendiente con el colegio (DH-32 y PC-26); aplicación individual con su propio horario, nunca antes que la ventana común (DH-31). No se archiva una clase con puntajes sin publicar, y el diálogo de archivar advierte de los exámenes con preguntas abiertas sin calificar o en «Pendiente de selección» (DH-36). Corrección de clave con motivo y recalificación (DH-29). Una sola pantalla edita el intento, con confirmación; abrir otra pestaña del mismo navegador cuenta como salida (DH-24), y el cierre por una falla del navegador cuenta como cualquier cierre identificado, con otro intento como remedio (DH-37), por confirmar con el colegio (PC-27). Navegador comprobado: Chrome de computadora; los demás, sin garantía y sin penalizar la duda (DH-21). Eliminación por plazo de cada tipo de registro, con los plazos en la configuración del servidor (DH-35). Duplicar una clase copia su materia (DH-28; cambia RF-71 y RN-10). Requisitos en PRD §4.8 (RF-72 a RF-74 y RF-78 a RF-96), RNF-14 y RN-11, RN-13 y RN-14; decisiones y el segundo cuestionario en `docs/trabajo/DOCS-07-respuestas-del-colegio/plan.md` | Materias del maestro sin catálogo (la c) recomendada en DOCS-06) · el puntaje visible al terminar (la casilla de DOCS-06) | Respuesta del colegio. Los catálogos permiten reutilizar el banco entre clases y ciclos y reiniciar los parciales en cada ciclo sin copiar preguntas; ocultar el puntaje hasta publicarlo evita que circule mientras otros presentan; sin la marca de provisional, el alumno ve una sola calificación general, que cambia al publicarse |
| D-36 | **Exámenes: respuestas del colegio al segundo cuestionario (DOCS-08; decisión del humano, 2026-12-15).** El colegio contestó el 2026-12-15. "Clase" y "materia" son lo mismo (la opción a) de la primera pregunta de DOCS-06): salen los catálogos de materias y ciclos de D-35 (RF-92, retirado); el banco de cada maestro es de su clase, por parcial, con la habilitación que empieza en uno en cada clase, en el banco del maestro (DH-39); las preguntas se reutilizan trayéndolas, como copias independientes con sus imágenes copiadas del lado del almacén, a cualquier parcial del banco de destino (en uno no habilitado esperan sin usarse), desde otra clase del mismo maestro, también archivada, o por el admin desde cualquier banco, también el de otro maestro, como excepción a DH-08 (a) de DOCS-06 (DH-38; RF-97), y duplicar una clase no copia bancos (RF-71 y RN-10 vuelven a no copiar la materia). Borrar definitivamente una clase borra sus bancos, y el conteo los suma (DH-44). Cada clase tiene como máximo un examen final ordinario, obligatorio para todos, y el servidor rechaza un segundo; sale «Exento» (RF-94, retirado); archivar una clase sin final no se advierte (DH-40). El examen distinto de reposición suma los puntos del original y su intento entra entre los del original, en parciales, finales y extraordinarios (DH-41). Una aplicación individual de más de 120 minutos solo la autoriza el admin, hasta un máximo del colegio que va en la configuración del servidor (DH-42). Respuestas e incidencias se eliminan por plazo desde el cierre de cada aplicación, salvo las de un intento con preguntas abiertas sin calificar, que esperan a que se califiquen, sin límite si nadie lo hace (por ejemplo, en una clase archivada que nadie restaura ni borra), y en eso se aparta de la letra de la respuesta del colegio; la selección pendiente no espera. La calificación de cada intento, su estado final, la razón de su cierre, el intento que cuenta y la aceptación del aviso se conservan mientras exista la clase, así que el responsable puede elegir después del plazo, y una clave ya no se corrige desde la primera eliminación (DH-43 (a′)). Al archivar, el diálogo advierte también de los alumnos en «No presentó» en un examen que cuenta para la calificación general, sin cero asignado y sin una reposición entregada, la tuvieran autorizada o no, y de los alumnos con una aplicación individual de un examen que cuenta para la calificación general que todavía no abre, y los nombra, sin impedir archivar (añadido del humano a DH-36 de DOCS-07). El extraordinario "desactivado por defecto" es que nadie está habilitado (DH-45). El colegio confirmó de forma expresa la regla de otra pestaña y del cierre por una falla del navegador. Volvió a pedir la leyenda «Provisional» (pregunta 12, opción b); el humano mantuvo DH-26 de DOCS-07: no se muestra. Quedan con el colegio solo datos: la aprobación del aviso, los plazos y el máximo de minutos. Requisitos en PRD §4.8 (RF-72 a RF-74 y RF-78 a RF-97, salvo RF-92 y RF-94, retirados), RN-10, RN-11, RN-13 y RN-14; decisiones en `docs/trabajo/DOCS-08-respuestas-al-segundo-cuestionario/plan.md` | Catálogos de materias y ciclos (D-35) · duplicar la clase copia el banco · marcar exentos · varios finales por clase · que la selección pendiente también detenga la eliminación por plazo | Respuesta del colegio. Sin catálogos, la clase es la única unidad que administrar; traer preguntas cubre la reutilización sin tocar la regla de duplicar y sirve también entre dos grupos que se dan a la vez; un solo final obligatorio evita que un alumno cuente dos finales y la regla especial de los exentos |
