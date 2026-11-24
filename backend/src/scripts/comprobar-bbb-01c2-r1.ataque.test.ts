import { createHash } from "node:crypto"

import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../config/envivo.js"
import { ejecutarComprobacion } from "./comprobar-bbb.js"

// ENVIVO-01c2, ronda 1 del tester: el script hereda los dos remedios del adaptador (no se tocó).
// Respuestas con raíz <root> y el nombre de la sala de `crear` firmado con +. fetch falso; nunca el
// proveedor ni backend/.env.

const HOST = "aula-atq-e2.prueba"
const SECRETO = "8cd8ef52e8e101574e400365b55e11a6"
const RECORD_ID = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"

const opciones: OpcionesDeEnVivo = {
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
}

const raiz = (cuerpo: string) =>
  new Response(`<?xml version="1.0"?><root>${cuerpo}</root>`, {
    status: 200,
    headers: { "content-type": "text/xml" },
  })

const grabacion = (recordId: string, meetingId: string) =>
  `<recording><recordID>${recordId}</recordID><meetingID>${meetingId}</meetingID><state>published</state><startTime>1700000000000</startTime><endTime>1700000600000</endTime><playback><format><type>video</type><url>https://${HOST}/presentation/${recordId}/video/webcams.mp4</url></format></playback></recording>`

const correr = async (
  argumentos: string[],
  responder: (url: string) => Response,
  produccion = false,
) => {
  const salida: string[] = []
  const peticiones: string[] = []
  const codigo = await ejecutarComprobacion(argumentos, {
    opciones,
    produccion,
    fetch: (async (entrada: string | URL | Request) => {
      const url = String(entrada)
      peticiones.push(url)
      return responder(url)
    }) as typeof globalThis.fetch,
    escribir: (linea) => salida.push(linea),
    aleatorio: () => "Q2h8xYk3_Lm-9pZtR4sVwA",
  })
  return { codigo, salida, peticiones }
}

describe("ATQ-VIVO-E10: el script con respuestas <root>", () => {
  it("ATQ-VIVO-E10a: grabaciones lee la lista dentro de <root> e imprime lo que pide §D-1", async () => {
    const r = await correr(["grabaciones", "campus-prueba-Q2h8xYk3_Lm-9pZtR4sVwA"], () =>
      raiz(
        `<returncode>SUCCESS</returncode><recordings>${grabacion(RECORD_ID, "campus-prueba-Q2h8xYk3_Lm-9pZtR4sVwA")}</recordings>`,
      ),
    )
    expect(r.codigo).toBe(0)
    expect(r.salida).toContain(`recordID: ${RECORD_ID}`)
    expect(r.salida).toContain("state: published")
    expect(r.salida.join("\n")).not.toContain(HOST)
  })

  it("ATQ-VIVO-E10b: borrar con <root> borra una sola vez, con el recordID exacto, solo una grabación de prueba", async () => {
    const prueba = await correr(["borrar", RECORD_ID], (url) =>
      url.includes("/api/getRecordings")
        ? raiz(
            `<returncode>SUCCESS</returncode><recordings>${grabacion(`${RECORD_ID}0`, "campus-prueba-otra")}${grabacion(RECORD_ID, "campus-prueba-abc")}</recordings>`,
          )
        : raiz("<returncode>SUCCESS</returncode><deleted>true</deleted>"),
    )
    const borrados = prueba.peticiones.filter((u) => u.includes("/api/deleteRecordings"))
    expect(prueba.codigo).toBe(0)
    expect(borrados).toHaveLength(1)
    expect(new URL(borrados[0] as string).searchParams.getAll("recordID")).toEqual([RECORD_ID])
    expect(prueba.salida).toEqual(["borrada: sí", "returncode: SUCCESS"])

    const deClase = await correr(["borrar", RECORD_ID], () =>
      raiz(
        `<returncode>SUCCESS</returncode><recordings>${grabacion(RECORD_ID, "clase-real")}</recordings>`,
      ),
    )
    expect(deClase.peticiones.filter((u) => u.includes("/api/deleteRecordings"))).toHaveLength(0)
    expect(deClase.codigo).toBe(1)

    const enProduccion = await correr(
      ["borrar", RECORD_ID],
      () => raiz("<returncode>SUCCESS</returncode>"),
      true,
    )
    expect(enProduccion.peticiones).toHaveLength(0)
    expect(enProduccion.codigo).toBe(1)
  })

  it("ATQ-VIVO-E10c: un getRecordings con <root> y <response> a la vez es 503: borrar no borra", async () => {
    const r = await correr(
      ["borrar", RECORD_ID],
      () =>
        new Response(
          `<root><returncode>SUCCESS</returncode><recordings>${grabacion(RECORD_ID, "campus-prueba-abc")}</recordings></root><response><returncode>SUCCESS</returncode></response>`,
          { status: 200 },
        ),
    )
    expect(r.peticiones.filter((u) => u.includes("/api/deleteRecordings"))).toHaveLength(0)
    expect(r.codigo).toBe(1)
  })

  it("ATQ-VIVO-E10d: crear firma el nombre de la sala con + e imprime un solo enlace de moderador, con fullName con +", async () => {
    const r = await correr(["crear"], () =>
      raiz("<returncode>SUCCESS</returncode><createTime>1700000000000</createTime>"),
    )
    expect(r.codigo).toBe(0)
    const crear = r.peticiones[0] ?? ""
    expect(crear).toContain("name=Campus+Digital%3A+sala+de+prueba")
    const consulta = crear.slice(crear.indexOf("?") + 1).replace(/&checksum=[0-9a-f]+$/u, "")
    expect(new URL(crear).searchParams.get("checksum")).toBe(
      createHash("sha256").update(`create${consulta}${SECRETO}`).digest("hex"),
    )
    const conUrl = r.salida.filter((linea) => linea.includes("://"))
    expect(conUrl).toHaveLength(1)
    const enlace = new URL(conUrl[0] as string)
    expect(enlace.searchParams.get("role")).toBe("MODERATOR")
    expect(conUrl[0]).toContain("fullName=Prueba+de+Campus+Digital")
    expect(enlace.searchParams.get("fullName")).toBe("Prueba de Campus Digital")
  })
})
