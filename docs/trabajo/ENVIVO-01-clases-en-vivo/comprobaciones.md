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

## Comprobación 3 — MP4 por la API (pendiente)

> **Nota del orquestador (2026-11-18), sobre la comprobación 1.** El humano leyó la versión en el panel del proveedor y respondió por escrito: "Es 2.6 o mayor" (sin el número exacto). Con eso y con «firma con sha256: SUCCESS», la comprobación 1 queda cumplida (`aprobacion.md`).
