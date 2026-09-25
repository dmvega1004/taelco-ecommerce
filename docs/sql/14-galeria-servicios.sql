-- =====================================================================
-- TAELCO E-commerce — Migración 14
-- Galería por servicio y servicios asignados a cada proyecto
--
-- · projects.services: slugs de los servicios de /servicios a los que
--   pertenece el proyecto ("Proyectos relacionados" de cada servicio).
-- · service_photos: fotos rápidas de trabajos por servicio (módulo Galería
--   del panel), con portada opcional por servicio.
-- · Bucket público `servicios` para esas fotos.
--
-- Los slugs de servicio se validan en el código contra SERVICIOS
-- (src/lib/servicios.ts); la base no los restringe, para poder agregar
-- servicios sin otra migración.
--
-- Idempotente: se puede ejecutar más de una vez sin romper nada.
-- Requiere la función tocar_updated_at() de la migración 12.
-- Ejecutar en Supabase → SQL Editor → New query
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. SERVICIOS DE CADA PROYECTO
-- ---------------------------------------------------------------------

ALTER TABLE projects ADD COLUMN IF NOT EXISTS services TEXT[] NOT NULL DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_projects_services ON projects USING GIN (services);

-- Relleno inicial con la regla que usaba el sitio (tipo de trabajo y marca).
-- Solo proyectos sin servicios: no pisa lo que ya se haya editado en el panel.
UPDATE projects
SET services = ARRAY(
  SELECT DISTINCT servicio
  FROM unnest(ARRAY[
    CASE work_type
      WHEN 'mantenimiento' THEN 'mantenimiento-preventivo'
      WHEN 'reparacion'    THEN 'reparacion-de-portones'
      WHEN 'instalacion'   THEN 'instalacion-de-portones-automaticos'
      WHEN 'adecuacion'    THEN 'instalacion-de-portones-automaticos'
      WHEN 'fabricacion'   THEN 'fabricacion-de-portones'
    END,
    CASE WHEN 'zkteco' = ANY(COALESCE(brands, '{}')) THEN 'control-de-acceso' END
  ]) AS servicio
  WHERE servicio IS NOT NULL
)
WHERE services = '{}';


-- ---------------------------------------------------------------------
-- 2. FOTOS DE LA GALERÍA POR SERVICIO
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS service_photos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  service_slug  TEXT NOT NULL,                 -- slug de SERVICIOS, validado en el código
  image_url     TEXT NOT NULL,                 -- URL pública del bucket `servicios`
  caption       TEXT,                          -- descripción que se ve en el visor
  alt_text      TEXT,                          -- texto alternativo
  city          TEXT,
  taken_at      DATE,
  project_id    UUID REFERENCES projects(id) ON DELETE SET NULL,

  is_cover      BOOLEAN NOT NULL DEFAULT FALSE, -- reemplaza la portada fija del servicio
  sort_order    INTEGER NOT NULL DEFAULT 0,
  active        BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_service_photos_servicio
  ON service_photos(service_slug, active, sort_order);

-- Una sola portada activa por servicio
CREATE UNIQUE INDEX IF NOT EXISTS uq_service_photos_portada
  ON service_photos(service_slug)
  WHERE is_cover AND active;

DROP TRIGGER IF EXISTS trg_service_photos_updated ON service_photos;
CREATE TRIGGER trg_service_photos_updated
  BEFORE UPDATE ON service_photos
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

-- Lectura pública solo de las fotos activas. Sin políticas de escritura:
-- se escribe siempre desde el servidor con la service role key.
ALTER TABLE service_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de fotos activas" ON service_photos;
CREATE POLICY "Lectura publica de fotos activas"
  ON service_photos FOR SELECT
  USING (active = true);


-- ---------------------------------------------------------------------
-- 3. BUCKET `servicios`
-- ---------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('servicios', 'servicios', true, 5 * 1024 * 1024, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'projects' AND column_name = 'services';

SELECT slug, work_type, brands, services
FROM projects
ORDER BY created_at;

SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'service_photos'
ORDER BY ordinal_position;

SELECT indexname FROM pg_indexes WHERE tablename IN ('service_photos', 'projects') AND indexname LIKE ANY (ARRAY['idx_service_photos%', 'uq_service_photos%', 'idx_projects_services']);

SELECT policyname, cmd FROM pg_policies WHERE tablename = 'service_photos';

SELECT id, public, file_size_limit, allowed_mime_types FROM storage.buckets WHERE id = 'servicios';
