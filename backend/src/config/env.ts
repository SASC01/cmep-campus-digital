import { z } from "zod"

const mensajePuerto = "debe ser un entero entre 1 y 65535"
const mensajeUrl = "debe ser una URL que empiece con postgresql:// o postgres://"

// Mismo literal que backend/.env.example. En production se rechaza (DEC-17): un despliegue que copie
// el ejemplo firmaría tokens con un secreto público del repositorio.
export const JWT_SECRET_DE_EJEMPLO = "dev_jwt_secret_de_desarrollo_no_valido_para_prod_0123456789"

const LONGITUD_MINIMA_JWT_SECRET = 32

// CLASES-d (§D-D2): las variables vacías (STORAGE_ENDPOINT=) cuentan como ausentes.
const vacioComoAusente = (valor: unknown): unknown =>
  typeof valor === "string" && valor.trim() === "" ? undefined : valor

const textoOpcional = z.preprocess(
  vacioComoAusente,
  z.string({ error: "debe ser un texto" }).optional(),
)

const VARIABLES_DEL_ALMACEN = [
  "STORAGE_ENDPOINT",
  "STORAGE_ACCESS_KEY",
  "STORAGE_SECRET_KEY",
] as const

// ENVIVO-01a (DH-18 a): la cuenta de BigBlueButton va junta o no va, en cualquier entorno. Sin ella la
// API arranca y las clases en vivo responden 503.
const VARIABLES_DE_LA_CUENTA_DE_ENVIVO = ["BBB_URL", "BBB_SECRET"] as const

const LONGITUD_MINIMA_BBB_SECRET = 16

// Solo dígitos (O-03 de la ronda 1): z.coerce aceptaba 0x10, 1e2 y blancos alrededor, y un valor
// fraccionario daba el mismo mensaje dos veces. Una sola comprobación, un solo mensaje.
const enteroOpcionalEntre = (minimo: number, maximo: number) => {
  const mensaje = `debe ser un entero entre ${minimo} y ${maximo}`
  return z.preprocess(
    vacioComoAusente,
    z
      .string({ error: mensaje })
      .refine(
        (valor) => /^\d{1,9}$/u.test(valor) && Number(valor) >= minimo && Number(valor) <= maximo,
        mensaje,
      )
      .transform(Number)
      .optional(),
  )
}

const MENSAJE_URL_BBB = "debe ser una URL que empiece con http:// o https://"
const MENSAJE_FORMA_URL_BBB =
  "debe ser la dirección de la API, sin consulta, fragmento, usuario ni espacios"

