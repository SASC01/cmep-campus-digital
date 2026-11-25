# ENVIVO-01 · Comprobaciones con la cuenta de prueba (plan §D-1)

Proveedor alojado de BigBlueButton aprobado por el humano solo para desarrollo, con su plan gratuito. Este archivo no contiene secretos, URL firmadas, `checksum` ni el host de la cuenta.

## Comprobación 1 — versión y firma (2026-11-18)

Corrida por el `programador`, desde `backend/`, después del commit de 01a (`fff958a`). Una sola ejecución de cada subcomando, sin reintentos.

### `version` (la raíz de la API, sin firma)

- Fecha y hora: 2026-11-18 11:34:32 -0600
- Comando: `npm run envivo:comprobar -- version`
- Salida:

```
> @campus/backend@0.0.0 envivo:comprobar
> tsx --env-file-if-exists=.env src/scripts/comprobar-bbb.ts version

bbbVersion: (sin dato legible)
apiVersion: 2.7
```

- Código de salida: 0

### `firma` (`getMeetings` firmado con `BBB_CHECKSUM`)

- Fecha y hora: 2026-11-18 11:34:43 -0600
- Comando: `npm run envivo:comprobar -- firma`
- Salida:

```
> @campus/backend@0.0.0 envivo:comprobar
> tsx --env-file-if-exists=.env src/scripts/comprobar-bbb.ts firma

firma con sha256: SUCCESS
```

- Código de salida: 0

### Resultado contra el criterio

- Versión: **versión ilegible**. La raíz de la API no trae `bbbVersion` legible; sí trae `apiVersion: 2.7`. Según el arbitraje, no es PARADA: el humano lee la versión de BigBlueButton en el panel del proveedor y confirma que es ≥ 2.6.
- Firma: **PASA**. `getMeetings` responde `SUCCESS` con `sha256`.
- Sin 503 ni redirecciones. Ninguna salida mostró URL, host ni secreto.

## Comprobación 2 — grabación (pendiente)

### Nota del programador (2026-11-23): `crear` falló con `checksumError`; diagnóstico y corrección ENVIVO-01c2

**Lo que pasó.** El humano corrió `npm run envivo:comprobar -- crear`, que terminó con código de salida 1:
```
Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos.
detalle: BigBlueButton create: FAILED (checksumError)
```

**Diagnóstico con el script, solo de lectura:**
- `firma` dio «firma con sha256: SUCCESS», código de salida 0. La cuenta no cambió desde el día 18.
- `grabaciones campus-prueba-diagnostico01` dio «BigBlueButton getRecordings: XML sin returncode», código de salida 1.

**Primera pasada del guion temporal de solo lectura**, autorizado por el humano. Corrió fuera del repositorio y se borró al terminar. La tabla, tal como la imprimió:
```
P1 | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey notFound | 217 bytes
P2a | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey checksumError | 193 bytes
P2b | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey notFound | 217 bytes
P3a | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey notFound | 217 bytes
P3b | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey notFound | 217 bytes
P4 | getMeetings | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey checksumError | 193 bytes
P4b | getMeetings | HTTP 200 | Content-Type text/xml | raíz response | returncode SUCCESS | messageKey ausente | 104 bytes
P6a | getRecordings | HTTP 200 | Content-Type text/xml | raíz root | returncode SUCCESS | messageKey noRecordings | 197 bytes
P6b | getRecordings | HTTP 200 | Content-Type text/xml | raíz root | returncode SUCCESS | messageKey noRecordings | 197 bytes
P7a | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey notFound | 217 bytes
P7b | getMeetingInfo | HTTP 200 | Content-Type text/xml | raíz response | returncode FAILED | messageKey notFound | 217 bytes
```

Qué es cada prueba:
- **P1:** un `meetingID` sin caracteres que se codifiquen.
- **P2a y P2b:** un `meetingID` con espacios, como `%20` y como `+`.
- **P3a y P3b:** un `:`, como `%3A` y sin codificar.
- **P4 y P4b:** `getMeetings` con la firma alterada y con la correcta.
- **P6a y P6b:** `getRecordings` con `meetingID` y sin parámetros.
- **P7a y P7b:** dos parámetros, en los dos órdenes.

