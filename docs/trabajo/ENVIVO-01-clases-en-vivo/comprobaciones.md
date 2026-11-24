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

## Comprobación 3 — MP4 por la API (pendiente)

> **Nota del orquestador (2026-11-18), sobre la comprobación 1.** El humano leyó la versión en el panel del proveedor y respondió por escrito: "Es 2.6 o mayor" (sin el número exacto). Con eso y con «firma con sha256: SUCCESS», la comprobación 1 queda cumplida (`aprobacion.md`).
