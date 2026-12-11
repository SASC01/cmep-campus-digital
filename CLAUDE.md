# CMEP Campus Digital — Guía de desarrollo

Responde siempre al humano en español de México, incluidos resúmenes, preguntas y reportes.

Las reglas de proceso (qué leer, reglas que no se rompen, qué requiere confirmación, pruebas, git, definición de terminado) viven en `AGENTS.md` y aplican completas:

@AGENTS.md

Este archivo cubre **cómo se escribe el código**: estructura de módulos, reglas técnicas del sistema de diseño y estilo. El sistema visual (valores, tipografía, patrones, densidad y tono) vive en `docs/DESIGN.md`. No dupliques aquí reglas de `AGENTS.md` ni de `DESIGN.md`.

## Proyecto

CMEP Campus Digital es una plataforma educativa web para una sola institución. Monorepo con:

- **`/frontend`** — (desplegado en Cloudflare Pages) React + Vite + TypeScript (SPA), Tailwind CSS, shadcn/ui reestilizado, TanStack Query, React Router, FullCalendar
- **`/backend`** — Node.js + Fastify + TypeScript (monolito modular), PostgreSQL con Prisma, pg-boss (cola y trabajos diferidos), autenticación propia (argon2id + JWT), archivos por protocolo S3 (R2 en `prod`, MinIO en `dev`), clases en vivo con BigBlueButton por su API (proveedor alojado), correo con Resend. Corre en Docker Compose sobre un Droplet de DigitalOcean
- **`/infra`** — Docker Compose, Caddyfile y scripts de respaldo
- **`/shared`** — tipos y esquemas zod comunes a ambos
- **`/docs`** — `PRD.md`, `ARCHITECTURE.md`, `ARCHITECTURE-ESSENTIALS.md`, `DESIGN.md` (con su captura de referencia en `design/`)

**Fase experimental. Sin AWS.** Proveedores aprobados: DigitalOcean, Cloudflare y Resend y, para clases en vivo, un proveedor alojado de BigBlueButton que el humano aprueba al contratarlo (`AGENTS.md`, regla 11). Los avisos son notificaciones dentro de la plataforma; el correo está activo para cuentas y, para avisos, construido pero apagado por defecto.

Lee `docs/ARCHITECTURE-ESSENTIALS.md` al inicio de cada sesión. Abre `PRD.md` y `ARCHITECTURE.md` solo por la sección que necesites.

## Arquitectura: módulos por dominio

### Frontend (`frontend/src/`)

```
features/
  <modulo>/
    types.ts          — interfaces y alias de tipos exclusivos de la interfaz
    data.ts           — constantes, arreglos de configuración, textos fijos
    lib.ts            — funciones puras (sin React)
    hooks.ts          — hooks propios del módulo, incluidos los de TanStack Query
    components/       — subcomponentes extraídos
    <nombre>-view.tsx — componente de vista a nivel de página
```

### Reglas

1. Los **tipos** van en `types.ts`, NO en línea dentro de vistas ni hooks
2. Las **constantes y datos** van en `data.ts`, NO en línea dentro de vistas
3. Las **funciones puras** van en `lib.ts`, NO en línea dentro de vistas
4. Los **hooks** van en `hooks.ts`, NO en línea dentro de vistas
5. El **código usado por 2 o más módulos** sube a `components/`, `lib/` o `services/`
6. Las **interfaces de Props** son los ÚNICOS tipos permitidos en el archivo de un componente
7. Los **tipos de datos de la API** NO se declaran a mano: se infieren de los esquemas zod de `/shared` y se reexportan desde el `types.ts` del módulo
8. Ningún componente llama a `fetch`: todo pasa por `services/apiClient` dentro de un hook de `hooks.ts`. Única excepción: la subida directa al almacén, con `subirArchivo` de `services/almacenService.ts`, que el manejador del formulario llama dentro de su `try/catch`; no usa `apiClient` para que el token nunca viaje al almacén
9. Un módulo no importa de otro módulo. Si lo necesita, ese código es compartido (regla 5)

### Módulos

