import { useEffect, useRef } from "react"
import { Link, NavLink, Outlet, useLocation, useMatch } from "react-router"

import { buttonVariants } from "@/components/ui/button-variants"
import { Card, CardAction, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import {
  RUTA_DE_EN_VIVO_DEL_ADMIN,
  RUTA_DE_GRABACIONES_DEL_ADMIN,
  RUTA_DE_NUEVA_SALA,
  RUTA_DE_VINCULOS_DEL_ADMIN,
  TEXTOS_EN_VIVO_ADMIN,
  TEXTOS_SALAS,
} from "./data"
import { pideFocoAlTitulo } from "./lib"

// ENVIVO-01i (§E-01i.1; DESIGN.md §7.3 y §7.35): la ruta de diseño de «En vivo» del administrador. Una
// Card con el h1 y, debajo, el control «Salas · Grabaciones · Clases vinculadas»; después, la vista de la
// opción. Como no se monta de nuevo al cambiar de opción, el foco se queda en el enlace pulsado, y pulsar
// la opción en la que ya se está da otra location.key con la vista montada (useRecargarAlPulsarLaSeccion).
// «Nueva sala» va solo en Salas (useMatch, nunca comparando la ruta a mano). Al volver de crear o guardar
// una sala, el foco va al h1 (lo de 01h, ahora desde aquí).
export function EnVivoAdminLayout() {
  const { state } = useLocation()
  const enSalas = useMatch({ path: RUTA_DE_EN_VIVO_DEL_ADMIN, end: true }) !== null
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const enfocarTitulo = pideFocoAlTitulo(state)

  useEffect(() => {
    if (!enfocarTitulo) return
    tituloRef.current?.focus()
  }, [enfocarTitulo])

  // DH-54 (a): la opción activa lleva su propio fondo, sin indicador que se deslice.
  const clasesDelEnlace = ({ isActive }: { isActive: boolean }) =>
    cn(
      buttonVariants({ variant: "ghost", size: "sm" }),
      "whitespace-nowrap",
      isActive && "rounded-row bg-accent-soft text-link",
    )

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <h1 ref={tituloRef} tabIndex={-1} className="text-h1">
            {TEXTOS_SALAS.titulo}
          </h1>
          {enSalas && (
            <CardAction>
              <Link to={RUTA_DE_NUEVA_SALA} className={buttonVariants({ variant: "primary" })}>
                {TEXTOS_SALAS.nuevaSala}
              </Link>
            </CardAction>
          )}
        </CardHeader>
      </Card>
      <Card className="relative w-fit max-w-full gap-0 overflow-x-auto rounded-card p-1">
        <ul aria-label={TEXTOS_EN_VIVO_ADMIN.secciones} className="flex w-max">
          <li className="shrink-0">
            <NavLink to={RUTA_DE_EN_VIVO_DEL_ADMIN} end className={clasesDelEnlace}>
              {TEXTOS_EN_VIVO_ADMIN.salas}
            </NavLink>
          </li>
          <li className="shrink-0">
            <NavLink to={RUTA_DE_GRABACIONES_DEL_ADMIN} className={clasesDelEnlace}>
              {TEXTOS_EN_VIVO_ADMIN.grabaciones}
            </NavLink>
          </li>
          <li className="shrink-0">
            <NavLink to={RUTA_DE_VINCULOS_DEL_ADMIN} className={clasesDelEnlace}>
              {TEXTOS_EN_VIVO_ADMIN.vinculos}
            </NavLink>
          </li>
        </ul>
      </Card>
      <Outlet />
    </div>
  )
}
