import { ArrowLeftRight, House, School, UserPlus, Users, Video, Wallet } from "lucide-react"

import type { VarianteDeClase } from "@/lib/variante-de-clase"

import type { ContextoDeRol, Destino, EnlaceDelColegio, Rol } from "./types"

// Nombre del producto, en dos colores (§D-3). Duplica TEXTOS_LOGIN.titulo de features/auth: un
// módulo de components/layout no puede importar de features/ (CLAUDE.md, regla 9; S-14).
export const NOMBRE_PRODUCTO = {
  sigla: "CMEP",
  nombre: "Campus Digital",
  monograma: "cm",
} as const

export const TEXTOS_MARCO = {
  navegacion: "Navegación principal",
  cerrarSesion: "Cerrar sesión",
  enlacesDelColegio: "Enlaces del colegio",
  // CLASES-02d (§D-2D1): la lista de clases de la barra lateral.
  misClases: "Mis clases",
  verTodas: "Ver todas",
  reintentar: "Reintentar",
  errorClases: "No pudimos cargar tus clases.",
  cargandoClases: "Cargando tus clases",
} as const

// CLASES-02d (§D-2D1, DESIGN.md §7.4 y §7.6): color de la insignia de cada clase, el mismo de su tarjeta. La
// blanca no lleva fondo aquí: el vidrio fuerte va de base en lista-de-clases.tsx (V-07 de styles/clases-r1,
// como TarjetaClase).
export const INSIGNIA_POR_VARIANTE: Record<VarianteDeClase, string> = {
  verde: "bg-brand text-brand-foreground",
  azul: "bg-accent text-accent-foreground",
  blanca: "text-foreground",
}

// Espaciado entre barra superior, contenido y pie (§D-3, DESIGN.md §5): 20 px para estudiante y
// maestro, 16 px en el administrador. Propuesta: el maestro pasa de 24 a 20 px.
export const ESPACIADO_POR_ROL: Record<Rol, string> = {
  estudiante: "gap-5",
  maestro: "gap-5",
  admin: "gap-4",
}

// Contexto de material y densidad por rol (§D-3 y §D-4): solo el administrador es denso y opaco.
export const CONTEXTO_POR_ROL: Record<Rol, ContextoDeRol> = {
  estudiante: {},
  maestro: {},
  admin: { material: "opaco", densidad: "densa" },
}

// Un solo destino por rol (respuesta 1 de plan.md; recordatorio en la hoja, H-12). Duplica las
// rutas de RUTA_POR_ROL de features/auth/data.ts (S-14).
export const DESTINOS_POR_ROL: Record<Rol, readonly Destino[]> = {
  estudiante: [{ etiqueta: "Inicio", ruta: "/estudiante", icono: House, coincidencia: "exacta" }],
  maestro: [{ etiqueta: "Inicio", ruta: "/maestro", icono: House, coincidencia: "exacta" }],
  // AUTH-03b: el admin gana "Maestros" (/admin/maestros), enlaces de registro e invitación masiva.
  // CLASES-02c (P-07 a): "Clases" lleva a la lista institucional y queda activo en sus subrutas.
  // ADMIN-01f (§D-11, Enmienda 1): "Cuentas" pasa a "Inicio" (el dashboard, solo en /admin exacto) y
  // entra "Usuarios", activo también en la ficha de una cuenta. ADMIN-01g (ADM-1G13): suman "Estado de
  // pago" y "Movimientos", exactos, en el orden final: Inicio, Usuarios, Estado de pago, Clases,
  // Maestros, Movimientos.
  admin: [
    { etiqueta: "Inicio", ruta: "/admin", icono: House, coincidencia: "exacta" },
    { etiqueta: "Usuarios", ruta: "/admin/usuarios", icono: Users, coincidencia: "prefijo" },
    {
      etiqueta: "Estado de pago",
      ruta: "/admin/estado-pago",
      icono: Wallet,
      coincidencia: "exacta",
    },
    { etiqueta: "Clases", ruta: "/admin/clases", icono: School, coincidencia: "prefijo" },
    { etiqueta: "Maestros", ruta: "/admin/maestros", icono: UserPlus, coincidencia: "exacta" },
    {
      etiqueta: "Movimientos",
      ruta: "/admin/movimientos",
      icono: ArrowLeftRight,
      coincidencia: "exacta",
    },
    // ENVIVO-01h (§E8.1, S-01): «En vivo», al final, activo en sus subrutas (las salas).
    { etiqueta: "En vivo", ruta: "/admin/en-vivo", icono: Video, coincidencia: "prefijo" },
  ],
}

// Rutas con los orbes en movimiento (S-03); orbesEnMovimiento normaliza antes de comparar.
export const RUTAS_CON_ORBES_EN_MOVIMIENTO = ["/login", "/estudiante", "/maestro"] as const

export const NOMBRE_DEL_COLEGIO = "Colegio Mexicano de Estudios de Posgrado Jurídicos y Económicos"

// Enlaces del pie (decisión del humano, 2026-09-27; regla final, cierre de 01b). Para publicar uno,
// escribe su URL completa, absoluta, con esquema https:, mailto: o tel:, tal como la usará el
// navegador: el analizador de URL no debe cambiarle nada (salvo la barra final de un dominio sin
// ruta) y no debe llevar usuario ni contraseña antes del dominio. Las demás URL se ven como
// marcador en desarrollo y no se muestran en el build de producción. Nunca uses "#".
export const ENLACES_DEL_COLEGIO: readonly EnlaceDelColegio[] = [
  { texto: "Sitio web", url: null },
  { texto: "Facebook", url: null },
  { texto: "Contacto", url: null },
  { texto: "Aviso de privacidad", url: null },
]