| Módulo | Contenido | Roles |
|--------|-----------|-------|
| `auth` | Login con panel de anuncios, registro de estudiante, recuperar y restablecer contraseña, establecer contraseña (invitación de maestro) con su nombre corregible, registro de maestro por enlace, cambio obligatorio de contraseña, pantalla de acceso restringido | Todos |
| `clases` | Inicio de estudiante y maestro; las secciones de la clase (CLASES-03): Avisos (anuncios con comentarios y adjuntos), Actividades de aprendizaje (tareas por tema, con temas y categorías de calificación; TAREAS-01), Recursos (de aprendizaje y del docente, por tema, con comentarios, adjuntos y edición; al final, «Grabaciones»: las clases en vivo grabadas, de 20 en 20, con el reproductor del proveedor dentro de la página, «Abrir en otra pestaña» y, donde el navegador la ofrece, «Ver en pantalla completa», o nuestra copia en `<video>`; ENVIVO-01g2), Dudas (preguntas y respuestas de la clase, con «Resuelta») y Personas (compañeros, roster con buscador y alta manual, y maestros de la clase); código de invitación; gestión de clases del administrador (`/admin/clases`: activas y archivadas, crear y editar clase, archivar, restaurar, duplicar, borrar definitivamente una archivada (su aviso suma las grabaciones que se borran y las que se conservan; ENVIVO-01i), y las secciones de cualquier clase; ADMIN-01); la clase archivada en solo lectura (aviso fijo y sin controles de escritura, con el contexto de solo lectura de `components/clase/`); "Clases anteriores" del alumno (la lista y la vista de una clase anterior, solo con sus calificaciones) y "Clases archivadas" del maestro (ADMIN-01); la sección «Foro» (la lista de foros de la clase, con «Crear foro» para maestro y administrador fuera de las clases archivadas) y, en «Actividades de aprendizaje», la fila del foro con «Crear foro» y «Mover» (FORO-01); «Próximas clases en vivo» en los inicios del alumno y del maestro (ENVIVO-01g1): las clases en vivo y las salas de hoy y de los próximos 7 días, con «Entrar» o «Iniciar» (`BotonEntrar`) | Estudiante, Maestro, Administrador |
| `tareas` | Detalle de tarea, crear y editar tarea (rúbrica, adjuntos, categoría, tema, entregas tardías, cómo se entrega y recarga tras un conflicto de edición); borrar con entregas (`409` y confirmación del administrador); zona de entrega e hilo privado del alumno; entregas de una tarea y entrega de un alumno para maestro y administrador (ENTREGAS-01); panel de calificación en la entrega de un alumno (el maestro califica y devuelve, y recarga tras un conflicto; el administrador lee) y la calificación con su desglose en "Tu trabajo" (CALIFICACIONES-01); el foro (FORO-01): crear y editar con el formulario de la tarea, su detalle con el planteamiento, las participaciones y las réplicas (publicar y replicar; el administrador borra), «Tu participación» del alumno con su calificación y «Comentarios de tu maestro», y, para maestro y administrador, «Participantes» y la participación de un alumno con el panel de calificación y los comentarios de la devolución | Estudiante, Maestro, Administrador |
| `calificaciones` | La sección "Calificaciones" de la clase (CALIFICACIONES-01): "Mis calificaciones" del alumno, con la calificación general, el filtro por estado y el modal de cálculo; el gradebook del maestro y del administrador, por ventanas de alumnos y tareas, con el resumen de la clase y los alumnos en riesgo. «Exportar a Excel» del gradebook (CALIFICACIONES-02): recorre las ventanas de `GET …/calificaciones/exportacion` y arma el .xlsx en el navegador. Calificar una entrega vive en `tareas`. Desde FORO-01, la celda de un foro en el gradebook enlaza a la participación del alumno y "Mis calificaciones" enlaza al foro (las dos piden `conTipo=si`) | Estudiante, Maestro, Administrador |
| `calendario` | Calendario de tareas y clases en vivo | Estudiante, Maestro |
| `envivo` | «Clases en vivo» de una clase (ENVIVO-01f; `…/clases/:claseId/en-vivo` en las tres perspectivas, enlazada desde el encabezado de la clase; no es una sección): las próximas y las anteriores, y, para maestro y administrador, programar, editar, cancelar e «Iniciar ahora»; «Entrar» o «Iniciar» abre el aula de BigBlueButton en una pestaña nueva con el enlace que firma la API (`BotonEntrar`, de `components/en-vivo/`). «En vivo» del administrador (`/admin/en-vivo`; ENVIVO-01h, RF-75): sus salas próximas y anteriores con el conteo de invitados, «Iniciar», «Editar» y «Borrar sala», y «Nueva sala» y «Editar sala» con los invitados (clases activas y personas con buscador). «Próximas clases en vivo» de los inicios vive en `clases`. La página «Clases en vivo» remite a «Grabaciones», que vive en `clases` (al final de Recursos; ENVIVO-01g2). Desde ENVIVO-01i, «En vivo» del administrador lleva el control «Salas · Grabaciones · Clases vinculadas» en una ruta de diseño (`en-vivo-admin-layout.tsx`): «Grabaciones» (`/admin/en-vivo/grabaciones`: todas las grabaciones, dónde se ven, el filtro de más de un año en la URL y «Borrar» con su diálogo) y «Clases vinculadas» (`/admin/en-vivo/vinculos`: «Vincular» con la clase que recibe y su origen, y «Quitar vínculo») | Estudiante, Maestro, Administrador |
| `notificaciones` | Campana con contador y panel | Estudiante, Maestro |
| `pagos` | Estado de pago propio | Estudiante |
| `admin` | Dashboard institucional en `/admin` (alumnos y maestros con cuenta activa, clases activas y los accesos a cada sección); gestión de usuarios en `/admin/usuarios` (tabla con buscador por nombre o correo y filtro por rol, alta de alumno con contraseña temporal, y la ficha de una cuenta en `/admin/usuarios/:usuarioId`: editar el nombre, dar de baja o reactivar, restablecer la contraseña, corregir el correo y, si es alumno, su estado de pago y su acceso); estado de pago y restricción de acceso en `/admin/estado-pago` (tabla de alumnos, cambio desde la fila y por lote); movimientos de inscripción en `/admin/movimientos`; invitar maestro, enlaces de registro de maestros e invitación masiva en `/admin/maestros` (ADMIN-01). Analytics, configuración y anuncios del login llegan con ADMIN-02 | Administrador |
| `diagnostico` | Vista temporal de `/api/salud` (prueba de conexión con la API). Se mueve a `admin` o se elimina cuando exista ese módulo | Sin sesión (temporal) |

### Ubicaciones compartidas

