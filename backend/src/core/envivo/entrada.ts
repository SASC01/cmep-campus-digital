import { FIRMA_ADMINISTRACION, type Rol } from "@campus/shared"

import type { RelacionConClase } from "../clases/pertenencia.js"
import { AppError } from "../errores.js"
import type { EstadoDeLaSala, RolEnElAula } from "./proveedor.js"

// ENVIVO-01b (§D-6, §E3.1; DH-04 y DH-06 a). Quién entra al aula, con qué rol y con qué nombre, y
// si un asistente puede entrar. El rol lo decide la relación que dejó el sexto paso, nunca el
// cliente. El cupo que recibe abrirSala es el de DH-04; el margen de los moderadores lo suma solo el
// adaptador.

export type TipoDeAula = "clase" | "sala"

const TEXTOS: Record<TipoDeAula, { noIniciada: string; llena: string }> = {
  clase: {
    noIniciada: "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
    llena: "La clase en vivo está llena. Avisa a tu maestro.",
  },
  sala: {
    noIniciada: "La administración todavía no inicia esta sala. Inténtalo en unos minutos.",
    llena: "La sala está llena. Avisa a administración.",
  },
}

export const rolEnElAula = (relacion: RelacionConClase): RolEnElAula =>
  relacion === "estudiante" ? "asistente" : "moderador"

// S-04: el nombre de la cuenta; el admin, «Administración» (como su firma).
export const nombreEnElAula = (perfil: { nombre: string; rol: Rol }): string =>
  perfil.rol === "admin" ? FIRMA_ADMINISTRACION : perfil.nombre

// Paso 1 de la regla, aparte: el handler lo pide antes de preguntar al proveedor (VIVO-1B12).
export const exigirSesionAbierta = (abiertaEn: Date | null, tipo: TipoDeAula): void => {
  if (abiertaEn === null) {
    throw new AppError("CLASE_EN_VIVO_NO_INICIADA", TEXTOS[tipo].noIniciada, 409)
  }
}

// §E3.1, en orden: (1) ningún moderador abrió la sesión; (2) el proveedor no conoce el aula (se
// cerró, venció vacía o la terminó el maestro); (3) los asistentes, sin contar a los moderadores,
// llenan el cupo; (4) entra con el createTime del aula. No exige `abierta` (running): en
// BigBlueButton es verdadero solo cuando ya entró alguien, y exigirlo daría un 409 falso entre la
// apertura del maestro y su entrada. Un conteo de moderadores mayor que el de participantes cuenta
// como cero asistentes: los conteos del proveedor pueden ir un instante desfasados.
export const decidirEntradaDeAsistente = ({
  abiertaEn,
  estado,
  cupo,
  tipo,
}: {
  abiertaEn: Date | null
  estado: EstadoDeLaSala
  cupo: number
  tipo: TipoDeAula
}): { createTime: string } => {
  const textos = TEXTOS[tipo]
  exigirSesionAbierta(abiertaEn, tipo)
  if (estado.createTime === null) {
    throw new AppError("CLASE_EN_VIVO_NO_INICIADA", textos.noIniciada, 409)
  }
  const asistentes = Math.max(0, estado.participantes - estado.moderadores)
  if (asistentes >= cupo) throw new AppError("SALA_LLENA", textos.llena, 409)
  return { createTime: estado.createTime }
}
