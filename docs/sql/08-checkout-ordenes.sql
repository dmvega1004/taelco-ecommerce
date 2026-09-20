-- =====================================================================
-- TAELCO E-commerce — Migración 08: Checkout y órdenes
--
-- Prepara la base de datos para:
--   · Compra como invitado (sin cuenta de usuario)
--   · Envío cotizado aparte
--   · Dos pasarelas de pago intercambiables (Wompi / MercadoPago)
--
-- Ejecutar UNA sola vez en Supabase → SQL Editor → New query
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. CUSTOMERS — habilitar compra como invitado
-- ---------------------------------------------------------------------
-- PROBLEMA: customers.id es llave foránea a auth.users, así que hoy es
-- IMPOSIBLE crear un cliente sin que antes se registre una cuenta.
-- Eso bloquea por completo el checkout como invitado.
--
-- SOLUCIÓN: id pasa a ser un UUID independiente, y la vinculación con
-- una cuenta queda en una columna opcional (auth_user_id) para cuando
-- lleguen las cuentas del Portal de Aliados en la Fase 3.

ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_id_fkey;
ALTER TABLE customers ALTER COLUMN id SET DEFAULT gen_random_uuid();

ALTER TABLE customers ADD COLUMN IF NOT EXISTS auth_user_id   UUID REFERENCES auth.users(id);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS email          TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS document_type  TEXT;   -- CC · NIT · CE · PAS
ALTER TABLE customers ADD COLUMN IF NOT EXISTS department     TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_customers_email    ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_document ON customers(document_id);


-- ---------------------------------------------------------------------
-- 2. ORDERS — campos de checkout, envío y pago
-- ---------------------------------------------------------------------

-- Número legible para el cliente y para TAELCO: TAE-2026-0001
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_number TEXT UNIQUE;

-- Desglose económico. total_amount ya existe y es el total cobrado en línea.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal       NUMERIC;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_cost  NUMERIC;  -- NULL = aún por cotizar

-- Envío cotizado aparte
--   por_cotizar → cotizado → pagado → despachado → entregado
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_status     TEXT NOT NULL DEFAULT 'por_cotizar';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address    TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_city       TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_department TEXT;

-- true cuando la ciudad está en el área metropolitana de Bucaramanga.
-- Es el gancho para el upsell de instalación de la Fase 2.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS is_local_delivery BOOLEAN NOT NULL DEFAULT FALSE;

-- Pago: qué pasarela se usó y con qué referencia
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_provider  TEXT;   -- wompi · mercadopago
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_reference TEXT;   -- referencia que enviamos a la pasarela
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method    TEXT;   -- PSE · NEQUI · CARD...
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paid_at           TIMESTAMPTZ;

-- Notas del cliente y notas internas de TAELCO
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_notes TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS internal_notes TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_number    ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_status    ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(payment_reference);
CREATE INDEX IF NOT EXISTS idx_orders_customer  ON orders(customer_id);


-- ---------------------------------------------------------------------
-- 3. ORDER_ITEMS — congelar el nombre del producto
-- ---------------------------------------------------------------------
-- price_at_purchase ya existe. Falta el nombre: si mañana renombras un
-- producto o lo eliminas, las órdenes antiguas deben seguir siendo
-- legibles sin depender de la tabla products.

ALTER TABLE order_items ADD COLUMN IF NOT EXISTS product_name  TEXT;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS variant_name  TEXT;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS sku           TEXT;

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);


-- ---------------------------------------------------------------------
-- 4. NUMERACIÓN AUTOMÁTICA DE ÓRDENES
-- ---------------------------------------------------------------------

CREATE SEQUENCE IF NOT EXISTS orders_number_seq START 1;

CREATE OR REPLACE FUNCTION asignar_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := 'TAE-' || to_char(NOW(), 'YYYY') || '-' ||
                        lpad(nextval('orders_number_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_order_number ON orders;
CREATE TRIGGER trg_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION asignar_order_number();


-- ---------------------------------------------------------------------
-- 5. MARCAR ENTREGAS EN EL ÁREA METROPOLITANA
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION marcar_entrega_local()
RETURNS TRIGGER AS $$
BEGIN
  NEW.is_local_delivery := NEW.shipping_city IS NOT NULL
    AND lower(unaccent_safe(NEW.shipping_city)) IN
        ('bucaramanga', 'floridablanca', 'piedecuesta', 'giron');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_entrega_local ON orders;
CREATE TRIGGER trg_entrega_local
  BEFORE INSERT OR UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION marcar_entrega_local();


-- ---------------------------------------------------------------------
-- 6. SEGURIDAD (RLS) — CRÍTICO
-- ---------------------------------------------------------------------
-- Las órdenes NO se crean ni se leen desde el navegador. Todo pasa por
-- el servidor con la service_role key, que salta el RLS.
--
-- Al habilitar RLS sin crear políticas, la llave pública (anon) queda
-- sin ningún acceso: no puede leer pedidos de otros clientes, ni crear
-- órdenes con precios manipulados desde la consola del navegador.

ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers   ENABLE ROW LEVEL SECURITY;

-- Sin políticas a propósito. El servidor usa service_role.


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_name IN ('orders', 'order_items', 'customers')
ORDER BY table_name, ordinal_position;