- `components/ui/` — componentes de shadcn/ui reestilizados, incluidos `label.tsx`, `sonner.tsx` (`Toaster` con el tema; solo lo importa `app/providers.tsx`), `table.tsx`, `badge.tsx` (sus variantes son internas y no se exportan), `textarea.tsx` y `native-select.tsx` (`NativeSelect` y `NativeSelectOption`: el `<select>` nativo reestilizado para listas cortas)
- `components/layout/` — marco por rol (`ContenedorRol`, con `BarraNavegacion` y `BarraSuperior`), `MarcoPublico` y `LayoutPublico` (pantallas sin rol), `FondoAnimado`, `PieDePagina` y `Monograma`. Sus textos, los destinos por rol y los enlaces del colegio viven en `components/layout/data.ts`: **las URL del pie (`ENLACES_DEL_COLEGIO`) se editan solo ahí**. El tipo `Rol` de `components/layout/types.ts` se reexporta de `shared/` Incluye la lista de clases de la barra (`ListaDeClases`, con su hook en `components/layout/hooks.ts`). Por debajo de 768 px, en la barra del administrador, la lista de destinos se desplaza en horizontal y `useDestinoActivoALaVista` (`hooks.ts`) deja entero a la vista el destino activo (ENVIVO-01h2).
- `components/clase/` — `ConClaseDeLaRuta` y `FirmaDelAutor`, compartidos por `features/clases` y `features/tareas`; sus textos (el de «sin acceso» y el de la firma de la administración) viven en `components/clase/data.ts` (`TEXTOS_DE_LA_CLASE`) y los textos 'Sin tema' (`TEXTOS_DE_LA_CLASE.sinTema`) y 'Sin categoría' (`TEXTOS_DE_LA_CLASE.sinCategoria`). Desde ADMIN-01, el contexto de solo lectura de una clase archivada: `ContextoDeSoloLectura` (`contexto-de-solo-lectura.ts`, `false` sin proveedor; `ClaseLayout` y la vista de una clase anterior lo proveen) y `useSoloLecturaDeLaClase` (`hooks.ts`), que leen `features/clases`, `features/tareas` y `features/calificaciones` para no pintar los controles de escritura; `useGeneracionDeSoloLectura` (`hooks.ts`: un efecto asíncrono que llega después de que la clase entró en solo lectura no hace nada); `esClaseArchivada` (`lib.ts`: la única clasificación del `409 CLASE_ARCHIVADA`, por su código); y `useMontado` (`hooks.ts`), que subió desde `features/clases` y usan también `features/tareas` y `features/admin`
- `components/adjuntos/` — los adjuntos elegidos y publicados (`ListaDeAdjuntosElegidos` y `AdjuntosDePublicacion`, que recibe los mensajes de error de cada módulo), con su subida y descarga (`hooks.ts`), sus funciones puras (`lib.ts`), sus textos, el `accept`, el margen de las vistas previas y los mensajes de error de archivos con su mapa por código (`data.ts`) y `ArchivoCandidato` (`types.ts`); los ganchos `useSolicitarSubidaEn` y `useUrlDeDescargaEn` reciben la ruta de archivos (la de la clase o la de una entrega) y `AdjuntosDePublicacion` acepta `rutaDeArchivos`
- `components/foco/` — el foco cuando una recarga quita el control que lo tenía: `useFocoAlPerderseElControl` (`hooks.ts`) lo lleva a la raíz de la vista (`tabIndex={-1}`), nunca a `<body>`, cuando cambia la clave que le pasa la vista, `claveDeFocoDeLaConsulta` (`lib.ts`); `MomentoDeLaConsulta` (`types.ts`) es lo que esa clave lee de la consulta. Lo usan `features/tareas`, que lo reexporta con sus nombres de antes (`claveDeFocoDeLaTarea`), y `features/calificaciones` (CALIFICACIONES-01). Desde ADMIN-01: el parámetro `incluirDialogos` de `useFocoAlPerderseElControl` cuenta también como de la vista un control dentro de un diálogo abierto (en un portal); `useFocoAlCargarMas` (`hooks.ts`) lleva el foco, tras un «Cargar más», a la primera fila nueva o al encabezado de la lista, nunca a `<body>` (lo usan `features/clases` y `features/admin`); y `focoPerdido` (`lib.ts`, movida desde `features/clases/lib.ts`, que la reexporta) dice si el foco se perdió
- `components/seccion/` — `useAlPulsarLaSeccionActiva` (`hooks.ts`): llama a su función cuando se pulsa la sección en la que ya se está (otra `location.key` en la misma ruta). Sobre él, la política única de recarga (CHORE-06): `useRecargarAlPulsarLaSeccion` vuelve a pedir cada consulta que está en error o vieja, sin cancelar ni duplicar lo que vuela (el salto del historial a la misma sección de otra clase cuenta como pulsarla; CHORE-06b, DH-10), y `useMarcarViejaSiQuedoEnError` (movido desde `features/admin`, que lo reexporta) marca vieja al salir una consulta que quedó en error; con TanStack Query 5.103.2 es una garantía escrita, porque la librería ya la deja inválida. Los usan las listas de `features/clases`; `features/admin`, `/admin/clases`, "Clases anteriores" y `features/calificaciones` tienen su variante (vuelven a la primera página con `resetQueries`, o a la ventana inicial), y el gradebook marca viejas sus ventanas al pulsar o al salir si vio la frase de la clase cambiada (N-52).
- `components/en-vivo/` — la entrada al aula de BigBlueButton, compartida por `features/envivo` y `features/clases` (ENVIVO-01f y 01g1): `BotonEntrar` (`boton-entrar.tsx`: abre la pestaña en el mismo clic, con `opener` nulo, pide la entrada y le pone el enlace firmado; si el navegador bloquea la ventana, va al aula en la misma pestaña), `useEntrarAlAula` y `useEntradaEnVuelo` (`hooks.ts`), la pestaña (`abrirPestanaDelAula`, `llevarAlAula`, `cerrarPestana`), las rutas de la entrada y las fechas de «Próximas» (`lib.ts`), y los textos y mensajes de la entrada (`data.ts`). `features/envivo` reexporta lo que subió desde ahí
- `components/` — piezas de dominio reutilizadas: ya existen `EstadoPagoBadge` (`estado-pago-badge.tsx`), `AccesoRestringidoBadge` (`acceso-restringido-badge.tsx`), `MensajeError` (`mensaje-error.tsx`), `Cargando` (`cargando.tsx`), `ErrorDeCampo` (`error-de-campo.tsx`), `AvatarUsuario` (`avatar-usuario.tsx`) y `EstadoVacio` (`estado-vacio.tsx`, con la variante de la acción como prop); `EstadoEntregaBadge` (`estado-entrega-badge.tsx`, ENTREGAS-01). Las variantes del botón viven en `components/ui/button-variants.ts`, separadas de `button.tsx`
- `lib/format.ts` — fechas (UTC → zona local, incluidas `formatearFechaLarga` y `formatearFechaLargaConAno`, la fecha larga con año de una clase archivada), puntos y porcentajes (`formatearPuntos`, `formatearPorcentaje`), tamaños de archivo (`formatearTamano`) e iniciales de un nombre (`inicialesDe`)
- `lib/utils.ts` — `cn` (combinador de clases de Tailwind)
- `lib/unir-paginas.ts` — `unirPaginasSinRepetidas`: une las páginas de una lista paginada por cursor y descarta por `id` las filas repetidas (se queda la primera aparición); la usan las listas de `features/clases` y `features/admin` (ADMIN-01, cursor con posición, R-19)
- `lib/cache-de-mutaciones.ts` — `sacarDeLaCacheAlAsentar`: saca de la caché de TanStack Query una mutación con datos sensibles (contraseñas, tokens) en cuanto se asienta
- `lib/variante-de-clase.ts` — `varianteDeClase`, la variante de color de una clase (tarjeta y barra)
- `lib/ruta-de-clase.ts` — la perspectiva (`Perspectiva`, `perspectivaDeRuta`) y la base de la ruta de una clase (`baseDeClase`, `BASES_POR_PERSPECTIVA`), y el estado de la navegación que lleva a «Grabaciones» de Recursos (`ESTADO_HACIA_GRABACIONES`, `vaHaciaGrabaciones` y su tipo; lo pone `features/envivo` y lo lee `features/clases`; ENVIVO-01g2b)
- `lib/estado-de-entrega.ts` — el estado visible de una entrega (`estadoDeEntregaVisible`: asignado, sin entregar, entregado, con retraso o calificado), compartido por `features/clases` y `features/tareas`
- `lib/vencimiento.ts` — el estado y el texto de la fecha límite (`vencimientoDe`, con el umbral de 72 h `UMBRAL_FECHA_PROXIMA_MS` y `TEXTO_FECHA_NO_DISPONIBLE`) y la variante de su insignia (`varianteDeVencimiento`)
- `lib/desplazamiento-horizontal.ts` — `desplazamientoParaVer` (el `scrollLeft` que deja una opción entera a la vista) con `MedidaDelPanel` y `MedidaDeOpcion`, compartidos por las secciones de la clase (`features/clases`, que los reexporta) y la barra inferior del marco (`components/layout`; ENVIVO-01h2)
- `lib/fecha-local.ts` — `fechaLocalAIso` e `isoAFechaLocal`: la conversión entre el control `datetime-local` (la hora del navegador) y UTC ISO 8601, compartida por `features/tareas` (la fecha límite, que la reexporta) y `features/envivo` (el inicio de una clase en vivo o de una sala; ENVIVO-01f)
- `lib/errores-de-api.ts` — el contrato único de los errores de la API: `mensajeDeErrorDeApi` (acciones) y `mensajeDeErrorDeConsulta` (consultas: ante un `VALIDACION`, el texto fijo del lugar) sobre la `TraduccionDeErrores` de cada módulo; `quitarRutaDelMensaje` (la ruta, una vez, y el nombre de campo en camelCase que el esquema repite detrás; solo en `VALIDACION`), `textoVisibleOGenerico` (el genérico del módulo ante un texto sin caracteres visibles), `campoDeErrorDeApi`, `esErrorDeCursor(error, campos)`, `erroresDeFormularioDeApi` y `erroresPorCampo`. La tabla común de entradas fuera de contrato, que recorren las pruebas de cada función de traducción, vive en `lib/errores-de-api-fuera-de-contrato.ts` (solo la importan pruebas)
- `lib/xlsx.ts` — `armarLibroXlsx` y `TIPO_MIME_XLSX`: arma en el navegador un .xlsx de una hoja (texto, números, negrita, anchos y paneles inmovilizados), sin dependencias; el texto nunca se escribe como fórmula y los caracteres que XML no admite se quitan (CALIFICACIONES-02). Su lector, `lib/lector-xlsx-de-prueba.ts`, solo lo importan pruebas
- `services/apiClient.ts` — cliente HTTP con el token y el formato de error; exporta `CODIGOS_QUE_REDIRIGE_EL_CLIENTE` (los errores con que redirige), que importan los módulos para no avisar de ellos
- `services/authService.ts` — login, refresco silencioso del token y logout. El token de acceso vive en memoria, nunca en `localStorage`
- `services/tokenAcceso.ts` — el token de acceso en memoria (`obtenerToken`, `establecerToken`, `limpiarToken`, `haySesion`); vive aparte para que `apiClient` lo lea sin ciclo de importación, y `authService` lo reexporta
- `services/navegacion.ts` — `irA` y `rutaActual`: único punto de redirección fuera del router (lo usa `apiClient` al perder la sesión o ante `403 ACCESO_RESTRINGIDO` o `403 CAMBIO_DE_CONTRASENA_REQUERIDO`). Dos excepciones van a una URL externa con `window.location.assign`: la descarga de `components/adjuntos` y `llevarAlAula` de `components/en-vivo/lib.ts`, que lleva al aula en la misma pestaña cuando el navegador bloqueó la nueva (ENVIVO-01f, K-08)
- `services/sesionService.ts` — la consulta de `/me` (`consultaMe`), compartida por `features/auth` y `features/clases`
- `services/clasesService.ts` — las claves de las listas de clases y la del muro (`clavePublicaciones`), la del detalle de una clase (`claveClaseDetalle`) y la de "Clases anteriores" y "Clases archivadas" (`claveClasesAnteriores`; ADMIN-01), y la consulta de la barra lateral, compartidas por `components/layout`, `features/clases` y `features/tareas`
- `services/trabajoService.ts` — claves y consultas de temas, categorías, "Trabajo de clase" y tareas (`claveTemas`, `claveCategorias`, `clavePrefijoDelTrabajo`, `claveTrabajo`, `claveTarea`, `consultaTemas`, `consultaCategorias`, `consultaTarea`), compartidas por `features/clases` y `features/tareas`, y las del foro (`clavePrefijoDeForos`, `claveListaDeForos`, `claveForo` y `consultaForo`; FORO-01); las de las participaciones, las réplicas, «Participantes» y las devoluciones viven en `features/tareas/lib.ts`
- `services/calificacionesService.ts` — las claves de las calificaciones de una clase (`clavePrefijoDeCalificaciones`, `claveGradebook` y `claveMisCalificaciones`: gradebook y "Mis calificaciones"), compartidas por `features/tareas`, que las marca viejas al calificar, `features/clases`, que las marca viejas al agregar o quitar un alumno (FORO-01, DH-21), y `features/calificaciones`
- `services/envivoService.ts` — las claves de clases en vivo: las de una clase (`claveSesiones`), «Próximas» (`CLAVE_PROXIMAS`), la entrada al aula (`CLAVE_ENTRADA_AL_AULA`) y las salas del administrador con sus invitables (`claveSalas`, `claveSala`, `CLAVE_CLASES_INVITABLES`, `clavePersonasInvitables`), las grabaciones de una clase y su prefijo (`CLAVE_PREFIJO_DE_GRABACIONES`, `claveGrabacionesDeClase`) y la reproducción de una grabación (`CLAVE_REPRODUCCION_DE_GRABACION`; ENVIVO-01g2), las grabaciones del administrador bajo el mismo prefijo (`CLAVE_PREFIJO_DE_GRABACIONES_ADMIN`, `claveGrabacionesAdmin`), los vínculos (`CLAVE_VINCULOS`) y las clases que se pueden vincular (`CLAVE_CLASES_PARA_VINCULAR`; ENVIVO-01i), compartidas por `features/envivo`, `features/clases` (que marca viejo «Próximas» al unirse a una clase, y todo `["envivo"]` al editar, archivar, restaurar o borrar una clase; ENVIVO-01i) y `components/en-vivo`
- `services/almacenService.ts` — sube un archivo al almacén con la URL prefirmada que dio la API (`PUT`, sin `Authorization` ni credenciales). Es el único `fetch` fuera de `apiClient`
- `services/descargaService.ts` — `descargarArchivo`: entrega al navegador un archivo armado en la página (URL de un `Blob` y un enlace con `download`), sin red (CALIFICACIONES-02)
- `test/` — el apoyo de las pruebas, que la aplicación nunca importa: `setup.ts` (la preparación de Vitest) y `textos-sueltos-en-jsx.ts` (`textosSueltosEnJsx`: los textos sueltos de un `.tsx`, los nodos `JsxText` con alguna letra, leídos con el analizador de TypeScript; la usan `features/envivo/estatico-01f.test.ts`, `features/clases/traduccion-01g2.test.ts` y sus ataques; ENVIVO-01g2)
- `app/` — rutas, layouts, guardas por rol y `FondoDeLaApp` (el fondo con orbes, montado una sola vez en `main.tsx`, fuera del router)
- `styles/index.css` — entrada de Tailwind (`@import "tailwindcss"`), importa `tokens.css`
- `styles/tokens.css` — tokens de diseño