**Segunda pasada** (38 peticiones, `getMeetings` y `getMeetingInfo`). La tabla, tal como la imprimió el guion:
```
C1 getMeetings control | consulta intacta | HTTP 200 | raíz response | returncode SUCCESS | messageKey ausente
C2 getMeetingInfo control | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'!' como %21 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'!' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
''' como %27 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'(' como %28 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'(' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
')' como %29 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
')' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'*' como %2A | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'*' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'~' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'~' como %7E | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'á' como %C3%A1 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'á' como %c3%a1 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'ñ' como %C3%B1 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'ü' como %C3%BC | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
U+1F600 como %F0%9F%98%80 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'+' como %2B | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'%' como %25 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'&' como %26 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'=' como %3D | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'#' como %23 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'/' como %2F | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'/' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
',' como %2C | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
',' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'@' como %40 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'@' sin codificar | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
';' como %3B | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'$' como %24 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'"' como %22 | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'<' como %3C | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
'>' como %3E | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
espacio al principio con + | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
espacio al final con + | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
dos espacios seguidos ++ | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
compuesto José Peña (O'Neil) 3°B | consulta intacta | HTTP 200 | raíz response | returncode FAILED | messageKey notFound
```
- `notFound` significa firma aceptada; `checksumError`, firma rechazada.
- El apóstrofo sin codificar no se probó: `fetch` lo vuelve `%27`, así que nunca viaja crudo.

**Conclusiones:**
- El proveedor rechaza la firma solo cuando el espacio viaja como `%20`; con `+` la acepta. El orden de los parámetros y los demás caracteres no importan.
- La comprobación 1 sigue valiendo: P4 confirma que el proveedor revisa la firma.
- `getRecordings` responde con la raíz `<root>` en lugar de `<response>`. Por eso el adaptador decía «XML sin returncode».

**Corrección:** ENVIVO-01c2 (plan §E5).
- `codificar` manda el espacio como `+`.
- `pedir` acepta como raíz exactamente una de `response` o `root`.
- Después del commit, el humano repite `crear` (§E5.5).

### Nota del programador (2026-11-24): `crear` con la corrección y `grabaciones`

**`crear` con la corrección de 01c2 (`c4b0c03`)**, según lo que el humano le informó al orquestador:
- Funcionó.
- El humano entró a la sala con el enlace de moderador unos 4 minutos. Su nombre se vio con espacios y sin `+`, así que la firma de `join` también queda confirmada (J-01).
- Terminó la sesión para todos.
- `meetingID`: `campus-prueba-gsqRlSai3_2EtHtlDVCLFA`.

**Fecha de la sesión: hay una discrepancia.** El orquestador la ubicó el 2026-11-23 hacia las 18:00. El proveedor da `startTime` 2026-11-24T23:55:32Z y `endTime` 2026-11-24T23:59:24Z, es decir, el 2026-11-24 de 17:55 a 17:59 hora del centro de México. La marca de tiempo del `recordID` coincide con el proveedor. Aquí se registran los datos del proveedor.

**Comando:** `npm run envivo:comprobar -- grabaciones campus-prueba-gsqRlSai3_2EtHtlDVCLFA`, desde `backend/`. Corrió una vez y terminó con código de salida 0. Salida literal:
```
> @campus/backend@0.0.0 envivo:comprobar
> tsx --env-file-if-exists=.env src/scripts/comprobar-bbb.ts grabaciones campus-prueba-gsqRlSai3_2EtHtlDVCLFA

recordID: 71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692
meetingID: campus-prueba-gsqRlSai3_2EtHtlDVCLFA
state: published
startTime: 2026-11-24T23:55:32.000Z
endTime: 2026-11-24T23:59:24.000Z
formato presentation: ruta /(otro)/playback/presentation/2.3/71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692; mismo host que BBB_URL: no
```

