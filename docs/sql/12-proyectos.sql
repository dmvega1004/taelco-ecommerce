-- =====================================================================
-- TAELCO E-commerce — Migración 12
-- Proyectos realizados (portafolio de trabajos)
--
-- Administrable desde el panel: TAELCO publica un trabajo el mismo día
-- que lo termina, sin depender del desarrollador.
--
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================

CREATE TABLE IF NOT EXISTS projects (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Identificación
  slug         TEXT NOT NULL UNIQUE,   -- automatizacion-acceso-conjunto-floridablanca
  title        TEXT NOT NULL,

  -- Clasificación — los valores se validan desde el código
  work_type    TEXT NOT NULL,          -- instalacion · mantenimiento · fabricacion · adecuacion
  sector       TEXT,                   -- conjunto_residencial · industria · comercio · institucion

  -- Contexto
  city         TEXT,
  completed_at DATE,                   -- fecha aproximada del trabajo

  -- El cliente solo se nombra si autorizó. Si no, se muestra el sector y el municipio.
  client_name       TEXT,
  show_client_name  BOOLEAN NOT NULL DEFAULT FALSE,

  -- La narrativa: es lo que convierte una foto en un argumento de venta
  problem      TEXT,                   -- qué tenían antes y qué no funcionaba
  solution     TEXT,                   -- qué se hizo y qué se resolvió
  equipment    TEXT,                   -- equipos instalados, texto libre

  -- Marcas involucradas: permite cruzar el proyecto con /marcas/[slug]
  brands       TEXT[] DEFAULT '{}',

  -- Imágenes (bucket público `proyectos` en Storage)
  cover_url    TEXT,                   -- la principal, horizontal
  before_url   TEXT,                   -- el "antes", opcional pero muy persuasivo
  gallery_urls TEXT[] DEFAULT '{}',

  -- Publicación
  featured     BOOLEAN NOT NULL DEFAULT FALSE,  -- aparece en /nosotros
  sort_order   INTEGER NOT NULL DEFAULT 0,
  active       BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_projects_slug     ON projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_active   ON projects(active, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_type     ON projects(work_type);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured) WHERE featured = true;


-- ---------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION tocar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_projects_updated ON projects;
CREATE TRIGGER trg_projects_updated
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();


-- ---------------------------------------------------------------------
-- SEGURIDAD (RLS)
-- ---------------------------------------------------------------------
-- A diferencia de pedidos o cotizaciones, los proyectos SÍ son contenido
-- público: la vitrina los lee con la llave pública. Pero solo los activos.
-- La escritura va siempre por el servidor con la service role key.

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de proyectos activos" ON projects;
CREATE POLICY "Lectura publica de proyectos activos"
  ON projects FOR SELECT
  USING (active = true);


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'projects'
ORDER BY ordinal_position;
