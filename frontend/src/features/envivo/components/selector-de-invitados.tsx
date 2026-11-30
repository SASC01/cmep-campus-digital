import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { Cargando } from "@/components/cargando"
import { ErrorDeCampo } from "@/components/error-de-campo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { unirPaginasSinRepetidas } from "@/lib/unir-paginas"

import { TEXTOS_SALAS } from "../data"
import { useAvisoDeClasesSinCargar, useClasesInvitables, usePersonasInvitables } from "../hooks"
import {
  esFalloDeRedOServidor,
  esPersonaInvitable,
  revisarBusquedaDePersonas,
  vecinaDeLaFila,
} from "../lib"
import type { ClaseInvitada, PersonaInvitada, RevisionDeLaBusqueda } from "../types"

interface SelectorDeInvitadosProps {
  // ENVIVO-01h2 (B7): el h2 «Invitados», al que lleva el foco el formulario cuando su error es el
  // primero. Va primera: así ningún texto entre ">" y "<" de los tipos parece texto de JSX (VIVO-1F27).
  tituloRef: RefObject<HTMLHeadingElement | null>
  clases: readonly ClaseInvitada[]
  personas: readonly PersonaInvitada[]
  alCambiarClases: (clases: readonly ClaseInvitada[]) => void
  alCambiarPersonas: (personas: readonly PersonaInvitada[]) => void
  // El error del campo «invitados» (local o del servidor), bajo el título de la sección.
  error: string | undefined
  idDelError: string
}

