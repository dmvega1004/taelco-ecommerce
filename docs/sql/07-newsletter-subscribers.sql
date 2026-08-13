-- =====================================================================
-- TAELCO E-commerce — Tabla de suscriptores del newsletter
--
-- Captura de leads para el ciclo de compra largo del nicho:
-- el administrador de edificio cotiza hoy y decide en dos meses.
--
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================

CREATE TABLE IF NOT EXISTS subscribers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  city        TEXT,

  -- De dónde llegó: 'home', 'footer', 'checkout'... para medir qué convierte
  source      TEXT DEFAULT 'home',

  -- Marca si la ciudad está en el área metropolitana de Bucaramanga.
  -- Sirve para segmentar campañas de instalación y mantenimiento (Fase 2).
  is_local    BOOLEAN DEFAULT FALSE,

  active      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_subscribers_email ON subscribers(email);
CREATE INDEX IF NOT EXISTS idx_subscribers_local ON subscribers(is_local);


-- ---------------------------------------------------------------------
-- SEGURIDAD (RLS) — CRÍTICO
-- ---------------------------------------------------------------------
-- Cualquiera puede INSERTAR (suscribirse desde la web), pero NADIE
-- puede LEER con la llave pública. Sin esta distinción, cualquier
-- visitante podría descargarse tu lista completa de correos desde la
-- consola del navegador.
--
-- Para consultar la lista, usa el panel de Supabase o el panel admin
-- del Sprint C con la service_role key (nunca expuesta al cliente).

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Suscripcion publica" ON subscribers;
CREATE POLICY "Suscripcion publica"
  ON subscribers FOR INSERT
  WITH CHECK (true);

-- Nota: NO se crea política de SELECT a propósito. Sin ella, la llave
-- anon no puede leer ni una fila.


-- ---------------------------------------------------------------------
-- Marcar automáticamente los suscriptores del área metropolitana
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION marcar_suscriptor_local()
RETURNS TRIGGER AS $$
BEGIN
  NEW.is_local := NEW.city IS NOT NULL AND lower(unaccent_safe(NEW.city)) IN
    ('bucaramanga', 'floridablanca', 'piedecuesta', 'giron');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Helper para comparar sin tildes sin depender de la extensión unaccent
CREATE OR REPLACE FUNCTION unaccent_safe(txt TEXT)
RETURNS TEXT AS $$
  SELECT translate($1, 'áéíóúÁÉÍÓÚ', 'aeiouAEIOU');
$$ LANGUAGE sql IMMUTABLE;

DROP TRIGGER IF EXISTS trg_suscriptor_local ON subscribers;
CREATE TRIGGER trg_suscriptor_local
  BEFORE INSERT OR UPDATE ON subscribers
  FOR EACH ROW EXECUTE FUNCTION marcar_suscriptor_local();


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'subscribers'
ORDER BY ordinal_position;