// T-03 de la ronda 1: el adaptador firma y envía lo que arma con esta URL; una consulta, un fragmento,
// credenciales o blancos (que new URL recorta en silencio) la rompen. Se rechazan, no se corrigen.
const problemaDeUrlBbb = (valor: string): string | null => {
  if (!URL.canParse(valor)) return MENSAJE_URL_BBB
  const url = new URL(valor)
  if (url.protocol !== "https:" && url.protocol !== "http:") return MENSAJE_URL_BBB
  if (/[\s?#@]/u.test(valor) || url.username !== "" || url.password !== "") {
    return MENSAJE_FORMA_URL_BBB
  }
  return null
}

const MENSAJE_URL_PUBLICA = "debe ser una URL que empiece con http:// o https://"
const MENSAJE_FORMA_URL_PUBLICA =
  "debe ser la dirección del sitio, sin consulta, fragmento, usuario ni espacios"

// ENVIVO-01d2a (§E-01d2.T; T-50 a T-52): la regla única de URL_PUBLICA_FRONTEND, que comparten la API
// (aquí) y el worker (config/correo.ts). Nunca lanza: new URL solo corre después de URL.canParse. El
// esquema se acepta en mayúsculas; los blancos, la consulta, el fragmento y las credenciales se
// rechazan (new URL recortaría los blancos en silencio, y los enlaces de los correos y la logoutURL
// llevarían lo de más). Una ruta se acepta. Los mensajes no llevan el valor.
export const problemaDeUrlPublicaFrontend = (valor: string): string | null => {
  if (!/^https?:\/\//iu.test(valor)) return MENSAJE_URL_PUBLICA
  if (!URL.canParse(valor)) return MENSAJE_URL_PUBLICA
  if (/[\s?#@]/u.test(valor)) return MENSAJE_FORMA_URL_PUBLICA
  const url = new URL(valor)
  if (url.username !== "" || url.password !== "") return MENSAJE_FORMA_URL_PUBLICA
  return null
}

// Si la URL usa https (también HTTPS:// en mayúsculas). Nunca lanza.
export const usaHttps = (valor: string): boolean =>
  URL.canParse(valor) && new URL(valor).protocol === "https:"

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"], {
        error: "debe ser development, test o production",
      })
      .default("development"),
    HOST: z
      .string({ error: "debe ser un texto no vacío" })
      .min(1, "no puede estar vacío")
      .default("127.0.0.1"),
    PORT: z.coerce
      .number({ error: mensajePuerto })
      .int(mensajePuerto)
      .min(1, mensajePuerto)
      .max(65535, mensajePuerto)
      .default(3000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace"], {
        error: "debe ser fatal, error, warn, info, debug o trace",
      })
      .default("info"),
    DATABASE_URL: z.url({
      protocol: /^postgres(ql)?$/,
      error: (issue) => (issue.input === undefined ? "obligatoria" : mensajeUrl),
    }),
    JWT_SECRET: z
      .string({
        error: (issue) => (issue.input === undefined ? "obligatoria" : "debe ser un texto"),
      })
      .min(
        LONGITUD_MINIMA_JWT_SECRET,
        `debe tener al menos ${LONGITUD_MINIMA_JWT_SECRET} caracteres`,
      ),
    // AUTH-03c, §D-C3: cupo de invitaciones de maestro (sueltas y masivas) en una ventana móvil de
    // 24 h. Resend, plan gratuito: 100 correos por día calendario UTC.
    INVITACIONES_LIMITE_DIARIO: z.coerce
      .number({ error: "debe ser un entero entre 1 y 10000" })
      .int("debe ser un entero entre 1 y 10000")
      .min(1, "debe ser un entero entre 1 y 10000")
      .max(10_000, "debe ser un entero entre 1 y 10000")
      .default(80),
    // Almacén de archivos con protocolo S3 (MinIO en dev, R2 en prod). Las tres primeras van todas
    // o ninguna, y en production son obligatorias (superRefine). Los mensajes no llevan valores.
    STORAGE_ENDPOINT: z.preprocess(
      vacioComoAusente,
      z
        .url({
          protocol: /^https?$/,
          error: "debe ser una URL que empiece con http:// o https://",
        })
        .optional(),
    ),
    STORAGE_ACCESS_KEY: textoOpcional,
    STORAGE_SECRET_KEY: textoOpcional,
    STORAGE_REGION: z.preprocess(
      vacioComoAusente,
      z.string({ error: "debe ser un texto" }).default("us-east-1"),
    ),
    STORAGE_BUCKET_PRIVADO: z.preprocess(
      vacioComoAusente,
      z.string({ error: "debe ser un texto" }).default("campus-privado"),
    ),
    // Clases en vivo (ENVIVO-01a). Sin default en el esquema: los valores por omisión los pone
    // config/envivo.ts. https en production (superRefine); los mensajes no llevan valores.
    BBB_URL: z.preprocess(
      vacioComoAusente,
      z
        .string({ error: MENSAJE_URL_BBB })
        .superRefine((valor, ctx) => {
          const problema = problemaDeUrlBbb(valor)
          if (problema !== null) ctx.addIssue({ code: "custom", message: problema })
        })
        .optional(),
    ),
    // O-04 de la ronda 1: el secreto entra tal cual en la firma; un blanco al borde la rompe en
    // silencio.
    BBB_SECRET: z.preprocess(
      vacioComoAusente,
      z
        .string({ error: "debe ser un texto" })
        .min(
          LONGITUD_MINIMA_BBB_SECRET,
          `debe tener al menos ${LONGITUD_MINIMA_BBB_SECRET} caracteres`,
        )
        .refine((valor) => valor === valor.trim(), "no puede empezar ni terminar con espacios")
        .optional(),
    ),
    BBB_CHECKSUM: z.preprocess(
      vacioComoAusente,
      z
        .enum(["sha1", "sha256", "sha384", "sha512"], {
          error: "debe ser sha1, sha256, sha384 o sha512",
        })
        .optional(),
    ),
    ENVIVO_CUPO_POR_SALA: enteroOpcionalEntre(2, 300),
    GRABACION_TAMANO_MAXIMO_MB: enteroOpcionalEntre(1, 20_480),
    // ENVIVO-01d2a (DH-58 a): la base de la página a la que vuelve quien sale del aula (/inicio; ver
    // config/envivo.ts). Opcional; vacía o de solo blancos cuenta como ausente. En production con
    // BBB_URL es obligatoria con https (superRefine, M-06). La regla vive en un solo lugar,
    // problemaDeUrlPublicaFrontend, que también usa el worker (config/correo.ts; R-57, T-51). Los
    // mensajes no llevan valores.
    URL_PUBLICA_FRONTEND: z.preprocess(
      vacioComoAusente,
      z
        .string({ error: MENSAJE_URL_PUBLICA })
        .superRefine((valor, ctx) => {
          const problema = problemaDeUrlPublicaFrontend(valor)
          if (problema !== null) ctx.addIssue({ code: "custom", message: problema })
        })
        .optional(),
    ),
  })
  .superRefine((env, ctx) => {
    const definidas = VARIABLES_DEL_ALMACEN.filter((nombre) => env[nombre] !== undefined)
    const enProduction = env.NODE_ENV === "production"
    const incompleto = definidas.length > 0 && definidas.length < VARIABLES_DEL_ALMACEN.length
    for (const nombre of VARIABLES_DEL_ALMACEN) {
      if (env[nombre] !== undefined) continue
      if (incompleto) {
        ctx.addIssue({
          code: "custom",
          path: [nombre],
          message:
            "debe definirse junto con STORAGE_ENDPOINT, STORAGE_ACCESS_KEY y STORAGE_SECRET_KEY",
        })
        continue
      }
      if (enProduction) {
        ctx.addIssue({ code: "custom", path: [nombre], message: "obligatoria en production" })
      }
    }
  })
  .superRefine((env, ctx) => {
    const [url, secreto] = VARIABLES_DE_LA_CUENTA_DE_ENVIVO
    if (env[url] !== undefined && env[secreto] === undefined) {
      ctx.addIssue({ code: "custom", path: [secreto], message: `debe definirse junto con ${url}` })
    }
    if (env[secreto] !== undefined && env[url] === undefined) {
      ctx.addIssue({ code: "custom", path: [url], message: `debe definirse junto con ${secreto}` })
    }
    if (env.NODE_ENV !== "production" || env.BBB_URL === undefined) return
    // §E-01d2.T (hermano de T-50): si el campo ya falló, su error ya está; new URL lanzaría.
    if (problemaDeUrlBbb(env.BBB_URL) !== null) return
    if (new URL(env.BBB_URL).protocol === "https:") return
    ctx.addIssue({
      code: "custom",
      path: ["BBB_URL"],
      message: "en production debe empezar con https://",
    })
  })
  // ENVIVO-01d2a (M-06, conducta (i)): en production, con la cuenta del proveedor, la API no arranca
  // sin la URL de salida del aula con https; así DEPLOY no puede olvidarla en el entorno de la API.
  // Sin BBB_URL no hay clases en vivo y no se exige.
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production" || env.BBB_URL === undefined) return
    if (env.URL_PUBLICA_FRONTEND === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["URL_PUBLICA_FRONTEND"],
        message: "obligatoria en production con BBB_URL",
      })
      return
    }
    // T-50: si el campo ya falló, su error ya está; no se agrega otro ni se llama a new URL.
    if (problemaDeUrlPublicaFrontend(env.URL_PUBLICA_FRONTEND) !== null) return
    if (usaHttps(env.URL_PUBLICA_FRONTEND)) return
    ctx.addIssue({
      code: "custom",
      path: ["URL_PUBLICA_FRONTEND"],
      message: "en production debe empezar con https://",
    })
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return
    if (typeof env.JWT_SECRET !== "string") return
    // T-08: el literal de ejemplo con espacios alrededor sigue siendo el secreto público, y los
    // blancos no aportan entropía: se compara recortado y la longitud se mide sin espacios.
    const esElDeEjemplo = env.JWT_SECRET.trim() === JWT_SECRET_DE_EJEMPLO
    const caracteresUtiles = env.JWT_SECRET.replace(/\s/gu, "").length
    if (!esElDeEjemplo && caracteresUtiles >= LONGITUD_MINIMA_JWT_SECRET) return
    ctx.addIssue({
      code: "custom",
      path: ["JWT_SECRET"],
      message: `en production debe ser un secreto propio de al menos ${LONGITUD_MINIMA_JWT_SECRET} caracteres, distinto del de .env.example`,
    })
  })