### Backend (`backend/src/`)

```
core/        lógica pura, sin I/O ni librerías de infraestructura
adapters/    db (Prisma), auth, storage (R2 / MinIO), notifier (canales in-app y correo con Resend), queue (pg-boss: cola y trabajos diferidos), live (BigBlueButton por su API)
config/      validación de las variables de entorno con zod (env.ts) y opciones del logger (logger.ts); el único código de src/ que lee process.env. No es core/ ni adapters/
middleware/  authenticate, withProfile, withPasswordGate, withAccess, requireRole, requireMembership, requireOwnership
handlers/    un plugin de Fastify por dominio
workers/     consumidores de la cola
prisma/      schema.prisma y migraciones (en backend/prisma)
```

Dominios: `auth`, `publico`, `usuarios`, `clases`, `tareas`, `calificaciones`, `archivos`, `notificaciones`, `calendario`, `envivo`, `admin`.

## Sistema de diseño

**`docs/DESIGN.md` es la fuente única del sistema visual:** principios de la dirección, tokens con su valor y uso, tipografía y escala, radios, espaciado, foco y contraste, patrones reutilizables, densidad por rol, tono de los textos y lo que no se hace. Consúltalo antes de tocar `frontend/`. Aquí solo quedan las reglas técnicas.

### Tokens

