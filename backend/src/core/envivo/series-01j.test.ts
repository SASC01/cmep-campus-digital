import {
  DIAS_MAXIMOS_DE_ANTICIPACION,
  DIAS_MAXIMOS_DE_ANTICIPACION_DE_LA_SERIE,
  diaDeLaSemana,
  editarSiguientesSchema,
  esZonaValida,
  expandirSerie,
  fechaLocal,
  fechaMaximaDeFin,
  horaLocal,
  instanteLocal,
  programarSerieSchema,
  revisarSerie,
  serieProgramadaRespuestaSchema,
  sesionEnVivoSchema,
  siguientesCanceladasRespuestaSchema,
  siguientesEditadasRespuestaSchema,
  sumarDias,
  zonaSchema,
} from "@campus/shared"
import { describe, expect, it } from "vitest"
import type { z } from "zod"

import { AppError } from "../errores.js"
import {
  decidirOperacionDeCola,
  diasDeLaMascara,
  mascaraDeDias,
  planearCola,
  planearSerieNueva,
} from "./series.js"
import { vistaDeSesion } from "./sesiones.js"

// ENVIVO-01ja (§E10.11, VIVO-1JA-01 a 10): core/envivo/series.ts y las funciones de
// shared/serie-en-vivo.ts (shared/ no tiene pruebas propias). Todo con un `ahora` fijo.

const MINUTO = 60_000
const DIA = 24 * 60 * MINUTO
const MX = "America/Mexico_City"
const TJ = "America/Tijuana"
const NY = "America/New_York"
const MAD = "Europe/Madrid"

const iso = (instante: Date): string => instante.toISOString()

const errorDe = (accion: () => unknown): AppError => {
  try {
    accion()
  } catch (error) {
    if (error instanceof AppError) return error
    throw error
  }
  throw new Error("Se esperaba un AppError y no se lanzó nada")
}

// El texto que arma validarCuerpo: la ruta de zod unida con puntos y el mensaje.
const primerError = (schema: z.ZodType, valor: unknown): string => {
  const resultado = schema.safeParse(valor)
  if (resultado.success) throw new Error("Se esperaba un error de validación")
  const [incidencia] = resultado.error.issues
  if (!incidencia) throw new Error("Sin incidencias")
  return `${incidencia.path.map(String).join(".") || "cuerpo"}: ${incidencia.message}`
}