export type Env = z.infer<typeof envSchema>

export type ResultadoEnv = { ok: true; env: Env } | { ok: false; errores: string[] }

const formatearIncidencias = (issues: readonly z.core.$ZodIssue[]): string[] =>
  issues.map((issue) => `${String(issue.path[0] ?? "(entorno)")}: ${issue.message}`)

// Pura: no toca process.env ni la salida. Los mensajes llevan el nombre de la variable y el
// motivo, nunca su valor (AGENTS.md, regla 13).
export const validarEnv = (fuente: Record<string, string | undefined>): ResultadoEnv => {
  const resultado = envSchema.safeParse(fuente)

  if (resultado.success) return { ok: true, env: resultado.data }

  return { ok: false, errores: formatearIncidencias(resultado.error.issues) }
}

// Se reexporta para config/correo.ts (DEC-12): el worker sale por el mismo camino si su
// configuración de correo es inválida.
export const salirPorConfiguracionInvalida = (errores: readonly string[]): never => {
  console.error(
    "Configuración inválida. Revisa backend/.env (si no existe, copia backend/.env.example):",
  )
  for (const error of errores) {
    console.error(`  - ${error}`)
  }

  process.exit(1)
}

export const cargarEnv = (): Env => {
  const resultado = validarEnv({ ...process.env })

  if (resultado.ok) return resultado.env

  return salirPorConfiguracionInvalida(resultado.errores)
}