- Solo modo claro. Sin modo oscuro durante el piloto.
- Los tokens viven en `styles/tokens.css` con los nombres y valores de `DESIGN.md`, y Tailwind los expone mediante `@theme`. Un token nuevo o un valor que cambia se actualiza en los dos archivos en el mismo cambio.
- Ningún color, tamaño de fuente, radio o sombra se escribe suelto en un componente. Siempre mediante token.
- Los derivados que shadcn espera (`--card`, `--popover`, `--secondary`, `--input`, `--ring`…) apuntan a un token propio, nunca a un valor.
- La paleta y las escalas por defecto de Tailwind (colores, tamaños de letra, pesos, radios, sombras y desenfoques) están anuladas en `tokens.css`. Una clase como `text-sm`, `rounded-lg` o `shadow-md` no genera CSS y se pierde sin error: usa `text-small`, `rounded-panel`, `shadow-overlay`. `cn` conoce la escala propia (`lib/utils.ts`).
- El vidrio se aplica solo con las utilidades `vidrio`, `vidrio-fuerte` y `vidrio-azul` de `tokens.css`, que traen su respaldo sólido sin `backdrop-filter`; nunca con `backdrop-blur-*` ni con fondos blancos translúcidos sueltos. Una pantalla densa marca su contenedor con `data-material="opaco"` (y `data-densidad="densa"` si sus controles miden 36 px): el vidrio pasa a `--surface` sin tocar los componentes.
- Un elemento fijo (`position: fixed`) nunca va dentro de una superficie de vidrio: `backdrop-filter` convierte a esa superficie en su bloque contenedor y lo fijo se pega a ella, no a la ventana. El fondo con orbes vive fuera del router y la barra inferior cuelga de un contenedor sin vidrio.
- **El estado nunca se comunica solo con color:** siempre acompañado de texto o icono ("Deudor", "Con retraso").

