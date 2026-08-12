-- =====================================================================
-- TAELCO E-commerce — Migración 01
-- Añade: variantes de producto, subcategorías y documentos técnicos
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. NUEVAS COLUMNAS EN products
-- ---------------------------------------------------------------------

-- Subcategoría: segundo nivel jerárquico bajo `category`.
-- Ej: category = 'Control de Acceso', subcategory = 'Paneles de Acceso'
ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory TEXT;

-- Documentos técnicos descargables (manuales, datasheets, guías).
-- Formato: [{"nombre":"...", "tipo":"...", "url":"...", "peso":"..."}]
ALTER TABLE products ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb;

-- Marca del fabricante (ZKTeco, BFT, LiftMaster, Accessmatic...)
ALTER TABLE products ADD COLUMN IF NOT EXISTS brand TEXT;

-- true = el producto se compra eligiendo un modelo de product_variants.
-- En ese caso products.price actúa como precio "desde" (el menor de las variantes).
ALTER TABLE products ADD COLUMN IF NOT EXISTS has_variants BOOLEAN DEFAULT FALSE;


-- ---------------------------------------------------------------------
-- 2. TABLA product_variants
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS product_variants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

  name            TEXT NOT NULL,          -- "InBio160 Pro Plus"
  sku             TEXT,                   -- "AC02-CB11H-U10"
  price           NUMERIC NOT NULL,
  stock           INTEGER NOT NULL DEFAULT 0,
  image_url       TEXT,                   -- opcional: foto propia de la variante

  -- Solo las especificaciones que DIFIEREN entre modelos.
  -- Las compartidas viven en products.specifications
  specifications  JSONB DEFAULT '{}'::jsonb,

  sort_order      INTEGER NOT NULL DEFAULT 0,
  active          BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_variants_product  ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_products_subcat   ON products(subcategory);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);


-- ---------------------------------------------------------------------
-- 3. SEGURIDAD (RLS) — lectura pública, igual que products
-- ---------------------------------------------------------------------

ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica de variantes" ON product_variants;
CREATE POLICY "Lectura publica de variantes"
  ON product_variants FOR SELECT
  USING (true);


-- ---------------------------------------------------------------------
-- 4. PREPARACIÓN PARA EL CHECKOUT (Sprint C)
-- Sin esto, una orden no puede registrar QUÉ modelo se compró.
-- ---------------------------------------------------------------------

ALTER TABLE order_items ADD COLUMN IF NOT EXISTS variant_id UUID REFERENCES product_variants(id);


-- ---------------------------------------------------------------------
-- 5. NORMALIZAR LOS 2 PRODUCTOS EXISTENTES
-- ---------------------------------------------------------------------

UPDATE products
SET category = 'Motores',
    subcategory = 'Motores para Portones Seccionados',
    brand = 'Accessmatic'
WHERE name ILIKE '%RAPTOR1200%';

UPDATE products
SET category = 'Motores',
    subcategory = 'Motores para Portones Batientes',
    brand = 'BFT'
WHERE name ILIKE '%BFT Phobos%';


-- ---------------------------------------------------------------------
-- VERIFICACIÓN — debe devolver las columnas nuevas
-- ---------------------------------------------------------------------

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;