// Variables que solo usan npm run seed:admin y npm run reset:admin (DEC-11). Mismos límites que los
// esquemas de shared/auth.ts (correo válido, contraseña 10-128, nombre 2-120); mensajes sin valores.
const adminEnvSchema = z.object({
  ADMIN_EMAIL: z
    .string({
      error: (issue) => (issue.input === undefined ? "obligatoria" : "debe ser un correo válido"),
    })
    .trim()
    .max(254, "debe ser un correo válido")
    .pipe(z.email("debe ser un correo válido")),
  ADMIN_PASSWORD: z
    .string({
      error: (issue) => (issue.input === undefined ? "obligatoria" : "debe ser un texto"),
    })
    .min(10, "debe tener entre 10 y 128 caracteres")
    .max(128, "debe tener entre 10 y 128 caracteres"),
  ADMIN_NOMBRE: z
    .string({
      error: (issue) => (issue.input === undefined ? "obligatoria" : "debe ser un texto"),
    })
    .trim()
    .min(2, "debe tener entre 2 y 120 caracteres")
    .max(120, "debe tener entre 2 y 120 caracteres"),
})

export type EnvAdmin = z.infer<typeof adminEnvSchema>

export type ResultadoEnvAdmin = { ok: true; env: EnvAdmin } | { ok: false; errores: string[] }

export const validarEnvAdmin = (fuente: Record<string, string | undefined>): ResultadoEnvAdmin => {
  const resultado = adminEnvSchema.safeParse(fuente)

  if (resultado.success) return { ok: true, env: resultado.data }

  return { ok: false, errores: formatearIncidencias(resultado.error.issues) }
}

export const cargarEnvAdmin = (): EnvAdmin => {
  const resultado = validarEnvAdmin({ ...process.env })

  if (resultado.ok) return resultado.env

  return salirPorConfiguracionInvalida(resultado.errores)
}
