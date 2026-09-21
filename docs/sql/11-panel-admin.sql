-- =====================================================================
-- TAELCO E-commerce — Migración 11
-- Panel de administración: lista de correos autorizados
--
-- Supabase Auth permite que CUALQUIERA pida un enlace mágico con
-- cualquier correo. Esta tabla es la que decide quién entra de verdad:
-- si el correo autenticado no está aquí y activo, se cierra la sesión.
--
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================

CREATE TABLE IF NOT EXISTS admin_users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  email       TEXT NOT NULL UNIQUE,
  full_name   TEXT,
  role        TEXT NOT NULL DEFAULT 'admin',   -- admin · ventas
  active      BOOLEAN NOT NULL DEFAULT TRUE,

  last_login  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_admin_email ON admin_users(lower(email));


-- ---------------------------------------------------------------------
-- SEGURIDAD (RLS)
-- ---------------------------------------------------------------------
-- Solo el servidor consulta esta tabla, con la service role key.
-- Sin políticas, la llave pública no puede leerla ni —mucho menos—
-- insertarse a sí misma como administrador.

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;


-- ---------------------------------------------------------------------
-- AUTORIZAR LOS PRIMEROS CORREOS
-- ---------------------------------------------------------------------
-- ⚠️ REEMPLAZA estos correos por los reales antes de ejecutar.
-- Agrega los de TAELCO y el tuyo mientras des soporte.

INSERT INTO admin_users (email, full_name, role) VALUES
  ('innovawebb.info@gmail.com',    'David Vega — Desarrollo', 'admin'),
  ('taelcosystems.sas@gmail.com',  'TAELCO',                  'admin')
ON CONFLICT (email) DO NOTHING;


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT email, full_name, role, active FROM admin_users ORDER BY created_at;
