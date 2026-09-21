-- =====================================================================
-- TAELCO E-commerce — Migración 10
-- Registro de envíos para limitar la frecuencia de los formularios
--
-- Los cuatro formularios públicos (newsletter, cotización, contacto y
-- checkout) no tienen ninguna defensa. En cuanto Google indexe el sitio,
-- los bots los encuentran. Y cuando conectemos Resend, cada envío basura
-- consume un correo de la cuota mensual.
--
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================

CREATE TABLE IF NOT EXISTS form_submissions_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Se guarda el HASH de la IP, nunca la IP en claro.
  -- Permite contar envíos del mismo origen sin almacenar un dato
  -- personal identificable — coherente con la política de privacidad.
  ip_hash    TEXT NOT NULL,

  -- newsletter · quote · contact · order
  form_type  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_submissions_lookup
  ON form_submissions_log(ip_hash, form_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_cleanup
  ON form_submissions_log(created_at);


-- ---------------------------------------------------------------------
-- LIMPIEZA
-- ---------------------------------------------------------------------
-- Los registros solo sirven para la ventana de tiempo del límite.
-- Esta función borra lo anterior a 24 horas; se puede llamar desde el
-- servidor de vez en cuando, o programarla con pg_cron si se habilita.

CREATE OR REPLACE FUNCTION limpiar_submissions_log()
RETURNS void AS $$
  DELETE FROM form_submissions_log WHERE created_at < NOW() - INTERVAL '24 hours';
$$ LANGUAGE sql;


-- ---------------------------------------------------------------------
-- SEGURIDAD (RLS)
-- ---------------------------------------------------------------------
-- Tabla de uso exclusivamente interno: solo el servidor la escribe y la
-- consulta, con la service role key. Sin políticas, la llave pública no
-- puede ni leerla ni insertar registros falsos para saturar el límite.

ALTER TABLE form_submissions_log ENABLE ROW LEVEL SECURITY;


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'form_submissions_log'
ORDER BY ordinal_position;
