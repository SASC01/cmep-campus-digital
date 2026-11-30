import { inject } from "vitest"

import { validarUrlDePruebas, variablesDeEntorno } from "./entorno-de-pruebas.js"

// Corre en cada proceso de prueba antes de cada archivo. Toma el entorno de test/global-setup.ts y lo
// escribe en process.env por encima de lo que venga de la terminal: config/env.ts y los procesos hijos
// (api-real, logs-r2, seed:admin) usan así la base desechable. backend/.env ya no se lee (CHORE-01).
const entorno = inject("entornoDePruebas")

if (!entorno) {
  throw new Error(
    "Falta la base de pruebas: corre las pruebas con npm test o npx vitest desde backend/, que la levantan con Testcontainers (test/global-setup.ts).",
  )
}

const problema = validarUrlDePruebas(entorno.databaseUrl)

if (problema !== null) {
  throw new Error(`Guarda de la base de pruebas: ${problema}. No se ejecutó ninguna prueba.`)
}

// ENVIVO-01a (N-15): la cuenta de BigBlueButton que venga de la terminal no llega a ninguna prueba ni a
// los procesos hijos que heredan process.env (api-real, logs, arranque): sin ella, ninguna prueba
// puede llamar al proveedor (las que lo necesitan usan el doble o un fetch falso). También las
// opcionales (O-02 de la ronda 1): una heredada e inválida tumbaría a los hijos que validan el entorno.
for (const nombre of [
  "BBB_URL",
  "BBB_SECRET",
  "BBB_CHECKSUM",
  "ENVIVO_CUPO_POR_SALA",
  "GRABACION_TAMANO_MAXIMO_MB",
]) {
  delete process.env[nombre]
}

Object.assign(process.env, variablesDeEntorno(entorno))
