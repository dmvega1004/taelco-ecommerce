-- =====================================================================
-- TAELCO E-commerce — Migración 13
-- Gestión de productos desde el panel admin
--
-- · products: updated_at (fecha de última edición, también para el sitemap)
--   y sku (referencia de los productos sin variantes).
-- · product_variants: updated_at.
-- · Límites de tamaño y tipo en los buckets: el navegador sube directo a
--   Storage con una URL firmada, así que el límite real lo pone el bucket.
--
-- Idempotente: se puede ejecutar más de una vez sin romper nada.
-- Requiere la función tocar_updated_at() de la migración 12.
-- Ejecutar en Supabase → SQL Editor → New query
-- =====================================================================


-- ---------------------------------------------------------------------
-- COLUMNAS NUEVAS
-- ---------------------------------------------------------------------

ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE products ADD COLUMN IF NOT EXISTS sku        TEXT;   -- solo productos sin variantes

ALTER TABLE product_variants ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);


-- ---------------------------------------------------------------------
-- updated_at automático (función de la migración 12)
-- ---------------------------------------------------------------------

DROP TRIGGER IF EXISTS trg_products_updated ON products;
CREATE TRIGGER trg_products_updated
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();

DROP TRIGGER IF EXISTS trg_product_variants_updated ON product_variants;
CREATE TRIGGER trg_product_variants_updated
  BEFORE UPDATE ON product_variants
  FOR EACH ROW EXECUTE FUNCTION tocar_updated_at();


-- ---------------------------------------------------------------------
-- LÍMITES DE LOS BUCKETS
-- ---------------------------------------------------------------------
-- Los mismos que valida la Server Action crearUrlSubida. No afectan los
-- archivos ya subidos, solo las subidas nuevas.

UPDATE storage.buckets
SET file_size_limit = 5 * 1024 * 1024,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id IN ('productos', 'proyectos');

UPDATE storage.buckets
SET file_size_limit = 20 * 1024 * 1024,
    allowed_mime_types = ARRAY['application/pdf']
WHERE id = 'documentos';


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE (table_name = 'products' AND column_name IN ('updated_at', 'sku'))
   OR (table_name = 'product_variants' AND column_name = 'updated_at')
ORDER BY table_name, column_name;

SELECT event_object_table AS tabla, trigger_name
FROM information_schema.triggers
WHERE trigger_name IN ('trg_products_updated', 'trg_product_variants_updated');

SELECT id AS bucket, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id IN ('productos', 'proyectos', 'documentos');
