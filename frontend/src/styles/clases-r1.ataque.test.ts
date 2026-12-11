import { describe, expect, it } from "vitest"

// Ataques del Tester (DESIGN-01a, ronda 1): revisión estática del código de src/ (sin pruebas) con
// las búsquedas V-02 a V-07 y V-13 del plan, para que una clase por defecto de Tailwind, un color
// suelto, un vidrio fabricado a mano, un `disabled` en vuelo o un rojo sobre vidrio se pongan en
// rojo aquí (Tailwind ignora sin avisar una clase que no genera CSS: R-02).

const fuentes = import.meta.glob<string>("/src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})

const codigo = Object.entries(fuentes).filter(([ruta]) => !/\.test\.tsx?$/.test(ruta))

const coincidencias = (patron: RegExp, archivos = codigo) =>
  archivos.flatMap(([ruta, texto]) =>
    texto
      .split("\n")
      .map((linea, indice) => ({ ruta, linea: indice + 1, texto: linea }))
      .filter(({ texto: linea }) =>
        new RegExp(patron.source, patron.flags.replace("g", "")).test(linea),
      )
      .map(({ ruta: r, linea, texto: t }) => `${r}:${linea}: ${t.trim()}`),
  )

const soloTsx = codigo.filter(([ruta]) => ruta.endsWith(".tsx"))
const rutasDe = (lista: string[]) => [...new Set(lista.map((l) => l.split(":")[0]))].sort()

describe("ataque (DESIGN-01a r1): clases anuladas y valores sueltos (V-02 a V-04)", () => {
  it("se leyó el código fuente", () => {
    expect(codigo.length).toBeGreaterThan(40)
  })

  it("V-02: ningún color de la paleta por defecto ni dark:", () => {
    const colores =
      /\b(bg|text|border|ring|outline|fill|stroke|from|via|to|shadow|decoration|accent|caret|divide|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b|\bdark:/
    expect(coincidencias(colores)).toEqual([])
  })

  it("V-03: ninguna clase de las escalas anuladas (tamaños, pesos, sombras, radios, interletraje, desenfoque)", () => {
    const escalas =
      /\btext-(xs|sm|base|lg|xl|[2-9]xl)\b|\bfont-(thin|extralight|light|semibold|extrabold|black)\b|\bshadow-(2xs|xs|sm|md|lg|xl|2xl)\b|\brounded-(xs|sm|md|lg|xl|2xl|3xl|4xl)\b|\brounded(["'\s]|$)|\btracking-(tighter|tight)\b|\bleading-none\b|\bbackdrop-(blur|saturate)|\bblur-(xs|sm|md|lg|xl)\b/
    expect(coincidencias(escalas)).toEqual([])
  })

  it("V-04: ningún color suelto ni valor arbitrario de tipografía, radio, sombra, fondo o borde", () => {
    expect(coincidencias(/#[0-9A-Fa-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(/)).toEqual([])
    expect(
      coincidencias(/\b(text|rounded|shadow|leading|tracking|font|bg|border|outline)-\[/),
    ).toEqual([])
  })

  it("ningún fondo blanco o de superficie translúcido fabricado a mano", () => {
    expect(coincidencias(/\bbg-(surface|background|muted|card|popover)\/\d+/)).toEqual([])
  })
})

describe("ataque (DESIGN-01a r1): foco, espera y materiales (V-05 a V-07)", () => {
  it("V-05: outline-none solo en DialogContent; ningún ring- ni focus:", () => {
    expect(rutasDe(coincidencias(/outline-none|outline-hidden/))).toEqual([
      "/src/components/ui/dialog.tsx",
    ])
    expect(coincidencias(/outline-none|outline-hidden/)).toHaveLength(1)
    expect(coincidencias(/\bring-|\bfocus:/)).toEqual([])
  })

  // AUTH-03b ronda 0 (C-15, Enmienda 5): de 13 a 19 enEspera=. Los 13 de hoy se quedan en sus
  // archivos, y se suman los 6 botones de la lista cerrada de §D-B7, una aparición cada uno: "Crear
  // mi cuenta", "Generar enlace", "Copiar enlace", "Cargar más" de los registrados, y "Sí, revocar" y
  // "Cargar más enlaces" en tabla-enlaces.tsx o en el componente de su fila, si se extrae. Sigue
  // protegiendo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número
  // de botones con espera cambie solo con el plan (un botón de más o de menos, o un envoltorio que
  // reparta enEspera, vuelve a poner la prueba en rojo; R-16).
  // AUTH-03c ronda 0 (C-17, §D-C9): de 19 a 20 enEspera=. Se suma "Enviar invitaciones", una
  // aparición en features/admin/components/formulario-invitacion-masiva.tsx (mutación), a la lista
  // fija de archivos. Ningún otro botón nuevo de 03c lo lleva: ResultadoInvitacionMasiva no tiene
  // botones y "Generar enlace" solo pasa a outline. El resto de la lista, "Sí, revocar" y "Cargar más
  // enlaces" (2, en features/admin/components/ con al menos 1 en tabla-enlaces.tsx), no cambia. Sigue
  // protegiendo lo mismo que C-15: ningún `disabled` en JSX, aria-busy y aria-disabled solo en
  // Button, y que el número y el lugar de los botones con espera cambien solo con el plan.
  // CLASES-a ronda 0 (C-7, §D-R0; V-04 del plan de CLASES-01): de 20 a 25 enEspera=. Se suman, a la
  // lista fija de archivos, los cinco botones de §D-A5 en features/clases/components/: "Unirme a la
  // clase" (formulario-unirse-clase.tsx, 1), "Crear clase" o "Guardar cambios" (formulario-clase.tsx,
  // 1), "Ver más clases" (panel-mis-clases.tsx, 1) y "Copiar código" y "Sí, regenerar"
  // (codigo-de-clase.tsx, 2). Ningún otro archivo de CLASES-a lo lleva: el "Crear clase" del inicio
  // del maestro es un enlace y "Regenerar código" y "Cancelar" no esperan nada. Sigue protegiendo lo
  // mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el
  // lugar de los botones con espera cambien solo con el plan.
  // CLASES-b ronda 0 (C-11, §D-R0; §D-B4 y V-04 del plan de CLASES-01): de 25 a 29 enEspera=. Se
  // suman los cuatro botones de §D-B4: "Ver más alumnos" de los compañeros (personas-view.tsx, 1, en
  // la lista fija), "Agregar a la clase" (buscador-alumnos.tsx o el componente de su fila, 1) y "Sí,
  // quitar" y "Ver más alumnos" del roster (tabla-alumnos.tsx o el componente de su fila, 2; el
  // "Ver más alumnos" no es de una fila, así que tabla-alumnos.tsx lleva al menos 1). Como en C-15
  // de AUTH-03b, los que pueden vivir en un componente de fila quedan fuera de la lista fija: los 3
  // viven en features/clases/components/, nunca en los componentes de CLASES-a ni en
  // lista-personas.tsx (en la lista fija con 0), con a lo sumo 1 en buscador-alumnos.tsx y de 1 a 2
  // en tabla-alumnos.tsx. N-04 (§D-B4 bis) no cambia el botón de formulario-unirse-clase.tsx, y
  // "Quitar" y "Cancelar" no esperan nada. Sigue protegiendo lo mismo: ningún `disabled` en JSX,
  // aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con espera
  // cambien solo con el plan.
  // CLASES-c ronda 0 (C-12, §D-R0; §D-C5 y V-04 del plan de CLASES-01): de 29 a 35 enEspera=. Se
  // suman, a la lista fija de archivos, los seis botones de §D-C5: "Publicar anuncio" o "Publicar
  // material" (components/formulario-publicacion.tsx, 1), "Ver más publicaciones" (muro-view.tsx,
  // 1), "Sí, borrar" de la publicación (components/publicacion-del-muro.tsx, 1), "Ver más
  // comentarios" y "Sí, borrar comentario" (components/comentarios-de-publicacion.tsx, 2) y
  // "Comentar" (components/formulario-comentario.tsx, 1). Como están en la lista fija, no cuentan
  // en el resto de features/clases/components/, que sigue siendo solo el buscador, el roster o sus
  // filas (3). §D-C5 bis no cambia ningún botón: buscador-alumnos.tsx y tabla-alumnos.tsx conservan
  // sus límites, y con-clase-de-la-ruta.tsx no lleva espera (cualquier enEspera= ahí sería uno de
  // más en el resto). "Ver comentarios", "Ocultar comentarios", "Borrar publicación", "Borrar",
  // "Cancelar" y los botones de tipo no esperan nada. Sigue protegiendo lo mismo: ningún `disabled`
  // en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con
  // espera cambien solo con el plan.
  // CLASES-d ronda 0 (C-13, §D-R0; §D-D5 y V-04 del plan de CLASES-01): de 35 a 36 enEspera=. Se
  // suma, a la lista fija de archivos, "Descargar" de la ficha de cada adjunto
  // (components/adjuntos-de-publicacion.tsx, 1). Ningún otro botón nuevo de d lo lleva: "Adjuntar
  // archivos" abre el selector y "Quitar" (components/lista-de-adjuntos-elegidos.tsx) solo cambia
  // estado local; el botón principal de formulario-publicacion.tsx sigue siendo el mismo (1), en
  // enEspera durante solicitar, subir y publicar. "Cambios por capa" no autoriza otro archivo de
  // componente para la ficha, así que "Descargar" no puede vivir en un componente de fila aparte; y
  // como lista-de-adjuntos-elegidos.tsx no está en la lista fija, un enEspera= ahí sería uno de más en
  // el resto de features/clases/components/ (que sigue siendo solo el buscador, el roster o sus
  // filas, 3). Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo
  // en Button, y que el número y el lugar de los botones con espera cambien solo con el plan.
  // CLASES-02 ronda 0 de 02c (C-20, Enmienda 1, M-03; §D-2C2): de 36 a 39 enEspera=, con las cifras
  // que fija el plan. Se suman a la lista fija "Cargar más clases" (features/clases/
  // clases-admin-view.tsx, 1), "Sí, quitar" de los maestros de la clase (components/
  // lista-maestros-de-clase.tsx, 1) y "Asignar a la clase" (components/buscador-de-maestros.tsx,
  // 1, una sola expresión; "Elegir" no espera nada y no lo lleva); components/tabla-clases-admin.tsx
  // y components/firma-del-autor.tsx entran a la lista fija con 0. formulario-clase.tsx sigue con 1
  // ("Crear clase" o "Guardar cambios"), y el resto de features/clases/components/ sigue en 3 (el
  // buscador de alumnos, el roster o sus filas). El "Crear clase" de /admin/clases es un enlace.
  // Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button,
  // y que el número y el lugar de los botones con espera cambien solo con el plan.
  // CLASES-02 ronda 0 de 02d (C-20, Enmienda 1, M-03; §D-2D1): de 39 a 40 enEspera=, con la cifra
  // que fija el plan. Se suma "Reintentar" de la lista de clases de la barra lateral
  // (components/layout/lista-de-clases.tsx, 1, en la lista fija), en espera mientras la consulta
  // vuelve a pedir. Ningún otro botón de 02d lo lleva: el control segmentado del tipo de publicación
  // no espera nada, el botón principal de formulario-publicacion.tsx sigue siendo el mismo (1) y
  // "Personas" conserva su "Ver más alumnos" (personas-view.tsx, 1). Sigue protegiendo lo mismo:
  // ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de
  // los botones con espera cambien solo con el plan.
  // TAREAS-01e ronda 0 complementaria (C-14, Enmienda 6; §D-11): de 42 a 49 enEspera=, con las cifras
  // que fija el plan. Se suman a la lista fija seccion-de-tema.tsx (4: "Ver más de <tema>", "Subir",
  // "Bajar" y "Sí, borrar tema"), formulario-tema.tsx (1: "Crear tema" o "Guardar nombre"),
  // mover-elemento.tsx (1: "Mover") y editor-de-categorias.tsx (1: "Guardar categorías"); con 0
  // explícito, trabajo-view.tsx, categorias-view.tsx, elemento-de-trabajo.tsx y fila-de-entrega.tsx.
  // formulario-publicacion.tsx sigue en 1, secciones-de-clase.tsx en 0 y el resto de
  // features/clases/components/ en 3 (admin, 2). Sigue protegiendo lo mismo: ningún `disabled` en
  // JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con
  // espera cambien solo con el plan.
  // C-8 de CALIFICACIONES-01d (§D-R0, A-5): de 56 a 61, las cuatro ventanas del gradebook y "Ver más tareas".
  // CLASES-03d ronda 0 (C-21, §D-R0; §D-8.2, §D-8.3 y §D-8.5): de 61 a 64. Se suman a la lista fija
  // formulario-recurso.tsx (1: "Publicar recurso" o "Guardar cambios", un solo botón),
  // elemento-de-recurso.tsx (1: "Sí, borrar recurso") y seccion-de-recursos.tsx (1: "Ver más de
  // <tema>"); con 0 explícito, recursos-view.tsx y editar-recurso-view.tsx. "Mover" sigue en
  // mover-elemento.tsx y los comentarios en comentarios-de-publicacion.tsx (sin cambio), y
  // formulario-publicacion.tsx sigue en 1 ("Publicar anuncio"). Sigue protegiendo lo mismo: ningún
  // `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los
  // botones con espera cambien solo con el plan.
  // CLASES-03e ronda 0 (C-21, §D-R0; §D-9.1 a §D-9.3): de 64 a 71. Se suman a la lista fija
  // dudas-view.tsx (1: "Ver más dudas"), formulario-duda.tsx (1: "Publicar duda"),
  // elemento-de-duda.tsx (2: "Marcar como resuelta" o "Quitar «Resuelta»", un solo botón, y "Sí,
  // borrar duda"), respuestas-de-duda.tsx (2: "Ver más respuestas" y "Sí, borrar respuesta") y
  // formulario-respuesta.tsx (1: "Responder"). El control que despliega las respuestas, "Borrar
  // duda", "Borrar" y "Cancelar" no esperan nada. Sigue protegiendo lo mismo: ningún `disabled` en
  // JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con
  // espera cambien solo con el plan.
  // ADMIN-01c ronda 0 (C-9, §D-R0 «Frontend — Enmienda 1», 01c; §D-10): de 72 a 76 enEspera=, con
  // las cifras que fija el plan. tabla-clases-admin.tsx pasa de 0 a 1 («Restaurar»), y entran a la
  // lista fija confirmar-archivado.tsx (1: «Sí, archivar»), dialogo-borrar-clase.tsx (1: «Sí, borrar
  // definitivamente»), formulario-duplicar-clase.tsx (1: «Duplicar clase») y duplicar-clase-view.tsx
  // (0). clases-admin-view.tsx sigue en 1 («Cargar más clases»). «Archivar», «Duplicar» (enlace),
  // «Borrar definitivamente» y «Cancelar» no esperan nada. Sigue protegiendo lo mismo: ningún
  // `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los
  // botones con espera cambien solo con el plan.
  // ADMIN-01d1 ronda 0 (C-10, §D-R0 «Frontend — Enmienda 1», 01d1; §D-9): de 76 a 77 enEspera=.
  // Entran a la lista fija aviso-de-clase-archivada.tsx (1: «Restaurar» del aviso del admin) y
  // categorias-de-solo-lectura.tsx (0: nombre y peso, sin controles). El enlace «Duplicar» del aviso
  // no espera nada, y los controles de las filas 1 a 21 que dejan de pintarse en una archivada no
  // cambian su texto. Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y
  // aria-disabled solo en Button, y que el número y el lugar de los botones con espera cambien solo
  // con el plan.
  // ADMIN-01d2 ronda 0 (C-12, §D-R0 «Frontend — Enmienda 1», 01d2; §D-9): de 77 a 78 enEspera=. Entran
  // a la lista fija lista-de-clases-anteriores.tsx (1: «Cargar más») y las tres vistas nuevas,
  // clases-anteriores-view.tsx, clase-anterior-view.tsx y clases-archivadas-view.tsx (0). Los
  // controles de las filas 22 a 37 que dejan de pintarse en una archivada no cambian su texto. Sigue
  // protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el
  // número y el lugar de los botones con espera cambien solo con el plan.
  // ADMIN-01f ronda 0 (C-17, §D-R0 «Frontend — Enmienda 1», 01f, con la cifra de la Enmienda 2, M-05;
  // §D-11): de 78 a 85 enEspera=. Sale buscador-de-cuenta.tsx (1), que se borra. Entran
  // usuarios-view.tsx (1: «Cargar más usuarios»), formulario-nombre-de-cuenta.tsx (1),
  // formulario-alta-alumno.tsx (1), dialogo-dar-de-baja.tsx (1), dialogo-restringir-acceso.tsx (1),
  // acciones-de-cuenta.tsx (2: «Reactivar» y «Restablecer acceso»), estado-de-pago-de-cuenta.tsx (1:
  // «Guardar») e inicio-admin-view.tsx, usuario-view.tsx y tabla-de-usuarios.tsx (0). Sigue protegiendo
  // lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el
  // lugar de los botones con espera cambien solo con el plan.
  // ADMIN-01g ronda 0 (C-19, §D-R0 01g, Enmienda 9 y Enmienda 15; §D-11): de 85 a 90 enEspera=. Entran
  // estado-pago-view.tsx (1: «Cargar más alumnos»), tabla-estado-pago.tsx (2: el cambio desde la fila
  // y «Restablecer»; la fila vive en ese archivo), dialogo-estado-pago-lote.tsx (1: «Sí, cambiar»),
  // movimientos-view.tsx (1: «Cargar más movimientos»), y barra-de-lote.tsx y tabla-movimientos.tsx
  // (0). suma(restoAdmin) sigue en 2 (tabla-enlaces.tsx). Sigue protegiendo lo mismo: ningún
  // `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los
  // botones con espera cambien solo con el plan.
  // FORO-01c1 ronda 0 (C-11, §E8.2): de 90 a 91 enEspera=. Entra foros-view.tsx (1: «Ver más foros»).
  // Las vistas del foro de 01c2 (foro-view.tsx, crear-foro-view.tsx y editar-foro-view.tsx) no llevan
  // enEspera= y no se escriben en fijos: porArchivo solo cuenta los archivos que lo tienen (§E8.3).
  // Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y
  // que el número y el lugar de los botones con espera cambien solo con el plan.
  // FORO-01d ronda 0 bis (C-13, §E7.5.5 y §E12.4): de 91 a 96 enEspera=. Entran
  // formulario-de-participacion.tsx (1: «Publicar participación»), participaciones-del-foro.tsx (1:
  // «Ver más participaciones») y replicas-de-participacion.tsx (3: «Sí, borrar …» de BorrarDelForo,
  // para la participación y la réplica, «Publicar réplica» y «Ver más réplicas»), y
  // participacion-del-foro.tsx y mi-participacion.tsx (0). Sigue protegiendo lo mismo: ningún
  // `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los
  // botones con espera cambien solo con el plan.
  // FORO-01e ronda 0 bis (C-14, §E7.5.6 y §E13.2): de 96 a 99 enEspera=. Entran participantes-view.tsx
  // (1: «Ver más alumnos»), participante-view.tsx (1: «Ver más participaciones») y
  // components/devoluciones.tsx (1: «Ver más comentarios»). Sigue protegiendo lo mismo: ningún
  // `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que el número y el lugar de los
  // botones con espera cambien solo con el plan.
  // ENVIVO-01f ronda 0 bis (C-22, §E6.B.3): de 99 a 104 enEspera=. Entran
  // features/envivo/components/formulario-sesion.tsx (2: «Programar» o «Guardar cambios», un solo
  // botón por modo, e «Iniciar ahora»), fila-de-sesion.tsx (1: «Sí, cancelar clase»),
  // lista-de-sesiones.tsx (1: el «Ver más» de la lista, uno por instancia) y
  // components/en-vivo/boton-entrar.tsx (1: «Entrar» o «Iniciar»), y en-vivo-view.tsx (0). Sigue
  // protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y aria-disabled solo en Button, y que
  // el número y el lugar de los botones con espera cambien solo con el plan.
  // ENVIVO-01h ronda 0 bis (C-32, §E8.2): de 104 a 110 enEspera=. Entran
  // features/envivo/components/lista-de-salas.tsx (1: el «Ver más» de la lista, uno por instancia),
  // fila-de-sala.tsx (1: «Sí, borrar sala»), formulario-sala.tsx (2: «Crear sala» o «Guardar
  // cambios», un solo botón por modo, e «Iniciar ahora») y selector-de-invitados.tsx (2: «Cargar más
  // clases» y «Buscar»), y salas-view.tsx, nueva-sala-view.tsx y editar-sala-view.tsx (0). «Iniciar»
  // de la fila es BotonEntrar (ya contado). Sigue protegiendo lo mismo: ningún `disabled` en JSX,
  // aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con espera
  // cambien solo con el plan.
  // ENVIVO-01g2 ronda 0 bis (C-40, §E-01g2.3): de 110 a 112 enEspera=. Entran
  // features/clases/components/bloque-de-grabaciones.tsx (1: «Ver más grabaciones») y
  // fila-de-grabacion.tsx (1: «Ver grabación» u «Ocultar grabación», un solo botón), y
  // reproductor-de-grabacion.tsx (0). Sigue protegiendo lo mismo: ningún `disabled` en JSX,
  // aria-busy y aria-disabled solo en Button, y que el número y el lugar de los botones con espera
  // cambien solo con el plan.
  // ENVIVO-01i ronda 0 bis (C-50, §E-01i.4): de 112 a 119 enEspera=. Entran
  // features/envivo/components/lista-de-grabaciones-admin.tsx (1: «Ver más grabaciones»),
  // dialogo-borrar-grabacion.tsx (1: «Sí, borrar grabación»), formulario-vinculo.tsx (3: «Vincular»,
  // «Cargar más clases» y el botón que confirma el cambio de origen), lista-de-vinculos.tsx (1: «Ver
  // más clases vinculadas») y fila-de-vinculo.tsx (1: «Sí, quitar vínculo»), y en 0
  // fila-de-grabacion-admin.tsx, en-vivo-admin-layout.tsx, grabaciones-admin-view.tsx y
  // vinculos-view.tsx. Sigue protegiendo lo mismo: ningún `disabled` en JSX, aria-busy y
  // aria-disabled solo en Button, y que el número y el lugar de los botones con espera cambien solo
  // con el plan.
  it("V-06: ningún control con `disabled` en JSX; aria-busy y aria-disabled solo en Button; 119 enEspera", () => {
    expect(coincidencias(/\sdisabled(=|\s|\/?>|$)/, soloTsx)).toEqual([])
    // Atributos JSX, no la variante `aria-busy:` de las clases (button-variants.ts, §D-5).
    expect(rutasDe(coincidencias(/aria-(busy|disabled)=/, soloTsx))).toEqual([
      "/src/components/ui/button.tsx",
    ])
    const usos = coincidencias(/enEspera=/, soloTsx)
    expect(usos).toHaveLength(119)

    const porArchivo = new Map<string, number>()
    for (const uso of usos) {
      const ruta = uso.split(":")[0] ?? ""
      porArchivo.set(ruta, (porArchivo.get(ruta) ?? 0) + 1)
    }
    const fijos: Record<string, number> = {
      // Los 13 de antes de 03b.
      "/src/components/layout/barra-superior.tsx": 1,
      "/src/features/admin/components/contrasena-temporal.tsx": 1,
      "/src/features/admin/components/ficha-de-cuenta.tsx": 1,
      "/src/features/admin/components/formulario-corregir-correo.tsx": 1,
      "/src/features/admin/components/formulario-invitar-maestro.tsx": 1,
      "/src/features/auth/acceso-restringido-view.tsx": 1,
      "/src/features/auth/components/formulario-cambiar-contrasena.tsx": 2,
      "/src/features/auth/components/formulario-login.tsx": 1,
      "/src/features/auth/components/formulario-nueva-contrasena.tsx": 1,
      "/src/features/auth/components/formulario-recuperar.tsx": 1,
      "/src/features/auth/components/formulario-registro.tsx": 1,
      // C-15 (1), (2), (3) y (6).
      "/src/features/auth/components/formulario-registro-maestro.tsx": 1,
      "/src/features/admin/components/formulario-generar-enlace.tsx": 1,
      "/src/features/admin/components/enlace-nuevo.tsx": 1,
      "/src/features/admin/components/registrados-del-enlace.tsx": 1,
      // C-17 (AUTH-03c): "Enviar invitaciones".
      "/src/features/admin/components/formulario-invitacion-masiva.tsx": 1,
      // C-7 (CLASES-a): los cinco botones de §D-A5.
      "/src/features/clases/components/formulario-unirse-clase.tsx": 1,
      "/src/features/clases/components/formulario-clase.tsx": 1,
      "/src/features/clases/components/panel-mis-clases.tsx": 1,
      "/src/features/clases/components/codigo-de-clase.tsx": 2,
      // C-11 (CLASES-b): "Ver más alumnos" de los compañeros.
      "/src/features/clases/personas-view.tsx": 1,
      // C-11: los componentes de CLASES-a sin espera, y la lista de compañeros de CLASES-b (su
      // "Ver más alumnos" va en personas-view.tsx), siguen sin enEspera=. Así el resto de
      // features/clases/components/ solo puede ser el buscador, el roster o sus filas.
      "/src/features/clases/components/bloque-destacado.tsx": 0,
      "/src/features/clases/components/encabezado-clase.tsx": 0,
      "/src/features/clases/components/secciones-de-clase.tsx": 0,
      "/src/features/clases/components/tarjeta-clase.tsx": 0,
      "/src/features/clases/components/lista-personas.tsx": 0,
      // C-12 (CLASES-c): los seis botones del muro de §D-C5.
      "/src/features/clases/components/formulario-publicacion.tsx": 1,
      "/src/features/clases/muro-view.tsx": 1,
      "/src/features/clases/components/publicacion-del-muro.tsx": 1,
      "/src/features/clases/components/comentarios-de-publicacion.tsx": 2,
      "/src/features/clases/components/formulario-comentario.tsx": 1,
      // C-13 (CLASES-d): "Descargar" de la ficha de cada adjunto (§D-D5).
      // TAREAS-01c ronda 0 (C-8, §D-R0; §D-9): AdjuntosDePublicacion pasa a components/adjuntos/ (el
      // archivo de origen queda como reexportación, sin enEspera=); solo cambia la ruta de la clave.
      "/src/components/adjuntos/adjuntos-de-publicacion.tsx": 1,
      // C-20 (CLASES-02c): "Cargar más clases", "Sí, quitar" y "Asignar a la clase"; la tabla de
      // clases del admin y la firma del autor sin espera.
      "/src/features/clases/clases-admin-view.tsx": 1,
      "/src/features/clases/components/lista-maestros-de-clase.tsx": 1,
      "/src/features/clases/components/buscador-de-maestros.tsx": 1,
      // C-9 de ADMIN-01c: «Restaurar» en la tabla; la confirmación de archivar, el diálogo de borrar
      // y el formulario de duplicar con su botón; la vista de duplicar sin espera.
      "/src/features/clases/components/tabla-clases-admin.tsx": 1,
      "/src/features/clases/components/confirmar-archivado.tsx": 1,
      "/src/features/clases/components/dialogo-borrar-clase.tsx": 1,
      "/src/features/clases/components/formulario-duplicar-clase.tsx": 1,
      "/src/features/clases/duplicar-clase-view.tsx": 0,
      // C-10 de ADMIN-01d1: «Restaurar» del aviso de la clase archivada; las categorías de solo
      // lectura sin espera.
      "/src/features/clases/components/aviso-de-clase-archivada.tsx": 1,
      "/src/features/clases/components/categorias-de-solo-lectura.tsx": 0,
      // C-12 de ADMIN-01d2: «Cargar más» de las dos listas, en su componente compartido; las tres
      // vistas sin espera.
      "/src/features/clases/components/lista-de-clases-anteriores.tsx": 1,
      "/src/features/clases/clases-anteriores-view.tsx": 0,
      "/src/features/clases/clase-anterior-view.tsx": 0,
      "/src/features/clases/clases-archivadas-view.tsx": 0,
      // TAREAS-01c ronda 0 (C-8, §D-9): FirmaDelAutor pasa a components/clase/; solo cambia la ruta.
      "/src/components/clase/firma-del-autor.tsx": 0,
      // C-20 (CLASES-02d): "Reintentar" de la lista de clases de la barra lateral.
      "/src/components/layout/lista-de-clases.tsx": 1,
      // TAREAS-01d ronda 0 complementaria (C-13, Enmienda 4; §D-10): de 40 a 42. "Publicar tarea" o
      // "Guardar cambios" (un solo botón) y "Sí, borrar tarea" esperan; la tarjeta de tarea, el editor
      // de rúbrica y las tres vistas de tareas no llevan enEspera=, y "Crear tarea" del muro es un
      // enlace (muro-view.tsx sigue en 1). Sigue protegiendo que el número y el lugar de los botones
      // con espera cambien solo con el plan.
      "/src/features/tareas/components/formulario-tarea.tsx": 1,
      // ENTREGAS-01e (C-12): acciones-de-la-tarea.tsx pasa de 1 a 2 ("Borrar con las entregas").
      "/src/features/tareas/components/acciones-de-la-tarea.tsx": 2,
      "/src/features/clases/components/tarjeta-de-tarea.tsx": 0,
      "/src/features/tareas/components/editor-de-rubrica.tsx": 0,
      "/src/features/tareas/detalle-tarea-view.tsx": 0,
      "/src/features/tareas/crear-tarea-view.tsx": 0,
      "/src/features/tareas/editar-tarea-view.tsx": 0,
      // TAREAS-01e ronda 0 complementaria (C-14, Enmienda 6; §D-11): de 42 a 49.
      "/src/features/clases/components/seccion-de-tema.tsx": 4,
      "/src/features/clases/components/formulario-tema.tsx": 1,
      "/src/features/clases/components/mover-elemento.tsx": 1,
      "/src/features/clases/components/editor-de-categorias.tsx": 1,
      "/src/features/clases/trabajo-view.tsx": 0,
      "/src/features/clases/categorias-view.tsx": 0,
      "/src/features/clases/components/elemento-de-trabajo.tsx": 0,
      "/src/features/clases/components/fila-de-entrega.tsx": 0,
      // ENTREGAS-01d ronda 0 (C-11, §D-R0 «01d y 01e»; §D-9.1 a §D-9.6 del plan de ENTREGAS-01): de 49 a
      // 53. Esperan "Entregar tarea" o "Marcar como completada" (un solo botón, §D-9.3), "Sí, anular
      // entrega" (§D-9.4, en la entrega realizada) y, en el hilo, "Ver más comentarios" y "Enviar
      // comentario" (§D-9.6). "Tu trabajo", el campo de enlaces, la lista de enlaces y la insignia
      // del estado no llevan enEspera=. Sigue protegiendo que el número y el lugar de los botones con
      // espera cambien solo con el plan.
      "/src/features/tareas/components/formulario-de-entrega.tsx": 1,
      "/src/features/tareas/components/entrega-realizada.tsx": 1,
      "/src/features/tareas/components/hilo-privado.tsx": 2,
      "/src/features/tareas/components/tu-trabajo.tsx": 0,
      "/src/features/tareas/components/campo-de-enlaces.tsx": 0,
      "/src/features/tareas/components/lista-de-enlaces.tsx": 0,
      "/src/components/estado-entrega-badge.tsx": 0,
      // ENTREGAS-01e ronda 0 (C-12, §D-R0 «01d y 01e»; §D-10.2 y §D-10.5 del plan de ENTREGAS-01): de
      // 53 a 55. Esperan "Ver más alumnos" de la vista "Entregas" (en entregas-view.tsx, como el de
      // los compañeros en personas-view.tsx; la tabla no lleva espera) y, en acciones-de-la-tarea.tsx,
      // "Borrar con las entregas" junto a "Sí, borrar tarea" (§D-10.5.5, los dos con
      // enEspera={borrar.isPending}). El panel "Entregas" (un enlace) y la vista de la entrega de un
      // alumno (su hilo es HiloPrivado, ya contado) no llevan enEspera=. Sigue protegiendo que el
      // número y el lugar de los botones con espera cambien solo con el plan.
      "/src/features/tareas/entregas-view.tsx": 1,
      "/src/features/tareas/components/tabla-de-entregas.tsx": 0,
      "/src/features/tareas/entrega-de-alumno-view.tsx": 0,
      "/src/features/tareas/components/panel-de-entregas.tsx": 0,
      // C-7 de CALIFICACIONES-01c (§D-R0, A-5): de 55 a 56, el botón principal del panel nuevo.
      "/src/features/tareas/components/panel-de-calificacion.tsx": 1,
      "/src/features/tareas/components/calificacion-de-la-entrega.tsx": 0,
      // C-8 de CALIFICACIONES-01d (§D-R0, A-5): las cuatro ventanas, "Ver más tareas" y el resto del módulo en 0.
      "/src/features/calificaciones/components/navegacion-del-gradebook.tsx": 4,
      "/src/features/calificaciones/mis-calificaciones-view.tsx": 1,
      "/src/features/calificaciones/gradebook-view.tsx": 0,
      "/src/features/calificaciones/components/tabla-del-gradebook.tsx": 0,
      "/src/features/calificaciones/components/resumen-del-gradebook.tsx": 0,
      "/src/features/calificaciones/components/lista-de-mis-calificaciones.tsx": 0,
      "/src/features/calificaciones/components/calculo-de-calificacion.tsx": 0,
      // C-21 de CLASES-03d (§D-R0): los tres botones nuevos de "Recursos" y sus dos vistas en 0.
      "/src/features/clases/components/formulario-recurso.tsx": 1,
      "/src/features/clases/components/elemento-de-recurso.tsx": 1,
      "/src/features/clases/components/seccion-de-recursos.tsx": 1,
      "/src/features/clases/recursos-view.tsx": 0,
      "/src/features/clases/editar-recurso-view.tsx": 0,
      // C-21 de CLASES-03e (§D-R0): los siete botones con espera de "Dudas".
      "/src/features/clases/dudas-view.tsx": 1,
      "/src/features/clases/components/formulario-duda.tsx": 1,
      "/src/features/clases/components/elemento-de-duda.tsx": 2,
      "/src/features/clases/components/respuestas-de-duda.tsx": 2,
      "/src/features/clases/components/formulario-respuesta.tsx": 1,
      // FORO-01c1 ronda 0 (C-11, §E8.2): «Ver más foros».
      "/src/features/clases/foros-view.tsx": 1,
      // C-4 de CALIFICACIONES-02b (§D-R0; §D-7): de 71 a 72, «Exportar a Excel». Sigue protegiendo que el número y el lugar de los botones con espera cambien solo con el plan.
      "/src/features/calificaciones/components/exportar-a-excel.tsx": 1,
      // ADMIN-01f ronda 0 (C-17): los de la gestión de usuarios (§D-11).
      "/src/features/admin/usuarios-view.tsx": 1,
      "/src/features/admin/components/formulario-nombre-de-cuenta.tsx": 1,
      "/src/features/admin/components/formulario-alta-alumno.tsx": 1,
      "/src/features/admin/components/dialogo-dar-de-baja.tsx": 1,
      "/src/features/admin/components/dialogo-restringir-acceso.tsx": 1,
      "/src/features/admin/components/acciones-de-cuenta.tsx": 2,
      "/src/features/admin/components/estado-de-pago-de-cuenta.tsx": 1,
      "/src/features/admin/inicio-admin-view.tsx": 0,
      "/src/features/admin/usuario-view.tsx": 0,
      "/src/features/admin/components/tabla-de-usuarios.tsx": 0,
      // ADMIN-01g ronda 0 (C-19): estado de pago y movimientos (§D-11).
      "/src/features/admin/estado-pago-view.tsx": 1,
      "/src/features/admin/components/tabla-estado-pago.tsx": 2,
      "/src/features/admin/components/dialogo-estado-pago-lote.tsx": 1,
      "/src/features/admin/movimientos-view.tsx": 1,
      "/src/features/admin/components/barra-de-lote.tsx": 0,
      "/src/features/admin/components/tabla-movimientos.tsx": 0,
      // FORO-01d ronda 0 bis (C-13, §E12.4): participar, replicar y borrar en el foro.
      "/src/features/tareas/components/formulario-de-participacion.tsx": 1,
      "/src/features/tareas/components/participaciones-del-foro.tsx": 1,
      "/src/features/tareas/components/replicas-de-participacion.tsx": 3,
      "/src/features/tareas/components/participacion-del-foro.tsx": 0,
      "/src/features/tareas/components/mi-participacion.tsx": 0,
      // FORO-01e ronda 0 bis (C-14, §E13.2): los «Ver más» de «Participantes», de la participación de
      // un alumno y de los comentarios de la devolución.
      "/src/features/tareas/participantes-view.tsx": 1,
      "/src/features/tareas/participante-view.tsx": 1,
      "/src/features/tareas/components/devoluciones.tsx": 1,
      // ENVIVO-01f ronda 0 bis (C-22, §E6.B.3): la página «Clases en vivo» y el botón de entrada.
      "/src/features/envivo/components/formulario-sesion.tsx": 2,
      "/src/features/envivo/components/fila-de-sesion.tsx": 1,
      "/src/features/envivo/components/lista-de-sesiones.tsx": 1,
      "/src/components/en-vivo/boton-entrar.tsx": 1,
      "/src/features/envivo/en-vivo-view.tsx": 0,
      // ENVIVO-01h ronda 0 bis (C-32, §E8.2): las salas del administrador.
      "/src/features/envivo/components/lista-de-salas.tsx": 1,
      "/src/features/envivo/components/fila-de-sala.tsx": 1,
      "/src/features/envivo/components/formulario-sala.tsx": 2,
      "/src/features/envivo/components/selector-de-invitados.tsx": 2,
      "/src/features/envivo/salas-view.tsx": 0,
      "/src/features/envivo/nueva-sala-view.tsx": 0,
      "/src/features/envivo/editar-sala-view.tsx": 0,
      // ENVIVO-01g2 ronda 0 bis (C-40, §E-01g2.3): «Grabaciones» de Recursos.
      "/src/features/clases/components/bloque-de-grabaciones.tsx": 1,
      "/src/features/clases/components/fila-de-grabacion.tsx": 1,
      "/src/features/clases/components/reproductor-de-grabacion.tsx": 0,
      // ENVIVO-01i ronda 0 bis (C-50, §E-01i.4): «Grabaciones» y «Clases vinculadas» del administrador.
      "/src/features/envivo/components/lista-de-grabaciones-admin.tsx": 1,
      "/src/features/envivo/components/dialogo-borrar-grabacion.tsx": 1,
      "/src/features/envivo/components/formulario-vinculo.tsx": 3,
      "/src/features/envivo/components/lista-de-vinculos.tsx": 1,
      "/src/features/envivo/components/fila-de-vinculo.tsx": 1,
      "/src/features/envivo/components/fila-de-grabacion-admin.tsx": 0,
      "/src/features/envivo/en-vivo-admin-layout.tsx": 0,
      "/src/features/envivo/grabaciones-admin-view.tsx": 0,
      "/src/features/envivo/vinculos-view.tsx": 0,
    }
    for (const [ruta, cuantos] of Object.entries(fijos)) {
      expect(porArchivo.get(ruta) ?? 0, `enEspera= en ${ruta}`).toBe(cuantos)
    }
    // C-15 (4) y (5): "Sí, revocar" y "Cargar más enlaces", en tabla-enlaces.tsx o en el componente
    // de su fila; los dos viven en features/admin/components/ y tabla-enlaces.tsx lleva al menos uno.
    const resto = [...porArchivo].filter(([ruta]) => !(ruta in fijos))
    const suma = (lista: [string, number][]) =>
      lista.reduce((total, [, cuantos]) => total + cuantos, 0)
    const restoAdmin = resto.filter(([ruta]) => ruta.startsWith("/src/features/admin/components/"))
    const restoClases = resto.filter(([ruta]) =>
      ruta.startsWith("/src/features/clases/components/"),
    )
    expect(
      resto.length,
      `enEspera= fuera de la lista cerrada: ${resto.map(([r]) => r).join(", ")}`,
    ).toBe(restoAdmin.length + restoClases.length)
    expect(suma(restoAdmin)).toBe(2)
    expect(porArchivo.get("/src/features/admin/components/tabla-enlaces.tsx") ?? 0).toBeGreaterThan(
      0,
    )
    // C-11: "Agregar a la clase", "Sí, quitar" y "Ver más alumnos" del roster.
    expect(suma(restoClases)).toBe(3)
    const enBuscador = porArchivo.get("/src/features/clases/components/buscador-alumnos.tsx") ?? 0
    const enTabla = porArchivo.get("/src/features/clases/components/tabla-alumnos.tsx") ?? 0
    expect(enBuscador, "enEspera= en buscador-alumnos.tsx").toBeLessThanOrEqual(1)
    expect(enTabla, "enEspera= en tabla-alumnos.tsx").toBeGreaterThanOrEqual(1)
    expect(enTabla, "enEspera= en tabla-alumnos.tsx").toBeLessThanOrEqual(2)
  })

  // CLASES-a ronda 0 (C-8, §D-R0; §D-A5 y V-04 del plan de CLASES-01): el vidrio fuerte suma la
  // tarjeta interna del bloque destacado (bloque-destacado.tsx) y la tarjeta de clase
  // (tarjeta-clase.tsx); el vidrio azul, que hasta hoy no existía en el código, pasa a vivir en
  // exactamente bloque-destacado.tsx. El vidrio sin variante no cambia: PanelMisClases, el
  // encabezado de la clase y los formularios usan Card. Sigue protegiendo que ningún archivo gane
  // vidrio fuera de la lista cerrada del plan y que data-material y data-densidad no salgan del
  // contenedor del rol.
  // CLASES-02 ronda 0 de 02d (C-21, Enmienda 1, M-03; §D-2D1 y §D-2D3): el vidrio fuerte suma la
  // lista de clases de la barra lateral (components/layout/lista-de-clases.tsx: la insignia de la
  // variante blanca y el elemento activo, como los destinos) y el grupo "Tipo de publicación"
  // (features/clases/components/formulario-publicacion.tsx: "Elemento sobre vidrio", porque el
  // formulario ya es una Card). El vidrio sin variante, el vidrio azul y data-material no cambian.
  // Sigue protegiendo que ningún archivo gane vidrio fuera de la lista cerrada del plan.
  it("V-07: vidrio, vidrio fuerte y vidrio azul solo en la lista final del plan (igualdad exacta)", () => {
    // DESIGN-01b-1, ronda 1 (plan-01b.md, §D-9, texto de referencia de la ronda 1): igualdad
    // exacta con la lista final. toEqual acepta el (string | undefined)[] de rutasDe; una ruta
    // undefined haría fallar la igualdad.
    const vidrio = rutasDe(coincidencias(/"[^"\n]*(?<![\w-])vidrio(?![\w-])[^"\n]*"/))
    expect(vidrio).toContain("/src/components/ui/card.tsx")
    expect(vidrio).toEqual([
      "/src/components/layout/barra-navegacion.tsx",
      "/src/components/layout/barra-superior.tsx",
      "/src/components/layout/pie-de-pagina.tsx",
      "/src/components/ui/card.tsx",
    ])
    const vidrioFuerte = rutasDe(coincidencias(/\bvidrio-fuerte\b/))
    expect(vidrioFuerte).toContain("/src/components/ui/button-variants.ts")
    expect(vidrioFuerte).toEqual([
      "/src/components/cargando.tsx",
      "/src/components/layout/barra-navegacion.tsx",
      "/src/components/layout/lista-de-clases.tsx",
      "/src/components/ui/button-variants.ts",
      // ADMIN-01f ronda 0 (C-17b, Enmienda 9; §D-11 y DESIGN §7.3): de 12 a 13. El control segmentado
      // "Deudor" / "Al corriente" de la ficha (estado-de-pago-de-cuenta.tsx), en vidrio fuerte dentro
      // de la Card de la ficha, como el de /admin/clases. El vidrio sin variante y el vidrio azul no
      // cambian, y la igualdad sigue exacta.
      "/src/features/admin/components/estado-de-pago-de-cuenta.tsx",
      "/src/features/auth/components/panel-anuncios.tsx",
      // ADMIN-01c ronda 0 (C-9c, Enmienda 9, P-01c-2; §D-10 y DESIGN §7.3): de 11 a 12. El control
      // segmentado "Activas" / "Archivadas" de /admin/clases es un grupo en vidrio fuerte dentro de la
      // Card de la vista ("Elemento sobre vidrio"); en el contexto opaco del admin vale --surface. El
      // vidrio sin variante y el vidrio azul no cambian, y la igualdad sigue exacta.
      "/src/features/clases/clases-admin-view.tsx",
      "/src/features/clases/components/bloque-destacado.tsx",
      // TAREAS-01e ronda 0 complementaria (C-14, Enmienda 6; §D-11 y DESIGN §7.7): de 9 a 11. La fila
      // de entrega (§7.7, vidrio fuerte) y la fila del material, con el mismo material. Las secciones de
      // tema, la vista de categorías, el editor y los formularios de tema toman su vidrio de Card. El
      // vidrio sin variante, el vidrio azul y data-material no cambian, y la igualdad sigue exacta.
      // CLASES-03d ronda 0 (C-22 y C-23, §D-R0; §D-8.3 y §D-8.7): suma la fila de un recurso
      // (elemento-de-recurso.tsx, vidrio fuerte como la fila del material, §7.22) y sale
      // formulario-publicacion.tsx: su único vidrio fuerte era el grupo "Tipo de publicación", que deja
      // de existir con el formulario solo de anuncios. El vidrio sin variante, el vidrio azul y
      // data-material no cambian, y la igualdad sigue exacta.
      "/src/features/clases/components/elemento-de-recurso.tsx",
      "/src/features/clases/components/elemento-de-trabajo.tsx",
      "/src/features/clases/components/fila-de-entrega.tsx",
      "/src/features/clases/components/tarjeta-clase.tsx",
      // TAREAS-01d ronda 0, complementaria 2 (C-13 (5), Enmienda 4; S-13 y DESIGN §7.3): el control
      // segmentado de entregas tardías del formulario de tarea, copia del de "Tipo de publicación"
      // ("Elemento sobre vidrio" dentro de una Card). Es el único archivo nuevo de 01d con vidrio; el
      // vidrio sin variante, el vidrio azul y data-material no cambian, y la igualdad sigue exacta.
      "/src/features/tareas/components/formulario-tarea.tsx",
    ])
    expect(rutasDe(coincidencias(/\bvidrio-azul\b/))).toEqual([
      "/src/features/clases/components/bloque-destacado.tsx",
    ])
    // C-12 de CALIFICACIONES-01d (§D-R0, A-5): suma el contexto opaco de la raíz del gradebook (M-03).
    // ADMIN-01c ronda 0 (C-9b, Enmienda 9, P-01c-1; E-23 y §D-10): suma el diálogo de borrar una
    // clase. Su DialogContent se monta en el portal, fuera de la raíz de ContenedorRol, así que lleva
    // data-material="opaco" y data-densidad="densa" propios. Sigue protegiendo que los atributos del
    // contexto solo entran con el plan y que ningún componente se marca opaco por su cuenta.
    // ADMIN-01f ronda 0 (C-17b, Enmienda 9; E-23 y §D-11): suman los dos diálogos de la ficha (dar de
    // baja y restringir acceso), con sus atributos propios en el DialogContent del portal. Sigue
    // protegiendo lo mismo, con igualdad exacta.
    expect(rutasDe(coincidencias(/data-material|data-densidad/))).toEqual([
      "/src/components/layout/contenedor-rol.tsx",
      "/src/features/admin/components/dialogo-dar-de-baja.tsx",
      // ADMIN-01g ronda 0 (C-19b, Enmienda 9 y Enmienda 15): suma el diálogo del cambio masivo de
      // estado de pago, con sus atributos propios en el DialogContent del portal: 6 rutas.
      "/src/features/admin/components/dialogo-estado-pago-lote.tsx",
      "/src/features/admin/components/dialogo-restringir-acceso.tsx",
      "/src/features/calificaciones/gradebook-view.tsx",
      "/src/features/clases/components/dialogo-borrar-clase.tsx",
      // ENVIVO-01i ronda 0 bis (C-51, §E-01i.4; E-23): suma el diálogo de borrar una grabación, con sus
      // atributos propios en el DialogContent del portal. Sigue protegiendo lo mismo, con igualdad
      // exacta.
      "/src/features/envivo/components/dialogo-borrar-grabacion.tsx",
    ])
  })
})

describe("ataque (DESIGN-01a r1): rojo sobre vidrio (V-13) y Toaster único", () => {
  // AUTH-03b ronda 0 (C-16, Enmienda 5): la insignia `danger` de components/ui/badge.tsx pinta
  // text-danger sobre su fondo --danger-soft sólido, en la misma cadena de clases, y el archivo no usa
  // text-destructive. Sigue protegiendo que el texto rojo solo aparezca donde el plan lo permite
  // (sólido, --danger-soft o iconos), nunca sobre vidrio al 62 %; ningún archivo de features/ gana
  // texto rojo (la insignia "Revocado" usa <Badge variant="danger">).
  it("V-13: texto rojo solo donde el plan lo permite (sólido, --danger-soft o iconos)", () => {
    const rojo = /\btext-(destructive|danger)([^-\w]|$)/
    expect(rutasDe(coincidencias(rojo, soloTsx))).toEqual([
      "/src/components/error-de-campo.tsx",
      "/src/components/mensaje-error.tsx",
      "/src/components/ui/badge.tsx",
      "/src/components/ui/sonner.tsx",
      "/src/features/auth/acceso-restringido-view.tsx",
    ])
    const enBadge = coincidencias(rojo, soloTsx).filter((l) =>
      l.startsWith("/src/components/ui/badge.tsx:"),
    )
    expect(enBadge.length, "badge.tsx no pinta la variante danger").toBeGreaterThan(0)
    for (const linea of enBadge) {
      expect(linea, "rojo en badge.tsx sin su fondo --danger-soft").toMatch(/\bbg-danger-soft\b/)
      expect(linea, "badge.tsx usa text-destructive").not.toMatch(/\btext-destructive\b/)
    }
  })

  it("en acceso restringido, el rojo solo va en los dos iconos (aria-hidden), nunca en texto", () => {
    const lineas = coincidencias(/\btext-danger\b/).filter((l) => l.includes("acceso-restringido"))
    expect(lineas).toHaveLength(2)
    for (const linea of lineas) expect(linea).toContain('aria-hidden="true"')
  })

  it("solo app/providers.tsx importa el Toaster de components/ui/sonner", () => {
    expect(rutasDe(coincidencias(/components\/ui\/sonner/))).toEqual(["/src/app/providers.tsx"])
    expect(rutasDe(coincidencias(/\bToaster\b/))).toEqual([
      "/src/app/providers.tsx",
      "/src/components/ui/sonner.tsx",
    ])
  })
})
