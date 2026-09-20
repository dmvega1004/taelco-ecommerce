-- =====================================================================
-- TAELCO E-commerce — Migración 09
-- Solicitudes de cotización empresarial y mensajes de contacto
--
-- Hoy el único canal de contacto es WhatsApp, y nada queda registrado.
-- Estas dos tablas convierten cada consulta en un lead con seguimiento.
--
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. SOLICITUDES DE COTIZACIÓN EMPRESARIAL
-- ---------------------------------------------------------------------
-- El cliente de mayor ticket (conjuntos residenciales, instaladores,
-- empresas) no compra con tarjeta: pide una propuesta formal.

CREATE TABLE IF NOT EXISTS quote_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Quién solicita
  contact_name    TEXT NOT NULL,
  company_name    TEXT,
  document_id     TEXT,              -- NIT o cédula
  email           TEXT NOT NULL,
  phone           TEXT NOT NULL,
  city            TEXT,
  department      TEXT,

  -- Qué necesita
  message         TEXT,

  -- Foto del carrito en el momento de solicitar, para no depender de
  -- que los productos o precios sigan existiendo después.
  -- Formato: [{product_id, variant_id, name, sku, quantity, unit_price}]
  cart_snapshot   JSONB DEFAULT '[]'::jsonb,
  estimated_total NUMERIC,

  -- Gestión comercial
  status          TEXT NOT NULL DEFAULT 'nueva',
    -- nueva → contactado → cotizado → ganada / perdida
  internal_notes  TEXT,

  is_local        BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_quotes_status  ON quote_requests(status);
CREATE INDEX IF NOT EXISTS idx_quotes_created ON quote_requests(created_at DESC);


-- ---------------------------------------------------------------------
-- 2. MENSAJES DE CONTACTO
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS contact_messages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  name           TEXT NOT NULL,
  email          TEXT NOT NULL,
  phone          TEXT,
  subject        TEXT,
  message        TEXT NOT NULL,

  -- De qué página se envió, para saber qué genera consultas
  source_page    TEXT,

  status         TEXT NOT NULL DEFAULT 'nuevo',   -- nuevo → respondido → cerrado
  internal_notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_contact_status  ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_created ON contact_messages(created_at DESC);


-- ---------------------------------------------------------------------
-- 3. MARCAR SOLICITUDES DEL ÁREA METROPOLITANA
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION marcar_cotizacion_local()
RETURNS TRIGGER AS $$
BEGIN
  NEW.is_local := NEW.city IS NOT NULL
    AND lower(unaccent_safe(NEW.city)) IN
        ('bucaramanga', 'floridablanca', 'piedecuesta', 'giron');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_cotizacion_local ON quote_requests;
CREATE TRIGGER trg_cotizacion_local
  BEFORE INSERT OR UPDATE ON quote_requests
  FOR EACH ROW EXECUTE FUNCTION marcar_cotizacion_local();


-- ---------------------------------------------------------------------
-- 4. SEGURIDAD (RLS)
-- ---------------------------------------------------------------------
-- Igual que subscribers: cualquiera puede ENVIAR una solicitud, pero
-- nadie puede LEERLAS con la llave pública. Sin esto, un competidor
-- podría descargarse tu lista de clientes potenciales desde el navegador.

ALTER TABLE quote_requests   ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Envio publico de cotizaciones" ON quote_requests;
CREATE POLICY "Envio publico de cotizaciones"
  ON quote_requests FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Envio publico de mensajes" ON contact_messages;
CREATE POLICY "Envio publico de mensajes"
  ON contact_messages FOR INSERT WITH CHECK (true);

-- Sin políticas de SELECT a propósito. La lectura va por el servidor
-- con la service role key, o desde el panel de Supabase.


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_name IN ('quote_requests', 'contact_messages')
ORDER BY table_name, ordinal_position;
