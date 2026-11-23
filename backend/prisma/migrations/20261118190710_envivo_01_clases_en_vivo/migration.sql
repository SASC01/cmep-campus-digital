-- ENVIVO-01b: clases en vivo, salas del administrador, grabaciones y clases vinculadas.
-- Solo agrega (un tipo, cinco tablas, índices y CHECK); no cambia ninguna tabla existente.

-- CreateEnum
CREATE TYPE "estado_grabacion" AS ENUM ('pendiente', 'lista', 'fallida', 'borrada');

-- CreateTable
CREATE TABLE "sesiones_en_vivo" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "clase_id" UUID,
    "creado_por" UUID NOT NULL,
    "titulo" TEXT NOT NULL,
    "inicio" TIMESTAMPTZ(3) NOT NULL,
    "duracion_minutos" INTEGER NOT NULL,
    "termina_en" TIMESTAMPTZ(3) NOT NULL,
    "meeting_id" TEXT NOT NULL,
    "abierta_en" TIMESTAMPTZ(3),
    "trabajo_id" TEXT,
    "version" INTEGER NOT NULL DEFAULT 0,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesiones_en_vivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invitaciones_de_sala" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sesion_id" UUID NOT NULL,
    "clase_id" UUID,
    "usuario_id" UUID,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invitaciones_de_sala_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grabaciones" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "record_id" TEXT NOT NULL,
    "sesion_id" UUID,
    "titulo" TEXT NOT NULL,
    "grabada_en" TIMESTAMPTZ(3) NOT NULL,
    "duracion_segundos" INTEGER,
    "tamano" BIGINT,
    "clave_objeto" TEXT NOT NULL,
    "estado" "estado_grabacion" NOT NULL DEFAULT 'pendiente',
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "grabaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grabaciones_de_clase" (
    "clase_id" UUID NOT NULL,
    "grabacion_id" UUID NOT NULL,
    "grabada_en" TIMESTAMPTZ(3) NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "grabaciones_de_clase_pkey" PRIMARY KEY ("clase_id","grabacion_id")
);

-- CreateTable
CREATE TABLE "clases_vinculadas" (
    "clase_id" UUID NOT NULL,
    "origen_id" UUID NOT NULL,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clases_vinculadas_pkey" PRIMARY KEY ("clase_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sesiones_en_vivo_meeting_id_key" ON "sesiones_en_vivo"("meeting_id");

-- CreateIndex
CREATE INDEX "sesiones_en_vivo_clase_id_inicio_id_idx" ON "sesiones_en_vivo"("clase_id", "inicio" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "sesiones_en_vivo_clase_id_termina_en_idx" ON "sesiones_en_vivo"("clase_id", "termina_en");

-- CreateIndex
CREATE INDEX "invitaciones_de_sala_sesion_id_idx" ON "invitaciones_de_sala"("sesion_id");

-- CreateIndex
CREATE UNIQUE INDEX "grabaciones_record_id_key" ON "grabaciones"("record_id");

-- CreateIndex
CREATE UNIQUE INDEX "grabaciones_clave_objeto_key" ON "grabaciones"("clave_objeto");

-- CreateIndex
CREATE INDEX "grabaciones_grabada_en_id_idx" ON "grabaciones"("grabada_en" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "grabaciones_sesion_id_idx" ON "grabaciones"("sesion_id");

-- CreateIndex
CREATE INDEX "grabaciones_de_clase_clase_id_grabada_en_idx" ON "grabaciones_de_clase"("clase_id", "grabada_en" DESC, "grabacion_id" DESC);

-- CreateIndex
CREATE INDEX "grabaciones_de_clase_grabacion_id_idx" ON "grabaciones_de_clase"("grabacion_id");

-- CreateIndex
CREATE INDEX "clases_vinculadas_origen_id_idx" ON "clases_vinculadas"("origen_id");

-- AddForeignKey
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_clase_id_fkey" FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_creado_por_fkey" FOREIGN KEY ("creado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_sesion_id_fkey" FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_clase_id_fkey" FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_sesion_id_fkey" FOREIGN KEY ("sesion_id") REFERENCES "sesiones_en_vivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_clase_id_fkey" FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grabaciones_de_clase" ADD CONSTRAINT "grabaciones_de_clase_grabacion_id_fkey" FOREIGN KEY ("grabacion_id") REFERENCES "grabaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_clase_id_fkey" FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_origen_id_fkey" FOREIGN KEY ("origen_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A mano (ENVIVO-01b, §E2.1; Prisma no expresa CHECK ni índices parciales o con INCLUDE):
-- sesiones_en_vivo. La duración va de 15 a 300 minutos; termina_en es siempre inicio + duración; las
-- salas del administrador (clase_id NULL) se listan con sus dos índices parciales; el sondeo de
-- grabaciones recorre solo las sesiones abiertas.
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_duracion"
  CHECK ("duracion_minutos" BETWEEN 15 AND 300);
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_termina_en"
  CHECK ("termina_en" = "inicio" + make_interval(mins => "duracion_minutos"));
CREATE INDEX "sesiones_en_vivo_salas_idx" ON "sesiones_en_vivo"("inicio" DESC, "id" DESC)
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_salas_termina_en_idx" ON "sesiones_en_vivo"("termina_en")
  WHERE "clase_id" IS NULL;
CREATE INDEX "sesiones_en_vivo_abiertas_idx" ON "sesiones_en_vivo"("abierta_en")
  WHERE "abierta_en" IS NOT NULL;

-- A mano (ENVIVO-01b, §E2.1; Prisma no expresa CHECK ni índices parciales o con INCLUDE):
-- invitaciones_de_sala. Cada invitación es una clase completa o una persona, nunca las dos ni
-- ninguna; sin repetidos por sala, y la búsqueda por clase o por persona.
ALTER TABLE "invitaciones_de_sala" ADD CONSTRAINT "invitaciones_de_sala_un_destino"
  CHECK (num_nonnulls("clase_id", "usuario_id") = 1);
CREATE UNIQUE INDEX "invitaciones_de_sala_clase_unica" ON "invitaciones_de_sala"("sesion_id", "clase_id")
  WHERE "clase_id" IS NOT NULL;
CREATE UNIQUE INDEX "invitaciones_de_sala_usuario_unico" ON "invitaciones_de_sala"("sesion_id", "usuario_id")
  WHERE "usuario_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_clase_idx" ON "invitaciones_de_sala"("clase_id") WHERE "clase_id" IS NOT NULL;
CREATE INDEX "invitaciones_de_sala_usuario_idx" ON "invitaciones_de_sala"("usuario_id") WHERE "usuario_id" IS NOT NULL;

-- A mano (ENVIVO-01b, §E2.1; Prisma no expresa CHECK ni índices parciales o con INCLUDE):
-- grabaciones. Una grabación lista tiene tamaño (una lápida 'borrada' no); el uso del administrador
-- suma los tamaños de las listas con un recorrido del índice.
ALTER TABLE "grabaciones" ADD CONSTRAINT "grabaciones_lista_con_tamano"
  CHECK ("estado" <> 'lista' OR "tamano" IS NOT NULL);
CREATE INDEX "grabaciones_listas_uso_idx" ON "grabaciones"("grabada_en") INCLUDE ("tamano")
  WHERE "estado" = 'lista';

-- A mano (ENVIVO-01b, §E2.1; Prisma no expresa CHECK ni índices parciales o con INCLUDE):
-- clases_vinculadas. Una clase no se vincula a sí misma.
ALTER TABLE "clases_vinculadas" ADD CONSTRAINT "clases_vinculadas_distintas" CHECK ("clase_id" <> "origen_id");