describe("VIVO-1JA-01: mascaraDeDias y diasDeLaMascara", () => {
  it("[1, 3, 5] ⇔ 21, los 7 ⇔ 127, [7] ⇔ 64, en orden; 0 y 128 dan []", () => {
    expect(mascaraDeDias([1, 3, 5])).toBe(21)
    expect(mascaraDeDias([1, 2, 3, 4, 5, 6, 7])).toBe(127)
    expect(mascaraDeDias([7])).toBe(64)
    expect(diasDeLaMascara(21)).toEqual([1, 3, 5])
    expect(diasDeLaMascara(127)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(diasDeLaMascara(64)).toEqual([7])
    expect(diasDeLaMascara(mascaraDeDias([5, 1, 3]))).toEqual([1, 3, 5])
    expect(diasDeLaMascara(0)).toEqual([])
    expect(diasDeLaMascara(128)).toEqual([])
  })
})

// La regla de §E10.4 vuelta a escribir para la prueba por propiedad: la hora local de un instante.
const local = (instante: Date, zona: string): string =>
  `${fechaLocal(instante, zona)} ${horaLocal(instante, zona)}`

// Todos los instantes, cada minuto de [desde − 1 día, hasta + 1 día], cuya hora local es la pedida.
const minutosDelDia = (fecha: string): string[] => {
  const horas: string[] = []
  for (let minuto = 0; minuto < 24 * 60; minuto++) {
    const hora = String(Math.floor(minuto / 60)).padStart(2, "0")
    const minutos = String(minuto % 60).padStart(2, "0")
    horas.push(`${hora}:${minutos}`)
  }
  return horas.map((hora) => `${fecha} ${hora}`)
}

const indiceDeInstantes = (fecha: string, zona: string): Map<string, number[]> => {
  const [ano, mes, dia] = fecha.split("-").map(Number) as [number, number, number]
  const desde = Date.UTC(ano, mes - 1, dia) - 2 * DIA
  const indice = new Map<string, number[]>()
  for (let instante = desde; instante <= desde + 5 * DIA; instante += MINUTO) {
    const clave = local(new Date(instante), zona)
    indice.set(clave, [...(indice.get(clave) ?? []), instante])
  }
  return indice
}

// La copia con la regla «la más tardía»: el control de la hora repetida.
const instanteLocalMasTardio = (fecha: string, hora: string, zona: string): Date => {
  const temprano = instanteLocal(fecha, hora, zona)
  const otro = new Date(temprano.getTime() + 60 * MINUTO)
  return local(otro, zona) === `${fecha} ${hora}` ? otro : temprano
}

describe("VIVO-1JA-02: instanteLocal, fechaLocal y horaLocal", () => {
  it("los ejemplos fijos de §E10.11", () => {
    expect(iso(instanteLocal("2027-03-15", "18:00", MX))).toBe("2027-03-16T00:00:00.000Z")
    expect(iso(instanteLocal("2027-03-14", "02:30", NY))).toBe("2027-03-14T07:30:00.000Z")
    expect(local(instanteLocal("2027-03-14", "02:30", NY), NY)).toBe("2027-03-14 03:30")
    expect(iso(instanteLocal("2027-11-07", "01:30", NY))).toBe("2027-11-07T05:30:00.000Z")
    expect(iso(instanteLocal("2027-03-28", "02:30", MAD))).toBe("2027-03-28T01:30:00.000Z")
    expect(iso(instanteLocal("2027-10-31", "02:30", MAD))).toBe("2027-10-31T00:30:00.000Z")
    expect(iso(instanteLocal("2027-03-08", "18:00", TJ))).toBe("2027-03-09T02:00:00.000Z")
    expect(iso(instanteLocal("2027-03-15", "18:00", TJ))).toBe("2027-03-16T01:00:00.000Z")
    // Asia/Kathmandu va a +05:45; Pacific/Kiritimati a +14, un día delante de UTC.
    expect(iso(instanteLocal("2027-01-10", "09:00", "Asia/Kathmandu"))).toBe(
      "2027-01-10T03:15:00.000Z",
    )
    expect(iso(instanteLocal("2027-01-10", "09:00", "Pacific/Kiritimati"))).toBe(
      "2027-01-09T19:00:00.000Z",
    )
    expect(fechaLocal(new Date("2027-01-09T19:00:00.000Z"), "Pacific/Kiritimati")).toBe(
      "2027-01-10",
    )
  })

  it("DH-67 (b): el lunes 2027-03-08 a las 06:30 UTC es domingo a las 22:30 en Tijuana", () => {
    const instante = new Date("2027-03-08T06:30:00.000Z")
    expect(fechaLocal(instante, MX)).toBe("2027-03-08")
    expect(horaLocal(instante, MX)).toBe("00:30")
    expect(fechaLocal(instante, TJ)).toBe("2027-03-07")
    expect(horaLocal(instante, TJ)).toBe("22:30")
  })

  it.each([
    [NY, "2027-03-14"],
    [NY, "2027-11-07"],
    [MAD, "2027-03-28"],
    [MAD, "2027-10-31"],
    [TJ, "2027-03-14"],
    [TJ, "2027-11-07"],
    ["Australia/Lord_Howe", "2027-04-04"],
    ["Australia/Lord_Howe", "2027-10-03"],
  ])("la regla por propiedad en cada minuto del día de cambio (%s, %s)", (zona, fecha) => {
    const indice = indiceDeInstantes(fecha, zona)
    let unaVez = 0
    let dosVeces = 0
    let ninguna = 0
    for (const clave of minutosDelDia(fecha)) {
      const [, hora] = clave.split(" ") as [string, string]
      const resultado = instanteLocal(fecha, hora, zona).getTime()
      const existentes = indice.get(clave) ?? []
      if (existentes.length === 1) {
        unaVez++
        expect(resultado).toBe(existentes[0])
      } else if (existentes.length >= 2) {
        dosVeces++
        expect(resultado).toBe(Math.min(...existentes))
      } else {
        ninguna++
        // ingenuo − d1: la hora local es la pedida más el salto (el desfase de después menos el de antes).
        const [ano, mes, dia] = fecha.split("-").map(Number) as [number, number, number]
        const [h, m] = hora.split(":").map(Number) as [number, number]
        const ingenuo = Date.UTC(ano, mes - 1, dia, h, m)
        const desfase = (instante: number): number => {
          const [f, hm] = local(new Date(instante), zona).split(" ") as [string, string]
          const [a2, m2, d2] = f.split("-").map(Number) as [number, number, number]
          const [h2, mi2] = hm.split(":").map(Number) as [number, number]
          return Date.UTC(a2, m2 - 1, d2, h2, mi2) - instante
        }
        const antes = desfase(ingenuo - DIA)
        const despues = desfase(ingenuo + DIA)
        expect(resultado).toBe(ingenuo - antes)
        expect(local(new Date(resultado), zona)).toBe(
          local(new Date(ingenuo + despues - antes), "UTC"),
        )
      }
    }
    // Cada día de cambio tiene o una hora repetida o una que no existe.
    expect(unaVez).toBeGreaterThan(0)
    expect(dosVeces + ninguna).toBeGreaterThan(0)
  })

  it("control: con la regla «la más tardía», la hora repetida falla", () => {
    const tardio = instanteLocalMasTardio("2027-11-07", "01:30", NY)
    expect(iso(tardio)).toBe("2027-11-07T06:30:00.000Z")
    expect(iso(tardio)).not.toBe(iso(instanteLocal("2027-11-07", "01:30", NY)))
  })
})

describe("VIVO-1JA-03: fechaMaximaDeFin, sumarDias y diaDeLaSemana", () => {
  it("seis meses de calendario, con el día recortado al último del mes", () => {
    expect(fechaMaximaDeFin("2026-08-31")).toBe("2027-02-28")
    expect(fechaMaximaDeFin("2027-08-31")).toBe("2028-02-29")
    expect(fechaMaximaDeFin("2026-12-15")).toBe("2027-06-15")
    expect(fechaMaximaDeFin("2026-01-31")).toBe("2026-07-31")
  })

  it("sumarDias y diaDeLaSemana cruzan fin de mes, fin de año y el 29 de febrero", () => {
    expect(sumarDias("2026-01-31", 1)).toBe("2026-02-01")
    expect(sumarDias("2026-12-31", 1)).toBe("2027-01-01")
    expect(sumarDias("2028-02-28", 1)).toBe("2028-02-29")
    expect(sumarDias("2028-02-29", 1)).toBe("2028-03-01")
    expect(sumarDias("2027-01-01", -1)).toBe("2026-12-31")
    expect(diaDeLaSemana("2026-12-07")).toBe(1)
    expect(diaDeLaSemana("2026-12-13")).toBe(7)
    expect(diaDeLaSemana("2027-01-01")).toBe(5)
    expect(diaDeLaSemana("2028-02-29")).toBe(2)
  })
})

describe("VIVO-1JA-04: expandirSerie", () => {
  const base = {
    dias: [1, 3, 5],
    hora: "18:00",
    desde: "2026-12-07",
    hasta: "2026-12-18",
    zona: MX,
    fechasOcupadas: new Set<string>(),
  }

  it("lunes, miércoles y viernes de dos semanas ⇒ 6, en orden, uno por fecha", () => {
    const inicios = expandirSerie(base)
    expect(inicios.map((inicio) => fechaLocal(inicio, MX))).toEqual([
      "2026-12-07",
      "2026-12-09",
      "2026-12-11",
      "2026-12-14",
      "2026-12-16",
      "2026-12-18",
    ])
    expect(inicios.every((inicio) => horaLocal(inicio, MX) === "18:00")).toBe(true)
    expect(expandirSerie({ ...base, fechasOcupadas: new Set(["2026-12-09"]) })).toHaveLength(5)
  })

  it("en Tijuana, cruzando el 2027-03-14, la hora local se mantiene y el UTC cambia", () => {
    const inicios = expandirSerie({
      ...base,
      dias: [1],
      desde: "2027-03-08",
      hasta: "2027-03-15",
      zona: TJ,
    })
    expect(inicios.map(iso)).toEqual(["2027-03-09T02:00:00.000Z", "2027-03-16T01:00:00.000Z"])
    expect(inicios.every((inicio) => horaLocal(inicio, TJ) === "18:00")).toBe(true)
  })

  it("desde = hasta: 1 si el día está en dias y 0 si no", () => {
    expect(expandirSerie({ ...base, desde: "2026-12-07", hasta: "2026-12-07" })).toHaveLength(1)
    expect(expandirSerie({ ...base, desde: "2026-12-08", hasta: "2026-12-08" })).toHaveLength(0)
  })
})

describe("VIVO-1JA-05: revisarSerie, con ahora fijo", () => {
  // Lunes 2026-12-07 a las 20:00 en la Ciudad de México (02:00 UTC del martes).
  const AHORA = new Date("2026-12-08T02:00:00.000Z")
  const base = {
    dias: [1, 3, 5],
    hora: "18:00",
    desde: "2026-12-07",
    hasta: "2026-12-18",
    zona: MX,
    ahora: AHORA,
    fechasOcupadas: new Set<string>(),
    modo: "nueva" as const,
  }

  it("cada error, en el orden de §E10.6, con su campo y su texto exacto", () => {
    expect(revisarSerie({ ...base, hasta: "2026-12-06" })).toEqual({
      tipo: "error",
      campo: "hasta",
      mensaje: "La fecha de fin debe ser igual o posterior a la de inicio",
    })
    expect(revisarSerie({ ...base, hasta: "2027-06-08" })).toEqual({
      tipo: "error",
      campo: "hasta",
      mensaje: "La serie puede durar hasta 6 meses",
    })
    // Las fechas van antes que «antes de hoy».
    expect(revisarSerie({ ...base, desde: "2026-12-06", hasta: "2026-12-05" })).toMatchObject({
      campo: "hasta",
    })
    expect(revisarSerie({ ...base, desde: "2026-12-06" })).toEqual({
      tipo: "error",
      campo: "desde",
      mensaje: "La fecha de inicio no puede ser anterior a hoy",
    })
    expect(revisarSerie({ ...base, dias: [2], desde: "2026-12-07", hasta: "2026-12-07" })).toEqual({
      tipo: "error",
      campo: "hasta",
      mensaje: "No hay ninguna clase en esos días entre las dos fechas",
    })
  })

  it("desde = hoy con la hora de hoy ya pasada: la primera es la siguiente fecha, sin error", () => {
    const resultado = revisarSerie(base)
    if (resultado.tipo !== "ok") throw new Error(`Se esperaba ok: ${resultado.mensaje}`)
    expect(fechaLocal(resultado.inicios[0] as Date, MX)).toBe("2026-12-09")
    expect(resultado.inicios).toHaveLength(5)
  })

  it("el borde de 366 días: pasa a 366 días justos y falla un minuto después", () => {
    // La sesión del viernes 2027-12-03 a las 18:00 en MX es 2027-12-04T00:00Z.
    const sesion = instanteLocal("2027-12-03", "18:00", MX)
    const justo = new Date(sesion.getTime() - DIAS_MAXIMOS_DE_ANTICIPACION * DIA)
    const datos = { ...base, dias: [5], desde: "2027-12-03", hasta: "2027-12-03" }
    expect(revisarSerie({ ...datos, ahora: justo })).toMatchObject({ tipo: "ok" })
    expect(revisarSerie({ ...datos, ahora: new Date(justo.getTime() - MINUTO) })).toEqual({
      tipo: "error",
      campo: "hasta",
      mensaje: "La serie se puede programar hasta 366 días adelante",
    })
    expect(DIAS_MAXIMOS_DE_ANTICIPACION_DE_LA_SERIE).toBe(DIAS_MAXIMOS_DE_ANTICIPACION)
  })

  it("en «cola», «antes de hoy» no aplica y los textos son los de «esta clase»", () => {
    const cola = { ...base, modo: "cola" as const }
    expect(revisarSerie({ ...cola, desde: "2026-12-01" })).toMatchObject({ tipo: "ok" })
    expect(revisarSerie({ ...cola, hasta: "2026-12-06" })).toEqual({
      tipo: "error",
      campo: "hasta",
      mensaje: "La fecha de fin debe ser igual o posterior a la de esta clase",
    })
    expect(revisarSerie({ ...cola, hasta: "2027-06-08" })).toEqual({
      tipo: "error",
      campo: "hasta",
      mensaje: "La serie puede durar hasta 6 meses desde esta clase",
    })
  })

  it("la serie más larga da una sesión por día entre las dos fechas, nunca más de 185", () => {
    const desde = "2026-12-08"
    const hasta = fechaMaximaDeFin(desde)
    const resultado = revisarSerie({ ...base, dias: [1, 2, 3, 4, 5, 6, 7], desde, hasta })
    if (resultado.tipo !== "ok") throw new Error(`Se esperaba ok: ${resultado.mensaje}`)
    const dias = (Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / DIA + 1
    expect(resultado.inicios).toHaveLength(dias)
    expect(resultado.inicios.length).toBeLessThanOrEqual(185)
  })
})

describe("VIVO-1JA-06: esZonaValida y zonaSchema", () => {
  it("acepta las zonas IANA y rechaza las que no lo son", () => {
    expect(esZonaValida("America/Mexico_City")).toBe(true)
    expect(esZonaValida("UTC")).toBe(true)
    expect(esZonaValida("Etc/GMT+5")).toBe(true)
    expect(esZonaValida("Marte/Olimpo")).toBe(false)
    expect(esZonaValida("")).toBe(false)
    expect(esZonaValida("America/Mexico_City ")).toBe(false)
    expect(zonaSchema.safeParse("a".repeat(65)).success).toBe(false)
    expect(zonaSchema.safeParse(MX).success).toBe(true)
  })
})

describe("VIVO-1JA-07: planearSerieNueva y planearCola", () => {
  const AHORA = new Date("2026-12-08T02:00:00.000Z")
  const datos = {
    titulo: "Álgebra",
    duracionMinutos: 50,
    dias: [1, 3, 5],
    hora: "18:00",
    desde: "2026-12-07",
    hasta: "2026-12-18",
    zona: MX,
    ahora: AHORA,
  }

  it("lanzan VALIDACION con «campo: texto»", () => {
    const error = errorDe(() => planearSerieNueva({ ...datos, dias: [2], hasta: "2026-12-07" }))
    expect(error.codigo).toBe("VALIDACION")
    expect(error.estado).toBe(400)
    expect(error.message).toBe("hasta: No hay ninguna clase en esos días entre las dos fechas")
    expect(errorDe(() => planearSerieNueva({ ...datos, desde: "2026-12-06" })).message).toBe(
      "desde: La fecha de inicio no puede ser anterior a hoy",
    )
    const cola = errorDe(() =>
      planearCola({ ...datos, hasta: "2026-12-01", fechasOcupadas: new Set() }),
    )
    expect(cola.message).toBe(
      "hasta: La fecha de fin debe ser igual o posterior a la de esta clase",
    )
  })

  it("el título vacío da el texto de hoy de validarSesion", () => {
    expect(errorDe(() => planearSerieNueva({ ...datos, titulo: "   " })).message).toBe(
      "Escribe el título de la clase en vivo",
    )
  })

  it("cada sesión lleva terminaEn = inicio + duración, y la máscara de los días", () => {
    const plan = planearSerieNueva(datos)
    expect(plan.mascara).toBe(21)
    expect(plan.titulo).toBe("Álgebra")
    expect(plan.sesiones).toHaveLength(5)
    for (const sesion of plan.sesiones) {
      expect(sesion.terminaEn.getTime() - sesion.inicio.getTime()).toBe(50 * MINUTO)
    }
    const cola = planearCola({ ...datos, fechasOcupadas: new Set(["2026-12-09"]) })
    expect(cola.sesiones.map((sesion) => fechaLocal(sesion.inicio, MX))).not.toContain("2026-12-09")
    expect(cola.sesiones).toHaveLength(4)
  })
})

describe("VIVO-1JA-08: decidirOperacionDeCola, con ahora fijo", () => {
  const AHORA = new Date("2026-12-08T02:00:00.000Z")
  const futura = new Date(AHORA.getTime() + DIA)
  const pasada = new Date(AHORA.getTime() - MINUTO)
  const ancla = {
    abiertaEn: null,
    terminaEn: futura,
    cerradaEn: null,
    serie: { version: 3 },
  }
  const codigo = (datos: Parameters<typeof decidirOperacionDeCola>[0]): string =>
    errorDe(() => decidirOperacionDeCola(datos)).codigo

  it("el orden: 404, sin serie, abierta, terminada y otra versión", () => {
    expect(codigo({ ancla: null, versionEnviada: 0, ahora: AHORA })).toBe("SESION_NO_ENCONTRADA")
    expect(codigo({ ancla: { ...ancla, abiertaEn: AHORA, serie: null }, ahora: AHORA })).toBe(
      "SESION_SIN_SERIE",
    )
    expect(
      codigo({
        ancla: { ...ancla, abiertaEn: AHORA, terminaEn: pasada },
        versionEnviada: 9,
        ahora: AHORA,
      }),
    ).toBe("SESION_YA_INICIADA")
    expect(
      codigo({ ancla: { ...ancla, terminaEn: pasada }, versionEnviada: 9, ahora: AHORA }),
    ).toBe("SESION_TERMINADA")
    const modificada = errorDe(() =>
      decidirOperacionDeCola({ ancla, versionEnviada: 2, ahora: AHORA }),
    )
    expect(modificada.codigo).toBe("SERIE_MODIFICADA")
    expect(modificada.estado).toBe(409)
  })

  it("con terminaEn = ahora sigue en «Próximas»; sin versionEnviada no compara versiones", () => {
    expect(() =>
      decidirOperacionDeCola({
        ancla: { ...ancla, terminaEn: AHORA },
        versionEnviada: 3,
        ahora: AHORA,
      }),
    ).not.toThrow()
    expect(() => decidirOperacionDeCola({ ancla, ahora: AHORA })).not.toThrow()
  })
})

describe("VIVO-1JA-09: vistaDeSesion con la serie", () => {
  const fila = {
    id: "0b8c1b6e-0f5a-4c63-9a55-0f1f0c7d8a11",
    titulo: "Álgebra",
    inicio: new Date("2026-12-09T00:00:00.000Z"),
    duracionMinutos: 60,
    abiertaEn: null,
    version: 2,
  }
  const serie = {
    id: "5f3e3c3a-2d4b-4e6f-8a1b-9c0d1e2f3a4b",
    dias: 21,
    hasta: new Date("2026-12-18T00:00:00.000Z"),
    zona: MX,
    version: 4,
  }

  it("sin serie, el objeto de hoy, sin la llave serie", () => {
    expect(Object.keys(vistaDeSesion(fila, "maestro"))).not.toContain("serie")
    expect(Object.keys(vistaDeSesion({ ...fila, serie: null }, "estudiante"))).not.toContain(
      "serie",
    )
  })

  it("con serie: maestro y admin con version y zona; el alumno sin ninguna; pasa el esquema", () => {
    for (const relacion of ["maestro", "admin"] as const) {
      const vista = vistaDeSesion({ ...fila, serie }, relacion)
      expect(vista.serie).toEqual({
        id: serie.id,
        dias: [1, 3, 5],
        hasta: "2026-12-18",
        zona: MX,
        version: 4,
      })
      expect(sesionEnVivoSchema.parse(vista)).toEqual(vista)
    }
    const alumno = vistaDeSesion({ ...fila, serie }, "estudiante")
    expect(Object.keys(alumno.serie ?? {}).sort()).toEqual(["dias", "hasta", "id"])
    expect(sesionEnVivoSchema.parse(alumno)).toEqual(alumno)
  })
})

describe("VIVO-1JA-10: los esquemas de shared/", () => {
  const serie = {
    titulo: "Álgebra",
    dias: [1, 3, 5],
    hora: "18:00",
    desde: "2026-12-07",
    hasta: "2026-12-18",
    zona: MX,
  }

  it("dias: el texto exacto que arma validarCuerpo (N-34)", () => {
    for (const dias of [[], [1, 1], "1", [1, 2, 3, 4, 5, 6, 7, 1]]) {
      expect(primerError(programarSerieSchema, { ...serie, dias })).toBe(
        "dias: Elige al menos un día",
      )
    }
    for (const dias of [[0], [8], [1.5], ["1"]]) {
      expect(primerError(programarSerieSchema, { ...serie, dias })).toBe(
        "dias.0: Elige al menos un día",
      )
    }
    expect(primerError(programarSerieSchema, { ...serie, dias: [1, 9] })).toBe(
      "dias.1: Elige al menos un día",
    )
  })

  it("hora, desde y hasta", () => {
    for (const hora of ["24:00", "7:00", "18:60"]) {
      expect(primerError(programarSerieSchema, { ...serie, hora })).toBe("hora: Elige la hora")
    }
    const desdeInvalido = programarSerieSchema.safeParse({ ...serie, desde: "2026-02-30" })
    expect(desdeInvalido.error?.issues.map((incidencia) => incidencia.path.join("."))).toEqual([
      "desde",
    ])
    expect(primerError(programarSerieSchema, { ...serie, hasta: "2026-12-06" })).toBe(
      "hasta: La fecha de fin debe ser igual o posterior a la de inicio",
    )
    expect(primerError(programarSerieSchema, { ...serie, hasta: "2027-06-08" })).toBe(
      "hasta: La serie puede durar hasta 6 meses",
    )
    expect(programarSerieSchema.parse(serie).duracionMinutos).toBe(60)
  })

  it("editarSiguientesSchema exige version e ignora desde y zona", () => {
    const cuerpo = {
      titulo: "Álgebra",
      duracionMinutos: 60,
      dias: [1],
      hora: "18:00",
      hasta: "2026-12-18",
    }
    expect(primerError(editarSiguientesSchema, cuerpo)).toBe(
      "version: La versión de la serie no es válida",
    )
    const leido = editarSiguientesSchema.parse({
      ...cuerpo,
      version: 0,
      desde: "2026-12-07",
      zona: TJ,
    })
    expect(Object.keys(leido)).not.toContain("desde")
    expect(Object.keys(leido)).not.toContain("zona")
  })

  it("las tres respuestas son strictObject: sin llaves de más y con ≥ 1 donde lo piden", () => {
    expect(serieProgramadaRespuestaSchema.safeParse({ sesionesProgramadas: 1 }).success).toBe(true)
    expect(serieProgramadaRespuestaSchema.safeParse({ sesionesProgramadas: 0 }).success).toBe(false)
    expect(
      serieProgramadaRespuestaSchema.safeParse({ sesionesProgramadas: 1, extra: 1 }).success,
    ).toBe(false)
    expect(
      siguientesEditadasRespuestaSchema.safeParse({
        sesionesProgramadas: 0,
        sesionesConservadas: 0,
      }).success,
    ).toBe(false)
    expect(
      siguientesEditadasRespuestaSchema.safeParse({
        sesionesProgramadas: 1,
        sesionesConservadas: 0,
        extra: 1,
      }).success,
    ).toBe(false)
    expect(
      siguientesCanceladasRespuestaSchema.safeParse({
        sesionesCanceladas: 0,
        sesionesConservadas: 0,
      }).success,
    ).toBe(false)
    expect(
      siguientesCanceladasRespuestaSchema.safeParse({
        sesionesCanceladas: 1,
        sesionesConservadas: 0,
        extra: 1,
      }).success,
    ).toBe(false)
  })
})