// ENVIVO-01h (§E8.1; DESIGN.md §7.35): los invitados de una sala, en el estado del formulario (sin
// peticiones de escritura). Clases: las activas con casillas, de 20 en 20 con «Cargar más clases»; las
// invitadas que no están en lo cargado (más abajo o archivadas) van aparte, arriba y marcadas, para poder
// quitarlas. Personas: el buscador (3 letras o más; el botón no envía el formulario de la sala y Enter
// en el campo busca), los resultados con «Invitar» (o «Invitada») y la lista de «Personas invitadas» con
// «Quitar». La lista de clases y la búsqueda se piden cada vez que se abre el formulario.
export function SelectorDeInvitados({
  clases,
  personas,
  alCambiarClases,
  alCambiarPersonas,
  error,
  idDelError,
  tituloRef,
}: SelectorDeInvitadosProps) {
  const idTitulo = useId()
  const idClases = useId()
  const idPersonas = useId()
  const idBuscar = useId()
  const buscadorRef = useRef<HTMLInputElement>(null)
  const idErrorDeBusqueda = useId()
  const invitables = useClasesInvitables()
  const [termino, setTermino] = useState("")
  const [buscado, setBuscado] = useState<string | null>(null)
  // Lo que la revisión local rechazó al pulsar «Buscar» (S-21 o el tope); mientras está, los resultados
  // de la búsqueda anterior (también S-20) no se ven: la persona lee un solo mensaje, el de su envío.
  const [rechazo, setRechazo] = useState<Extract<RevisionDeLaBusqueda, "corto" | "largo"> | null>(
    null,
  )
  const [sinPedir, setSinPedir] = useState(false)
  const busqueda = usePersonasInvitables(buscado)
  const personasRef = useRef<HTMLHeadingElement>(null)
  const listaRef = useRef<HTMLDivElement>(null)
  const focoPendiente = useRef<{ tipo: "invitada" | "quitar"; id: string | null } | null>(null)

  const cargadas =
    invitables.data === undefined
      ? undefined
      : unirPaginasSinRepetidas(invitables.data.pages.map((pagina) => pagina.clases))
  const conservaClases =
    cargadas !== undefined && invitables.isError && esFalloDeRedOServidor(invitables.error)
  useAvisoDeClasesSinCargar(invitables.errorUpdateCount, conservaClases)
  const idsCargados = cargadas?.map((clase) => clase.id)
  const fuera = clases.filter((clase) => idsCargados?.includes(clase.id) !== true)
  const invitadas = new Set(clases.map((clase) => clase.id))
  const personasInvitadas = new Set(personas.map((persona) => persona.id))

  // §E8.3 (6): «Invitar» lleva el foco al texto «Invitada» que lo reemplaza; «Quitar», al «Quitar» de
  // la persona vecina o, sin vecinas, al h3 «Personas». Se decide después del render.
  useEffect(() => {
    const pendiente = focoPendiente.current
    if (pendiente === null) return
    focoPendiente.current = null
    const raiz = listaRef.current
    if (pendiente.tipo === "invitada") {
      raiz?.querySelector<HTMLElement>(`[data-invitada-id="${pendiente.id ?? ""}"]`)?.focus()
      return
    }
    if (pendiente.id === null) {
      personasRef.current?.focus()
      return
    }
    raiz?.querySelector<HTMLElement>(`[data-quitar-id="${pendiente.id}"]`)?.focus()
  })

  const handleMarcarClase = (clase: ClaseInvitada, marcada: boolean) => {
    if (!marcada) {
      alCambiarClases(clases.filter((otra) => otra.id !== clase.id))
      return
    }
    if (invitadas.has(clase.id)) return
    alCambiarClases([...clases, clase])
  }

  const handleBuscar = () => {
    const revision = revisarBusquedaDePersonas(termino)
    if (revision === "corto" || revision === "largo") {
      setRechazo(revision)
      // N-02 (§E9.4): no se pide nada y el foco va al campo, que nombra su error.
      buscadorRef.current?.focus()
      return
    }
    setRechazo(null)
    setSinPedir(revision === "sin-pedir")
    if (revision === "sin-pedir") return
    if (buscado === termino) {
      void busqueda.refetch({ cancelRefetch: false })
      return
    }
    setBuscado(termino)
  }

  // El tope desaparece en cuanto el término deja de ser largo (como en features/admin).
  const handleCambioDelTermino = (escrito: string) => {
    setTermino(escrito)
    if (rechazo === "largo" && revisarBusquedaDePersonas(escrito) !== "largo") setRechazo(null)
  }

  const handleTecla = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key !== "Enter") return
    evento.preventDefault()
    handleBuscar()
  }

  const handleInvitar = (persona: PersonaInvitada) => {
    if (personasInvitadas.has(persona.id)) return
    alCambiarPersonas([...personas, persona])
    focoPendiente.current = { tipo: "invitada", id: persona.id }
  }

  const handleQuitar = (persona: PersonaInvitada) => {
    const ids = personas.map((otra) => otra.id)
    const restantes = personas.filter((otra) => otra.id !== persona.id)
    const vecina = vecinaDeLaFila(
      ids,
      restantes.map((otra) => otra.id),
      persona.id,
    )
    alCambiarPersonas(restantes)
    focoPendiente.current = { tipo: "quitar", id: vecina ?? null }
  }

  const casilla = (clase: ClaseInvitada) => (
    <li key={clase.id}>
      <label className="inline-flex cursor-pointer items-center gap-2 py-1">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={invitadas.has(clase.id)}
          onChange={(evento) => handleMarcarClase(clase, evento.target.checked)}
        />
        <span className="wrap-anywhere">{clase.nombre}</span>
      </label>
    </li>
  )

  const listaDeClases = (): ReactNode => {
    if (cargadas === undefined && invitables.isError) {
      return <p className="text-small">{TEXTOS_SALAS.clasesSinCargar}</p>
    }
    if (cargadas === undefined) return <Cargando />
    if (cargadas.length === 0) {
      return <p className="text-small text-muted-foreground">{TEXTOS_SALAS.sinClasesActivas}</p>
    }
    return (
      <>
        <ul className="flex flex-col">
          {cargadas.map((clase) => casilla({ id: clase.id, nombre: clase.nombre }))}
        </ul>
        {invitables.hasNextPage && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void invitables.fetchNextPage({ cancelRefetch: false })}
            enEspera={invitables.isFetching}
            className="self-start"
          >
            {TEXTOS_SALAS.cargarMasClases}
          </Button>
        )}
      </>
    )
  }

  const resultados = (): ReactNode => {
    if (rechazo !== null) return null
    if (sinPedir) {
      return <p className="text-small text-muted-foreground">{TEXTOS_SALAS.sinResultados}</p>
    }
    if (buscado === null) return null
    if (busqueda.isError) return <p className="text-small">{TEXTOS_SALAS.busquedaFallida}</p>
    if (busqueda.data === undefined) return <Cargando />
    const encontradas = busqueda.data.usuarios.filter(esPersonaInvitable)
    if (encontradas.length === 0) {
      return <p className="text-small text-muted-foreground">{TEXTOS_SALAS.sinResultados}</p>
    }
    return (
      <>
        <ul className="flex flex-col">
          {encontradas.map((fila) => {
            const persona: PersonaInvitada = {
              id: fila.id,
              nombre: fila.nombre,
              rol: fila.rol === "maestro" ? "maestro" : "estudiante",
            }
            return (
              <li
                key={fila.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 last:border-0"
              >
                <span className="flex flex-col">
                  <span className="wrap-anywhere">{fila.nombre}</span>
                  <span className="text-small text-muted-foreground">
                    {TEXTOS_SALAS.roles[persona.rol]}
                  </span>
                </span>
                {personasInvitadas.has(fila.id) ? (
                  <span
                    data-invitada-id={fila.id}
                    tabIndex={-1}
                    className="text-small text-muted-foreground"
                  >
                    {TEXTOS_SALAS.invitada}
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleInvitar(persona)}
                  >
                    {TEXTOS_SALAS.invitar}{" "}
                    <span className="sr-only">{TEXTOS_SALAS.invitarOculto(fila.nombre)}</span>
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
        {busqueda.data.siguienteCursor !== null && (
          <p className="text-small text-muted-foreground">{TEXTOS_SALAS.masResultados}</p>
        )}
      </>
    )
  }

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-4">
      <h2
        ref={tituloRef}
        id={idTitulo}
        tabIndex={-1}
        aria-describedby={error === undefined ? undefined : idDelError}
        className="text-h3 font-bold"
      >
        {TEXTOS_SALAS.invitados}
      </h2>
      {error !== undefined && <ErrorDeCampo id={idDelError}>{error}</ErrorDeCampo>}
      <section aria-labelledby={idClases} className="flex flex-col gap-2">
        <h3 id={idClases} className="font-bold">
          {TEXTOS_SALAS.clases}
        </h3>
        {/* Mientras la lista de clases carga o falla, nada dice que una invitada «ya no está» en ella. */}
        {fuera.length > 0 && (
          <div className="flex flex-col gap-1">
            {cargadas !== undefined && (
              <p className="text-small text-muted-foreground">
                {TEXTOS_SALAS.clasesFueraDeLaLista}
              </p>
            )}
            <ul className="flex flex-col">{fuera.map((clase) => casilla(clase))}</ul>
          </div>
        )}
        {listaDeClases()}
      </section>
      <section aria-labelledby={idPersonas} className="flex flex-col gap-2">
        <h3 ref={personasRef} id={idPersonas} tabIndex={-1} className="font-bold">
          {TEXTOS_SALAS.personas}
        </h3>
        <div ref={listaRef} className="flex flex-col gap-2">
          <Label htmlFor={idBuscar}>{TEXTOS_SALAS.campoBuscar}</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              ref={buscadorRef}
              id={idBuscar}
              className="flex-1"
              autoComplete="off"
              value={termino}
              aria-invalid={rechazo === null ? undefined : true}
              aria-describedby={rechazo === null ? undefined : idErrorDeBusqueda}
              onChange={(evento) => handleCambioDelTermino(evento.target.value)}
              onKeyDown={handleTecla}
            />
            <Button
              type="button"
              variant="outline"
              enEspera={busqueda.isFetching}
              onClick={handleBuscar}
            >
              {TEXTOS_SALAS.buscar}
            </Button>
          </div>
          {rechazo === "corto" && (
            <ErrorDeCampo id={idErrorDeBusqueda}>{TEXTOS_SALAS.escribeTresLetras}</ErrorDeCampo>
          )}
          {rechazo === "largo" && (
            <ErrorDeCampo id={idErrorDeBusqueda}>{TEXTOS_SALAS.muyLargo}</ErrorDeCampo>
          )}
          {resultados()}
          {personas.length > 0 && (
            <div className="flex flex-col gap-1">
              <p className="text-small font-bold">{TEXTOS_SALAS.personasInvitadas}</p>
              <ul className="flex flex-col">
                {personas.map((persona) => (
                  <li
                    key={persona.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 last:border-0"
                  >
                    <span className="flex flex-col">
                      <span className="wrap-anywhere">{persona.nombre}</span>
                      <span className="text-small text-muted-foreground">
                        {TEXTOS_SALAS.roles[persona.rol]}
                      </span>
                    </span>
                    <Button
                      data-quitar-id={persona.id}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleQuitar(persona)}
                    >
                      {TEXTOS_SALAS.quitar}{" "}
                      <span className="sr-only">{TEXTOS_SALAS.quitarOculto(persona.nombre)}</span>
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </section>
  )
}
