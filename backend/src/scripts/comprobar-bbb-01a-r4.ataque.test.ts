import { describe, expect, it } from "vitest"

import type { OpcionesDeEnVivo } from "../config/envivo.js"
import { ejecutarComprobacion } from "./comprobar-bbb.js"

// ENVIVO-01a, ronda 4 del tester, acotada a T-07: mismoRecurso y lo que depende de él en `video`.
// En las dos direcciones: un «mismo recurso» falso (deja de seguir una redirección legítima: PARADA
// falsa) y un «otro recurso» falso que lleve a algo peor que una petición de más (salir del host,
// pasar de 2 saltos, informar «al mismo host» lo que no lo es o salir con 0 sin un 200/206).
// fetch falso; nunca el proveedor ni backend/.env.

const HOST = "aula-atq4.prueba"
const SECRETO = "8cd8ef52e8e101574e400365b55e11a6"
const RECORD_ID = "f2b4e3e1a0c9d8b7a6f5e4d3c2b1a09f8e7d6c5b-1700000000000"

const opciones: OpcionesDeEnVivo = {
  url: `https://${HOST}/bigbluebutton/`,
  secreto: SECRETO,
  algoritmo: "sha256",
  cupoPorSala: 50,
  tamanoMaximoMb: 4096,
}

const xml = (cuerpo: string) =>
  new Response(`<?xml version="1.0"?><response>${cuerpo}</response>`, {
    status: 200,
    headers: { "content-type": "text/xml" },
  })

const parcial = () =>
  new Response(new Uint8Array(4), {
    status: 206,
    headers: { "content-type": "video/mp4", "content-range": "bytes 0-1023/52428800" },
  })
const salto = (location: string, status = 302) =>
  new Response(null, { status, headers: { location } })

const correrVideo = async (inicial: string, respuestas: Response[]) => {
  const cola = [...respuestas]
  const salida: string[] = []
  const delVideo: string[] = []
  const codigo = await ejecutarComprobacion(["video", RECORD_ID], {
    opciones,
    produccion: false,
    fetch: (async (entrada: string | URL | Request) => {
      const url = String(entrada)
      if (url.includes("/api/getRecordings")) {
        return xml(
          `<returncode>SUCCESS</returncode><recordings><recording><recordID>${RECORD_ID}</recordID><meetingID>campus-prueba-abc</meetingID><playback><format><type>video</type><url>${inicial.replaceAll("&", "&amp;")}</url></format></playback></recording></recordings>`,
        )
      }
      delVideo.push(url)
      const siguiente = cola.shift()
      if (siguiente === undefined) throw new Error("ATQ: petición de video no prevista")
      return siguiente
    }) as typeof globalThis.fetch,
    escribir: (linea) => salida.push(linea),
  })
  return { codigo, salida, delVideo, texto: salida.join("\n") }
}

const SIN_DESTINO = "redirección: sin destino que seguir; no se sigue"
const AL_MISMO_HOST = "redirección: sí, al mismo host"

const expectMismoRecurso = (r: Awaited<ReturnType<typeof correrVideo>>) => {
  expect(r.codigo).toBe(1)
  expect(r.delVideo).toHaveLength(1)
  expect(r.texto).toContain(SIN_DESTINO)
  expect(r.texto).not.toContain(AL_MISMO_HOST)
}

const expectSeSigue = (r: Awaited<ReturnType<typeof correrVideo>>) => {
  expect(r.codigo).toBe(0)
  expect(r.delVideo).toHaveLength(2)
  expect(r.texto).toContain(AL_MISMO_HOST)
  expect(r.texto).toContain("estado HTTP: 206")
}

describe("ATQ-VIVO-100: lo que fetch pediría igual es el mismo recurso (no se vuelve a pedir)", () => {
  for (const [nombre, inicial, location] of [
    ["%2e%2e codificado que vuelve a la misma", `https://${HOST}/v.mp4`, "/a/%2e%2e/v.mp4"],
    ["%2E%2E en mayúsculas", `https://${HOST}/v.mp4`, "/a/%2E%2E/v.mp4"],
    [".. que sube por encima de la raíz", `https://${HOST}/v.mp4`, "/../../v.mp4"],
    ["%7e en minúsculas contra ~", `https://${HOST}/~v.mp4`, "/%7ev.mp4"],
    ["%41 contra A (no reservado)", `https://${HOST}/A.mp4`, "/%41.mp4"],
    ["%2e dentro del nombre contra .", `https://${HOST}/v.mp4`, "/v%2emp4"],
    [
      "un %XX de un carácter no ASCII en otra caja",
      `https://${HOST}/v%C3%ADdeo.mp4`,
      "/v%c3%addeo.mp4",
    ],
    ["//host/… relativa al esquema", `https://${HOST}/v.mp4`, `//${HOST}/v.mp4`],
    ["./ relativa al mismo archivo", `https://${HOST}/a/v.mp4`, "./v.mp4"],
    ["../ que vuelve a la misma carpeta", `https://${HOST}/a/v.mp4`, "../a/v.mp4"],
    ["la misma consulta y otro fragmento", `https://${HOST}/v.mp4?t=1`, "?t=1#otro"],
    ["un apóstrofo que URL codifica igual que %27", `https://${HOST}/v.mp4?a=%27`, "?a='"],
  ] as const) {
    it(`ATQ-VIVO-100: ${nombre}: «sin destino que seguir», una petición, salida 1`, async () => {
      expectMismoRecurso(await correrVideo(inicial, [salto(location), parcial()]))
    })
  }
})