**Datos:**
- `recordID`: `71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692`.
- Grabación de 3 min 52 s.
- La lista vino dentro de `<root>` y el adaptador la leyó con `recordings/recording`, sin cambios (§E5.3).
- **Tiempo de procesamiento:** como máximo unos 4 minutos. La grabación terminó a las 23:59:24Z y ya estaba publicada cuando corrió `grabaciones`, alrededor de las 00:02Z del 2026-11-25 (`date -u` dio 00:03:35Z justo después de las dos llamadas).
- **El único formato es `presentation`** (el reproductor web 2.3), en un host distinto del de `BBB_URL`. El primer segmento de su ruta no es de los conocidos y el script lo muestra como «(otro)». No hay formato `video`.

**Resultado contra el criterio de §D-1, fila 2: PASA.** La grabación aparece con `state=published`, su `recordID`, `startTime`, `endTime` y sus formatos.

## Comprobación 3 — MP4 por la API (pendiente)

### Nota del programador (2026-11-24): `video` no encuentra un formato de video

**Comando:** `npm run envivo:comprobar -- video 71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692`, desde `backend/`. Corrió una vez y terminó con código de salida 1. Salida literal:
```
> @campus/backend@0.0.0 envivo:comprobar
> tsx --env-file-if-exists=.env src/scripts/comprobar-bbb.ts video 71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692

La grabación no tiene un formato de video. Formatos: presentation.
```

**No se pidió ningún video:** el script se detiene antes del `GET` con `Range`.

**Resultado contra el criterio de §D-1, fila 3: NO PASA, y es PARADA con decisión del humano.** El MP4 no se obtiene por la API. Las opciones del plan son otro proveedor o PB-1 (c), el reproductor del proveedor.

Antes de decidir conviene preguntar al proveedor:
- si su plan, o una opción de la cuenta, habilita el formato `video` (MP4) en las grabaciones;
- si existe otra vía documentada para descargar el MP4.

### Nota del programador (2026-11-24): `getRecordings` con `state=any`

**Motivo:** el humano lo pidió por escrito: «repite getRecordings sobre esa grabación con state=any y dime qué formatos lista, con sus URL (sin pegar firmas completas)». En el panel del proveedor vio tres formatos del plan gratuito: Presentación, Video MP4 1280x720 y Podcast. El MP4 vive en un dominio de descargas con URL firmada (`expires` y `signature`).

**Llamada:** una sola, con un guion temporal de solo lectura fuera del repositorio, borrado al terminar.
- `getRecordings` con `recordID=71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692` y `state=any`.
- La firma es la del adaptador corregido.
- `GET`, `redirect: "error"`, límite de 8 s, sin reintentos.

**Salida, tal como la imprimió el guion.** La cuenta va como `«cuenta»`. De la consulta de cada URL se imprimen solo los nombres de los parámetros, con la longitud de su valor; esta vez no trajo ninguno.
```
HTTP 200 | raíz root | returncode SUCCESS | messageKey ausente
recordings: 1
recording | recordID 71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692 | state published | published true
  format | type presentation | length 208931 | processingTime 58142 | hijos type,url,processingTime,length,size,preview
    url https://player.bmeet.net/«cuenta»/playback/presentation/2.3/71ede0e589f84b8d7f291ce6e74ab1d57e2b5892-1795564532692
```

**Lectura:**
- Con `state=any` el proveedor sigue listando solo `presentation`, sin consulta ni firma.
- El MP4 y el podcast que muestra el panel no aparecen en la API.
- **La comprobación 3 sigue en NO PASA, y es PARADA:** el humano redacta la pregunta al proveedor.

**`borrar` queda pendiente:** la grabación sigue en el proveedor. Se borra cuando se decida, después de la enmienda de arranque de 01d.

> **Nota del orquestador (2026-11-18), sobre la comprobación 1.** El humano leyó la versión en el panel del proveedor y respondió por escrito: "Es 2.6 o mayor" (sin el número exacto). Con eso y con «firma con sha256: SUCCESS», la comprobación 1 queda cumplida (`aprobacion.md`).