### Componentes

- Usa los componentes de `components/ui/` (shadcn/ui **reestilizado** con los tokens). NO construyas a mano botones, inputs, tarjetas, diálogos, selects ni tablas.
- shadcn/ui con su aspecto por defecto es inaceptable: todo componente que se agregue se adapta a los tokens antes de usarse.
- Botón de acción principal: `variant="primary"`. Por defecto: `variant="outline"`. Destructivo: `variant="destructive"`.
- Un botón cuya petición está en vuelo usa `enEspera` de `Button` (`aria-disabled`, `aria-busy` e indicador de carga), nunca `disabled`: conserva el foco y no dispara su acción. `disabled` queda para un control que no está disponible.
- Toda acción que lanza una mutación lleva, además de `enEspera`, una guarda síncrona con una ref (`if (enviandoRef.current) return` antes de `mutate`): `enEspera` llega un render tarde y dos clics seguidos disparaban la petición dos veces (TAREAS-01e, M-01).
- La guarda va en un manejador con nombre del componente dueño de la mutación, nunca en una flecha en línea en el JSX: se comprueba al inicio (en un formulario, después de `evento.preventDefault()` y antes de la guarda `isPending` y de `reset()`), se toma justo antes de `mutate` y se suelta en el `onSettled` de ese `mutate`. Si la `mutationKey` lleva un id de la ruta y el componente sobrevive al cambio de ese id (sin `key`), un cambio de clave suelta al observador y el `onSettled` del `mutate` ya no corre: la guarda guarda el id que protege y se suelta en el `finally` de `mutateAsync`.
- Si un solo clic sobre el control montado de nuevo reenviaría sin volver a confirmar (por ejemplo, «Subir» y «Bajar»), la guarda lee además la caché de mutaciones por su `mutationKey`. `lib/guardas-de-doble-clic-estatico.test.ts` lo verifica en todo `src/`, junto con `fetchNextPage({ cancelRefetch: false })` en los "Ver más" y `refetch({ cancelRefetch: false })` en los botones que piden una consulta (CHORE-04).
- Lo abierto es del id de la ruta (CHORE-06a): una vista bajo una ruta con id (`:claseId`, `:tareaId`, `:alumnoId`, `:recursoId`, `:usuarioId`) que guarda estado local (un formulario, una confirmación, un filtro, un contador de reinicios) lo monta de nuevo cuando el id cambia: `key` por ese id en el componente que pinta `ConClaseDeLaRuta`, o, si la vista tiene su raíz de foco, en el contenido debajo de ella (como `FichaDeLaCuenta`). Si la vista se conserva a propósito al cambiar de clase (las listas de Avisos, Dudas, Actividades y Recursos, por su foco), cada gancho con memoria que use guarda la clave que protege (`useFocoAlPasarAError`, `useAvisoDeRecargaFallida`) y cada subcomponente con una `key` que se repite entre clases (la sección «Sin tema») la lleva con la clase. La `key` es única por **todos** los ids de la ruta de los que depende lo que la vista escribe o muestra (la entrega de un alumno, por `tareaId` y `alumnoId` juntos), no por el id de una fila que puede estar en dos clases ni por el último id de la ruta. `lib/estado-por-id-estatico-ch6.test.ts` lo verifica en los render props de `ConClaseDeLaRuta`, en las cuatro listas y en las vistas de tarea, entrega y recurso.
- Lo que una lista debe recordar de su consulta más allá del montaje de la vista (por ejemplo, que un fallo de página la conservó) va en memoria por consulta (`WeakMap` con la instancia de la caché como clave, escrito en un efecto), no en el estado del componente: la vista se monta de nuevo con la recarga en vuelo (CHORE-06b, T-04 y T-05).
- Un "Ver más" se pone en espera con `enEspera={isFetching}`, no con `isFetchingNextPage`: durante una recarga de la lista el botón seguía activo y pedía una página sobre datos que se estaban reemplazando (TAREAS-01e, T-19).
- Una sola acción principal por vista.
- Iconos: `lucide-react`. Avisos: `sonner`.

