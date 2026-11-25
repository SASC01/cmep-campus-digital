import { CODIGOS_ENVIVO } from "@campus/shared"

import { TEXTOS_DE_LA_CLASE } from "@/components/clase/data"

// ENVIVO-01g1 (§E7.1): los textos de la entrada al aula y de la fecha de una clase en vivo, compartidos
// por features/envivo (la página «Clases en vivo») y features/clases («Próximas clases en vivo» de los
// inicios). Se escriben solo aquí; features/envivo/data.ts toma de aquí los mismos valores.
export const TEXTOS_DE_LA_ENTRADA = {
  entrar: "Entrar",
  iniciar: "Iniciar",
  entrarOculto: (titulo: string) => `a ${titulo}`,
  fechaYHora: (fecha: string, hora: string) => `${fecha}, ${hora}`,
  insignia: (hora: string) => `En vivo hoy · ${hora}`,
  // T-29: el genérico de la entrada.
  generico: "No pudimos abrir el aula. Inténtalo de nuevo.",
} as const

const NO_DISPONIBLE =
  "Las clases en vivo no están disponibles en este momento. Inténtalo de nuevo en unos minutos."

// Los motivos de una entrada fallida, por tipo: los de una clase en vivo (§E6.B.7, T-30 a T-32 y T-35 a
// T-37) y los de una sala de la administración (§E7.6, G-06 a G-09, y T-32), con el texto fijo de un
// VALIDACION de su id.
export const MENSAJES_DE_LA_ENTRADA: Readonly<
  Record<
    "clase" | "sala",
    {
      mensajesPorCodigo: Readonly<Record<string, string>>
      textosPorCampo: Readonly<Record<string, string>>
    }
  >
> = {
  clase: {
    mensajesPorCodigo: {
      [CODIGOS_ENVIVO.CLASE_EN_VIVO_NO_INICIADA]:
        "Tu maestro todavía no inicia esta clase en vivo. Inténtalo en unos minutos.",
      [CODIGOS_ENVIVO.SALA_LLENA]: "La clase en vivo está llena. Avisa a tu maestro.",
      [CODIGOS_ENVIVO.ENVIVO_NO_DISPONIBLE]: NO_DISPONIBLE,
      [CODIGOS_ENVIVO.SESION_NO_ENCONTRADA]: "Esa clase en vivo ya no existe.",
      CLASE_ARCHIVADA: TEXTOS_DE_LA_CLASE.archivada,
      SIN_ACCESO_A_LA_CLASE: TEXTOS_DE_LA_CLASE.sinAcceso,
    },
    textosPorCampo: {
      claseId: TEXTOS_DE_LA_CLASE.sinAcceso,
      sesionEnVivoId: "Esa clase en vivo ya no existe.",
    },
  },
  sala: {
    mensajesPorCodigo: {
      [CODIGOS_ENVIVO.CLASE_EN_VIVO_NO_INICIADA]:
        "La administración todavía no inicia esta sala. Inténtalo en unos minutos.",
      [CODIGOS_ENVIVO.SALA_LLENA]: "La sala está llena. Avisa a administración.",
      [CODIGOS_ENVIVO.ENVIVO_NO_DISPONIBLE]: NO_DISPONIBLE,
      [CODIGOS_ENVIVO.SESION_NO_ENCONTRADA]: "Esa sala ya no existe.",
      [CODIGOS_ENVIVO.SIN_ACCESO_A_LA_SALA]: "No tienes acceso a esta sala.",
    },
    textosPorCampo: {
      salaId: "Esa sala ya no existe.",
    },
  },
}
