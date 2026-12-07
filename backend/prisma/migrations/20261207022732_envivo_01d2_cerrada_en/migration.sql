-- ENVIVO-01d2b (PARADA-1, DH-29 a): la hora en que la plataforma vio que el aula de una sesión ya
-- abierta dejó de existir en el proveedor. NULL mientras sigue, si nunca se abrió o si un moderador
-- la volvió a abrir. Solo agrega: no reescribe la tabla ni cambia las filas que ya existen.

-- AlterTable
ALTER TABLE "sesiones_en_vivo" ADD COLUMN "cerrada_en" TIMESTAMPTZ(3);

-- Una sesión solo se marca cerrada si se abrió.
ALTER TABLE "sesiones_en_vivo" ADD CONSTRAINT "sesiones_en_vivo_cerrada_tras_abrir"
  CHECK ("cerrada_en" IS NULL OR "abierta_en" IS NOT NULL);

-- El cierre busca las abiertas sin cerrar que siguen en su horario, de 50 en 50 por (termina_en, id).
CREATE INDEX "sesiones_en_vivo_abiertas_sin_cerrar_idx" ON "sesiones_en_vivo"("termina_en", "id")
  WHERE "abierta_en" IS NOT NULL AND "cerrada_en" IS NULL;