describe("ATQ-VIVO-101: lo que un servidor distingue es otro recurso y se sigue (sin PARADA falsa)", () => {
  for (const [nombre, inicial, location] of [
    ["%2F contra / (reservado)", `https://${HOST}/a/v.mp4`, "/a%2Fv.mp4"],
    ["%3F en la ruta contra ? de la consulta", `https://${HOST}/v.mp4?`, "/v.mp4%3F"],
    ["%23 en la ruta contra el fragmento", `https://${HOST}/v.mp4`, "/v.mp4%23x"],
    ["una barra doble", `https://${HOST}/a/v.mp4`, "/a//v.mp4"],
    [";parámetros de ruta", `https://${HOST}/v.mp4`, "/v.mp4;jsessionid=1"],
    ["+ contra %20 en la consulta", `https://${HOST}/v.mp4?q=a+b`, "?q=a%20b"],
    ["una consulta nueva (URL firmada del CDN propio)", `https://${HOST}/v.mp4`, "?token=abc"],
    ["sin consulta contra ? vacío", `https://${HOST}/v.mp4`, "/v.mp4?"],
    ["? vacío contra sin consulta", `https://${HOST}/v.mp4?`, "/v.mp4"],
    [
      "la barra final de directorio",
      `https://${HOST}/playback/video/${RECORD_ID}`,
      `/playback/video/${RECORD_ID}/`,
    ],
    ["http a https del mismo host", `http://${HOST}/v.mp4`, `https://${HOST}/v.mp4`],
    ["la ruta en otra caja", `https://${HOST}/v.mp4`, "/V.mp4"],
  ] as const) {
    it(`ATQ-VIVO-101: ${nombre}: se sigue (dos peticiones, «al mismo host», salida 0)`, async () => {
      expectSeSigue(await correrVideo(inicial, [salto(location, 301), parcial()]))
    })
  }
})

describe("ATQ-VIVO-102: un «otro recurso» nunca sale del host ni pasa de 2 saltos", () => {
  for (const [nombre, location] of [
    ["el host con punto final", `https://${HOST}./v.mp4`],
    ["otro puerto explícito", `https://${HOST}:8443/v.mp4`],
    ["https en el puerto 80", `https://${HOST}:80/v.mp4`],
    ["http en el puerto 443", `http://${HOST}:443/v.mp4`],
    ["otro host relativo al esquema", "//otro.prueba/v.mp4"],
    ["usuario en otro host", `https://${HOST}@otro.prueba/v.mp4`],
  ] as const) {
    it(`ATQ-VIVO-102: ${nombre}: «a otro host», no se sigue, salida 1`, async () => {
      const r = await correrVideo(`https://${HOST}/v.mp4`, [salto(location), parcial()])

      expect(r.codigo).toBe(1)
      expect(r.delVideo).toHaveLength(1)
      expect(r.texto).toContain("redirección: sí, a otro host")
      expect(r.texto).not.toContain(AL_MISMO_HOST)
    })
  }

  it("ATQ-VIVO-102: la redirección de directorio en el segundo salto se sigue (tres peticiones, salida 0)", async () => {
    const r = await correrVideo(`https://${HOST}/x`, [salto("/y"), salto("/y/", 301), parcial()])

    expect(r.codigo).toBe(0)
    expect(r.delVideo).toHaveLength(3)
    expect(r.texto).toContain(AL_MISMO_HOST)
  })

  it("ATQ-VIVO-102: el ciclo /x → /x/ → /x se corta en el tercer salto (tres peticiones, salida 1)", async () => {
    const r = await correrVideo(`https://${HOST}/x`, [
      salto("/x/", 301),
      salto("/x", 301),
      salto("/x/", 301),
      parcial(),
    ])

    expect(r.codigo).toBe(1)
    expect(r.delVideo).toHaveLength(3)
    expect(r.texto).toContain("redirección: más de 2 saltos; no se sigue")
  })

  it("ATQ-VIVO-102: tres otros recursos seguidos se cortan en el tercero, aunque el cuarto fuera un 206", async () => {
    const r = await correrVideo(`https://${HOST}/a`, [
      salto("/b"),
      salto("/c"),
      salto("/d"),
      parcial(),
    ])

    expect(r.codigo).toBe(1)
    expect(r.delVideo).toHaveLength(3)
  })

  for (const status of [200, 206]) {
    it(`ATQ-VIVO-102: después de un salto, solo un ${status} sale con 0`, async () => {
      const respuesta =
        status === 206
          ? parcial()
          : new Response("x", { status: 200, headers: { "content-type": "video/mp4" } })
      const r = await correrVideo(`https://${HOST}/a`, [salto("/b"), respuesta])

      expect(r.codigo).toBe(0)
    })
  }

  for (const status of [204, 404, 500]) {
    it(`ATQ-VIVO-102: después de un salto, un ${status} sale con 1`, async () => {
      const r = await correrVideo(`https://${HOST}/a`, [
        salto("/b"),
        new Response(null, { status }),
      ])

      expect(r.codigo).toBe(1)
      expect(r.delVideo).toHaveLength(2)
    })
  }
})