### Formularios

- Los formularios donde alguien captura datos de otra persona (el admin invitando o editando usuarios, un maestro agregando alumnos) usan `autoComplete="off"` en sus campos. `autoComplete` con valores como `name` o `email` solo se usa cuando la persona escribe sus propios datos.
- El error de un campo usa `ErrorDeCampo` (`components/error-de-campo.tsx`, fondo `--danger-soft`), nunca texto rojo suelto: el rojo no llega a AA sobre vidrio al 62 %.
- Todo campo de contraseña usa `CampoContrasena` (`features/auth/components/campo-contrasena.tsx`), con su botón para mostrarla u ocultarla; nunca un `Input` con `type="password"` suelto. El nombre del botón es fijo, por campo, va como texto `sr-only` dentro del botón (nunca `aria-label`) y el estado va en `aria-pressed`.
- Un formulario que muestra el error del servidor desde el estado de la mutación (`isError` con su `MensajeError`) lo limpia antes de validar en local, después de su guarda de envío: `if (mutacion.isError) mutacion.reset()`. Sin la condición solo cuando también debe desaparecer lo que la mutación devolvió (la ficha de `BuscadorDeCuenta`). Si el error del servidor vive en un estado del formulario, la validación local lo reemplaza en ese mismo estado o lo limpia antes de validar. Así la persona lee un solo mensaje, el del envío que acaba de hacer, nunca el `MensajeError` viejo junto al `ErrorDeCampo` nuevo (CHORE-03, T-05).

### Textos

- Los textos de la interfaz siguen el tono de `DESIGN.md` §9.
- Sin emojis en el código ni en la interfaz.

## Estilo de código

- TypeScript en modo estricto. Sin `any` salvo justificación en comentario.
- Solo componentes funcionales.
- TanStack Query para todo el estado del servidor.
- **Dominio en español, técnica en inglés:** `claseId`, `estadoPago`, `/clases/{id}/tareas`; pero `handler`, `middleware`, `withAccess`, `useTareas`.
- Archivos en `kebab-case`, componentes en `PascalCase`, funciones y variables en `camelCase`.
- Comentarios solo para explicar el porqué.

### Retornos tempranos (obligatorio)

Usa siempre retornos tempranos. Nunca anides if/else. Primero las guardas, al final el camino feliz.

**Excepción:** `else` es válido dentro de ciclos para control de flujo y en asignaciones de valor con varias ramas donde el retorno temprano no aplica.

```tsx
// Funciones
const getEtiquetaEntrega = (entrega: Entrega, ahora: Date) => {
  if (entrega.estado === "calificado") return "Calificado"
  if (entrega.estado === "entregado" && entrega.conRetraso) return "Entregado con retraso"
  if (entrega.estado === "entregado") return "Entregado"
  if (new Date(entrega.fechaLimite) < ahora) return "Sin entregar"
  return "Asignado"
}

// Componentes — siempre: error → cargando → vacío → datos
function ListaTareas({ claseId }: ListaTareasProps) {
  const { data, isLoading, isError, error } = useTareas(claseId)

  if (isError) {
    return <MensajeError mensaje={error.message} />
  }

  if (isLoading) {
    return <Cargando />
  }

  if (!data.length) {
    return <EstadoVacio titulo="Aún no hay tareas en esta clase" />
  }

  return <ul>{data.map(tarea => <TarjetaTarea key={tarea.tareaId} tarea={tarea} />)}</ul>
}
```

Casos especiales que `apiClient` resuelve en un solo lugar, no cada vista: `403 ACCESO_RESTRINGIDO` redirige a la pantalla de acceso restringido; `403 CAMBIO_DE_CONTRASENA_REQUERIDO` redirige a la de cambio de contraseña; `401` intenta un refresco silencioso y, si falla, manda al login.

### Manejo de errores en el frontend (nunca lanzar fuera de TanStack Query)

- **Dentro de hooks de TanStack Query:** `throw` es correcto; la librería lo captura y activa `isError`.
- **En cualquier otro lugar:** `try/catch` y aviso con toast.
- **Componentes:** siempre manejan `isError` con retorno temprano.
- **Subidas, descargas y manejadores asíncronos:** `try/catch/finally` y toast en caso de error.
- **Textos del servidor:** ningún mensaje de la API llega a la persona sin pasar por `lib/errores-de-api.ts`. Cada módulo declara su `TraduccionDeErrores` en `data.ts` y traduce las acciones con `mensajeDeErrorDeApi` y las consultas con `mensajeDeErrorDeConsulta` (ante un `VALIDACION`, el texto fijo del lugar); fuera de ese archivo nadie recorta `error.message`. Las pruebas de cada función de traducción recorren `ENTRADAS_FUERA_DE_CONTRATO` (`lib/errores-de-api-fuera-de-contrato.ts`). Excepciones: `features/diagnostico`, temporal, y `features/calificaciones`, cuyas consultas y cuya exportación nunca muestran texto del servidor (el de "sin acceso" o el texto fijo del lugar). Quien recibe un error de `CODIGOS_QUE_REDIRIGE_EL_CLIENTE`, en cualquier parte del frontend (una mutación, una subida, una descarga o una recarga), no avisa: `apiClient` ya saca a la persona de la página (CHORE-06a). Excepciones registradas: los formularios de `features/auth`, donde `apiClient` no redirige en las pantallas sin sesión, y la descarga de `components/adjuntos` sin `alFallarLaDescarga` (ESTADO §3).

