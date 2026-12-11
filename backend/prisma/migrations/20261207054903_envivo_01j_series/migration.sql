-- ENVIVO-01ja (PARADA-2, §E10): las series de clases en vivo. Una serie agrupa las sesiones que se
-- programaron juntas por días de la semana y hora; cada sesión sigue siendo una fila propia de
-- sesiones_en_vivo, con su entrada, su aviso y su grabación. Solo agrega: una tabla, una columna
-- nullable, dos índices, dos llaves foráneas y tres CHECK; no reescribe ninguna tabla ni cambia las
-- filas que ya existen.

-- AlterTable
ALTER TABLE "sesiones_en_vivo" ADD COLUMN "serie_id" UUID;

-- CreateTable
CREATE TABLE "series_en_vivo" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "clase_id" UUID NOT NULL,
    "dias" INTEGER NOT NULL,
    "hasta" DATE NOT NULL,
    "zona" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "creado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "series_en_vivo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "series_en_vivo_clase_id_idx" ON "series_en_vivo"("clase_id");

-- CreateIndex
CREATE INDEX "sesiones_en_vivo_serie_id_inicio_idx" ON "sesiones_en_vivo"("serie_id", "inicio");

-- AddForeignKey
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_serie_id_fkey" FOREIGN KEY ("serie_id") REFERENCES "series_en_vivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "series_en_vivo" ADD CONSTRAINT "series_en_vivo_clase_id_fkey" FOREIGN KEY ("clase_id") REFERENCES "clases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A mano (ENVIVO-01ja, §E10.5; Prisma no expresa CHECK): los días son un mapa de bits (lunes = 1,
-- martes = 2, … domingo = 64) con al menos un día; la zona horaria con que se programó la serie
-- (nombre IANA) no está vacía ni pasa de 64 caracteres; solo las sesiones de una clase son de una
-- serie (las salas del administrador no se repiten).
ALTER TABLE "series_en_vivo" ADD CONSTRAINT "series_en_vivo_dias"
  CHECK ("dias" BETWEEN 1 AND 127);
ALTER TABLE "series_en_vivo" ADD CONSTRAINT "series_en_vivo_zona"
  CHECK (char_length("zona") BETWEEN 1 AND 64);
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_serie_solo_en_clase"
  CHECK ("serie_id" IS NULL OR "clase_id" IS NOT NULL);
