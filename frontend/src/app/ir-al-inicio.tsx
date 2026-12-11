import { Navigate } from "react-router"

import { Cargando } from "@/components/cargando"
import { useMe } from "@/features/auth/hooks"
import { requiereCambioDeContrasena, rutaTrasLogin } from "@/features/auth/lib"

// ENVIVO-01d2a (DH-58 a): /inicio, la dirección neutral a la que vuelve quien sale del aula de una
// clase en vivo (el logoutURL que manda la API). Lleva a cada quien a su inicio con la misma regla del
// login (rutaTrasLogin: cada rol a su inicio, el alumno restringido a su pantalla). Hermana de
// RequireCambioDeContrasena, sin Outlet. La pestaña del aula se abrió sin opener: llega sin token en
// memoria, y useMe recupera la sesión con el refresco silencioso. Sin textos propios.
export function IrAlInicio() {
  const { data, error, isPending, isError } = useMe()

  if (isPending) {
    return (
      <div className="p-6">
        <Cargando />
      </div>
    )
  }

  if (isError) {
    if (requiereCambioDeContrasena(error)) return <Navigate to="/cambiar-contrasena" replace />
    return <Navigate to="/login" replace />
  }

  return <Navigate to={rutaTrasLogin(data)} replace />
}