```tsx
// BIEN — try/catch en el manejador
const handleEntregar = async () => {
  try {
    setSubiendo(true)
    const archivos = await subirArchivos(seleccion)
    await entregar.mutateAsync({ tareaId, archivos })
    toast.success("Tarea entregada")
  } catch {
    toast.error("No pudimos subir tu entrega. Inténtalo de nuevo.")
  } finally {
    setSubiendo(false)
  }
}

// MAL — rechazo sin manejar si la subida falla
const handleEntregar = async () => {
  const archivos = await subirArchivos(seleccion)
  await entregar.mutateAsync({ tareaId, archivos })
}
```

### Manejo de errores en el backend (la regla es la contraria)

- `core/` y `adapters/` **sí lanzan** errores tipados (`AppError` con `codigo` y estado HTTP).
- Un único envoltorio en `handlers/` los captura y responde `{ "error": { "codigo", "mensaje" } }`.
- Los handlers no llevan `try/catch` propios salvo para traducir un error de proveedor a `AppError`.
- En `workers/`, un error se deja propagar para que pg-boss reintente (3 veces, con espera exponencial) y después lo mande a la cola de fallidos. Nunca se traga un error en silencio.
- Los errores de Prisma (violación de unicidad, registro inexistente) se traducen a `AppError` dentro de `adapters/db`; ningún otro archivo conoce los códigos de Prisma.

### Valores por defecto (explícitos, no silenciosos)

- **BIEN:** `tarea.instrucciones ?? ""` — cadena vacía es un valor válido para un campo de texto
- **BIEN:** `usuario.fotoUrl ?? inicialesDe(usuario.nombre)` — cadena de respaldo explícita
- **MAL:** `const entregas = data ?? []` y luego iterar — oculta que faltan datos
- **MEJOR:** `if (!data) return <EstadoVacio />` y después usar `data` directamente
- **Nunca** pongas un valor por defecto a `estadoPago`, `accesoRestringido`, `rol` o `calificacion` en el frontend. Si faltan, es un error, no un vacío.

## Claude Code

- Usa el modo plan para: una funcionalidad completa, cualquier cambio en `middleware/`, `adapters/auth`, `infra/` o migraciones, y cambios que toquen más de un dominio.
- Orden de implementación: esquemas en `shared/` → `core/` con pruebas → migración de Prisma → `adapters/` → `handlers/` → `workers/` → módulo de `features/`.
- Sin preguntar: `lint`, `test`, `build`, `prisma generate`, `prisma validate`, `prisma format`, `docker compose up/ps/logs` en local y git de solo lectura.
- Preguntando antes: `prisma migrate dev`, `prisma migrate reset`, `docker compose down -v`, cualquier SSH o despliegue, `git commit`, `git push`, instalar dependencias, borrar archivos. Nunca contra `prod`. No leas ni imprimas `.env` ni secretos.
- Tras cada cambio: `lint` y la suite del módulo afectado (la completa del paquete, una vez por subentrega: `AGENTS.md`, "Suites por ronda"); `build` si tocaste `shared/`; `prisma validate` si tocaste el esquema. Si no pudiste verificar, dilo.
- Para explorar el repositorio, usa subagentes y conserva solo el resumen.
- Si el humano corrige dos veces lo mismo, propón agregar la regla aquí o en `AGENTS.md`.

## Lo que no se hace

- No uses ni propongas AWS ni ningún proveedor fuera de los aprobados (DigitalOcean, Cloudflare, Resend y un proveedor alojado de BigBlueButton aprobado por escrito por el humano; `AGENTS.md`, regla 11)
- No envíes correos ni escribas notificaciones fuera de `adapters/notifier`; no uses SMTP ni otra librería de correo
- No guardes el token de acceso en `localStorage` ni en `sessionStorage`
- No importes Prisma fuera de `adapters/db` ni escribas consultas dentro de un ciclo

- No agregues modo oscuro
- No uses el aspecto por defecto de shadcn/ui ni una paleta neutra en blanco y negro
- No uses vidrio fuera de las reglas de legibilidad, movimiento y alcance de `docs/DESIGN.md`
- No imites a Google Classroom
- No pongas tipos en archivos de hooks ni declares a mano tipos que ya existen en `shared/`
- No dupliques datos entre módulos
- No uses modales cuando una interfaz en línea o un popover funcionan. Excepciones del PRD: el modal de cálculo de calificación y las confirmaciones de acciones destructivas o sensibles (restringir acceso, dar de baja, cambio masivo de estado de pago)
- No sobreconstruyas: entrega lo mínimo que cumple el requisito. Las capas del backend y la cadena de middleware **no** son sobreingeniería y no se omiten
- No lances errores fuera de hooks de TanStack Query en el frontend
- No uses if/else anidados: retornos tempranos
- No uses `?? []` para ocultar datos faltantes
- No anides ternarios en JSX: extrae a retornos tempranos o variables
- No ocultes en la interfaz lo que el backend debería negar: la seguridad va en el middleware
