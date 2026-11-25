// ENVIVO-01f (§E6.B.2, DH-01): la pestaña del aula de una clase en vivo. Compartido por features/envivo
// (01f), los inicios de features/clases (01g1) y las salas del administrador (01h).

// Se abre en el mismo clic, antes de pedir la entrada, para que el navegador no la bloquee; se le corta
// el acceso a esta página (opener). Devuelve la pestaña nueva o null si el navegador la bloqueó.
export const abrirPestanaDelAula = (): Window | null => {
  const pestana = window.open("", "_blank")
  if (pestana !== null) pestana.opener = null
  return pestana
}

// Con la pestaña, le pone el enlace firmado con replace (la página vacía no queda en su historial). Sin
// ella (la bloqueó el navegador), la plataforma va al aula en la misma pestaña. El enlace no se guarda ni
// se muestra.
export const llevarAlAula = (pestana: Window | null, url: string): void => {
  if (pestana === null) {
    window.location.assign(url)
    return
  }
  pestana.location.replace(url)
}

// Si la entrada falla, la pestaña vacía se cierra.
export const cerrarPestana = (pestana: Window | null): void => {
  pestana?.close()
}
