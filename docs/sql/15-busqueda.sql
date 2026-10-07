-- =====================================================================
-- TAELCO E-commerce — Migración 15
-- Búsqueda por raíces, sin tildes, en productos y proyectos
--
-- El buscador (src/lib/busqueda.ts) convierte la consulta en raíces:
-- "motores corredizos" → {motor, corred}. Cada elemento de `raices`
-- puede traer sinónimos separados por "|": "talanq|barrer".
-- Un registro coincide si TODAS las raíces aparecen (al menos una de sus
-- alternativas) en su texto normalizado, en cualquier orden y campo.
--
-- · normalizar_busqueda(): minúsculas, sin tildes y sin signos.
-- · buscar_productos(): productos activos y sus variantes activas.
-- · buscar_proyectos(): proyectos activos.
--
-- SECURITY INVOKER: respetan las políticas RLS de quien consulta.
-- Idempotente: se puede ejecutar más de una vez sin romper nada.
-- Ejecutar en Supabase → SQL Editor → New query
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. NORMALIZACIÓN
-- ---------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS unaccent;

-- unaccent puede quedar en public o en extensions según cómo se instaló;
-- el search_path fijo cubre ambos casos.
CREATE OR REPLACE FUNCTION normalizar_busqueda(texto TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public, extensions, pg_catalog
AS $$
  SELECT trim(regexp_replace(unaccent(lower(coalesce(texto, ''))), '[^a-z0-9]+', ' ', 'g'))
$$;

-- TRUE si cada elemento de `raices` tiene al menos una alternativa contenida en `texto`
CREATE OR REPLACE FUNCTION coincide_raices(texto TEXT, raices TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public, extensions, pg_catalog
AS $$
  SELECT cardinality(coalesce(raices, '{}')) > 0
    AND NOT EXISTS (
      SELECT 1
      FROM unnest(raices) AS r(grupo)
      WHERE NOT EXISTS (
        SELECT 1
        FROM unnest(string_to_array(r.grupo, '|')) AS a(alternativa)
        WHERE normalizar_busqueda(a.alternativa) <> ''
          AND texto ILIKE '%' || normalizar_busqueda(a.alternativa) || '%'
      )
    )
$$;


-- ---------------------------------------------------------------------
-- 2. PRODUCTOS
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION buscar_productos(raices TEXT[], limite INT DEFAULT NULL)
RETURNS SETOF products
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, extensions, pg_catalog
AS $$
  SELECT p.*
  FROM products p
  CROSS JOIN LATERAL (
    SELECT
      normalizar_busqueda(p.name) AS nombre,
      normalizar_busqueda(concat_ws(' ',
        p.name, p.short_description, p.description, p.brand,
        p.category, p.subcategory, p.sku, p.technologies,
        (
          SELECT string_agg(concat_ws(' ', v.name, v.sku), ' ')
          FROM product_variants v
          WHERE v.product_id = p.id AND v.active = true
        )
      )) AS todo
  ) t
  WHERE p.active = true
    AND coincide_raices(t.todo, raices)
  -- Primero los que coinciden en el nombre
  ORDER BY coincide_raices(t.nombre, raices) DESC, p.name
  LIMIT limite
$$;


-- ---------------------------------------------------------------------
-- 3. PROYECTOS
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION buscar_proyectos(raices TEXT[], limite INT DEFAULT NULL)
RETURNS SETOF projects
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, extensions, pg_catalog
AS $$
  SELECT p.*
  FROM projects p
  WHERE p.active = true
    AND coincide_raices(normalizar_busqueda(concat_ws(' ', p.title, p.equipment, p.city, p.problem)), raices)
  ORDER BY coincide_raices(normalizar_busqueda(p.title), raices) DESC,
           p.sort_order,
           p.completed_at DESC NULLS LAST
  LIMIT limite
$$;


-- ---------------------------------------------------------------------
-- 4. PERMISOS
-- ---------------------------------------------------------------------

GRANT EXECUTE ON FUNCTION normalizar_busqueda(TEXT)           TO anon, authenticated;
GRANT EXECUTE ON FUNCTION coincide_raices(TEXT, TEXT[])        TO anon, authenticated;
GRANT EXECUTE ON FUNCTION buscar_productos(TEXT[], INT)        TO anon, authenticated;
GRANT EXECUTE ON FUNCTION buscar_proyectos(TEXT[], INT)        TO anon, authenticated;


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT normalizar_busqueda('Biometría ¡Cámaras! Ñandú') AS normalizado;  -- biometria camaras nandu

SELECT name FROM buscar_productos(ARRAY['motor', 'corred'], 5);
SELECT name FROM buscar_productos(ARRAY['ac02'], 5);
SELECT title FROM buscar_proyectos(ARRAY['manten'], 5);
