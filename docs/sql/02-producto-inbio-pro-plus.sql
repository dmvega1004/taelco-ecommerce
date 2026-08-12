-- =====================================================================
-- TAELCO E-commerce — Carga de producto
-- ZKTeco Serie InBio Pro Plus (3 variantes: 160 / 260 / 460)
--
-- ✅ LISTO PARA EJECUTAR — precios y URLs ya incluidos.
-- ⚠️ Lo único editable: el STOCK de cada modelo (por defecto 5).
--
-- REQUISITO: haber ejecutado antes
--            01-migracion-variantes-subcategorias-documentos.sql
--
-- Ejecutar en Supabase → SQL Editor → New query → pegar → Run
-- =====================================================================

WITH nuevo_producto AS (
  INSERT INTO products (
    name, short_description, description,
    price, stock, category, subcategory, brand,
    is_kit, has_variants, active,
    image_url, gallery_urls,
    specifications, features, includes, technologies, documents
  )
  VALUES (
    'Serie InBio Pro Plus — Panel de Control de Acceso Biométrico IP',

    'Panel de control de acceso de alta gama con autenticación facial, huella, tarjeta y QR dinámico. Gestión remota vía TCP/IP e integración nativa con ZKBio CVSecurity.',

    'La serie InBio Pro Plus es la línea de paneles de control de acceso de alta gama de ZKTeco, diseñada para proyectos que exigen máxima seguridad y rendimiento.

Integra autenticación facial, huella, tarjeta y códigos QR dinámicos, con gestión remota mediante TCP/IP e integración con el software ZKBio CVSecurity.

Admite hasta 3.000 rostros, 20.000 huellas, 100.000 usuarios con tarjeta y 100.000 códigos QR dinámicos, además de ofrecer compatibilidad con lectores ZKTeco y de terceros mediante RS-485, OSDP y Wiegand.

Su cifrado AES y comunicación HTTPS/TLS garantizan la protección de la información en todo momento.

Disponible en tres modelos según la cantidad de puntos de acceso a controlar: InBio160 Pro Plus (1 punto), InBio260 Pro Plus (2 puntos) e InBio460 Pro Plus (4 puntos).',

    1250000,    -- precio "desde" = modelo 160
    0,          -- stock a nivel producto: no se usa cuando has_variants = true
    'Control de Acceso',
    'Paneles de Acceso',
    'ZKTeco',
    false,      -- is_kit
    true,       -- has_variants
    true,       -- active

    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-1-blanco.png',

    ARRAY[
      'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-2-blanco.png',
      'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-3-blanco.png',
      'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-4-blanco.png'
    ],

    -- specifications: SOLO las compartidas por los 3 modelos
    'Sistema operativo: Linux OS
Hardware: CPU un solo Core @1.0 GHz · RAM 128 MB · ROM 256 MB
Métodos de autenticación: Tarjeta / Contraseña / Huella dactilar / Reconocimiento facial / Código QR
Capacidad de expansión de OI: 8 unidades EX0808 (RS-485)
Capacidad de usuarios: 100.000
Capacidad de huellas: 20.000 (1:N)
Capacidad facial: 3.000 (1:N)
Capacidad de códigos QR: 100.000 (QR estático / QR dinámico)
Capacidad de transacciones: 500.000
Algoritmo biométrico: ZKFingerprint V10.0 / V13.0 · ZKLiveFace 3.5 / 4
Velocidad de autenticación: <0,3 s (huella) / <0,3 s (rostro)
FAR: ≤ 0,0001 % (huella) / ≤ 0,01 % (rostro)
FRR: ≤ 0,01 % (huella) / ≤ 0,02 % (rostro)
Longitud máxima de tarjeta: hasta 66 bits
Formatos de código QR: PDF417, Data Matrix, MicroPDF417 y Aztec. Compatible con QR dinámicos desde ZKBio CVSecurity
Interfaz de control de acceso: Wiegand (lectores de tarjetas) y RS-485 para lectores de tarjeta, huella, reconocimiento facial y QR
Alimentación: 9.6V – 14.4V DC
Temperatura de operación: 0 °C ~ 45 °C
Humedad: 20 % ~ 80 % HR (sin condensación)
Software compatible: ZKBio CVSecurity
Instalación: montaje en carril DIN, pared o caja metálica (opcional)
Certificaciones: ISO14001, ISO9001, CE, FCC y RoHS',

    'Autenticación multimodal: rostro, huella, tarjeta, contraseña y código QR en un solo panel.
Gestión remota por TCP/IP con servidor web integrado — administra los accesos desde cualquier navegador.
Cifrado AES y comunicación HTTPS/TLS para proteger la información en tránsito y en reposo.
Compatibilidad con lectores ZKTeco y de terceros mediante RS-485, OSDP y Wiegand.
Funciones avanzadas: ID de usuario de 14 dígitos, niveles de acceso, grupos, días festivos, Anti-Passback, vinculación y múltiples métodos de verificación.
Expansión modular hasta 64 entradas y 64 salidas mediante unidades EX0808.
Montaje flexible en carril DIN, pared o caja metálica.',

    'Panel de control InBio Pro Plus (modelo según selección)
Manual de usuario
Guía de instalación rápida
Kit de montaje

Nota: los lectores, cerraduras electromagnéticas, botones de salida y fuentes de alimentación se cotizan por separado según el diseño del proyecto. Consulta con nuestro equipo técnico para un dimensionamiento adecuado.',

    'ZKFingerprint V10.0 / V13.0 — algoritmo propietario de reconocimiento dactilar de alta precisión.
ZKLiveFace 3.5 / 4 — motor de reconocimiento facial con detección de vida.
ZKBio CVSecurity — plataforma centralizada de gestión de seguridad física.
OSDP (Open Supervised Device Protocol) — comunicación cifrada y bidireccional con lectores.
Cifrado AES + HTTPS/TLS — protección de datos en tránsito y almacenamiento.
Anti-Passback — impide el uso duplicado de una credencial sin registro de salida.
QR dinámico — códigos temporales de un solo uso para visitantes.',

    '[
      {
        "nombre": "Datasheet InBio Pro Plus",
        "tipo": "Ficha técnica",
        "url": "https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/inbio-pro-plus/inBio-Pro-Plus_Datasheet_20250819.pdf",
        "peso": "2.6 MB",
        "paginas": 4
      },
      {
        "nombre": "Guía de Instalación Rápida",
        "tipo": "Guía rápida",
        "url": "https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/inbio-pro-plus/ZK_InBio-Pro-Plus-Series_-Quick-Start-Guide_20250814.pdf",
        "peso": "7.2 MB",
        "paginas": 21
      },
      {
        "nombre": "Manual de Usuario",
        "tipo": "Manual",
        "url": "https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/inbio-pro-plus/ZK_InBio-Pro-Plus-Series_User-Manual_20241112.pdf",
        "peso": "7.5 MB",
        "paginas": 80
      }
    ]'::jsonb
  )
  RETURNING id
)

INSERT INTO product_variants (product_id, name, sku, price, stock, sort_order, image_url, specifications)
SELECT np.id, v.name, v.sku, v.price, v.stock, v.sort_order, v.image_url, v.specs::jsonb
FROM nuevo_producto np,
(VALUES
  (
    'InBio160 Pro Plus',
    'AC02-CB11H-U10',
    1250000::numeric,
    5,          -- STOCK modelo 160  ← edítalo si es necesario
    1,
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-1-blanco.png',
    '{
      "Capacidad del punto de acceso": "1 punto de acceso",
      "Capacidad del lector": "2 lectores RS-485 (ZKTeco RS-485 / OSDP) · 2 lectores Wiegand de 26/34/66 bits",
      "Número de entradas": "1 botón de salida · 1 estado de puerta · 1 entrada AUX (o hasta 64 con EX0808)",
      "Número de salidas": "1 relé tipo C para cerradura · 1 relé auxiliar (o hasta 64 con EX0808)",
      "Comunicación": "TCP/IP · RS-485 / OSDP · Wiegand x2 · USB Tipo A",
      "Dimensiones": "185.12 × 106 × 36.07 mm",
      "Peso bruto": "1.004 kg",
      "Peso neto": "0.390 kg"
    }'
  ),
  (
    'InBio260 Pro Plus',
    'AC02-CB12H-U10',
    1644000::numeric,
    5,          -- STOCK modelo 260
    2,
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-2-blanco.png',
    '{
      "Capacidad del punto de acceso": "2 puntos de acceso",
      "Capacidad del lector": "4 lectores RS-485 (ZKTeco RS-485 / OSDP) · 4 lectores Wiegand de 26/34/66 bits",
      "Número de entradas": "2 botones de salida · 2 estados de puerta · 2 entradas AUX (o hasta 64 con EX0808)",
      "Número de salidas": "2 relés tipo C para cerradura · 2 relés auxiliares (o hasta 64 con EX0808)",
      "Comunicación": "TCP/IP · RS-485 / OSDP · Wiegand x4 · USB Tipo A",
      "Dimensiones": "185.12 × 106 × 36.07 mm",
      "Peso bruto": "1.037 kg",
      "Peso neto": "0.422 kg"
    }'
  ),
  (
    'InBio460 Pro Plus',
    'AC02-CB14H-U10',
    2140000::numeric,
    5,          -- STOCK modelo 460
    3,
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/inbio-pro-plus/panel-3-blanco.png',
    '{
      "Capacidad del punto de acceso": "4 puntos de acceso",
      "Capacidad del lector": "8 lectores RS-485 (ZKTeco RS-485 / OSDP) · 4 lectores Wiegand de 26/34/66 bits",
      "Número de entradas": "4 botones de salida · 4 estados de puerta · 4 entradas AUX (o hasta 64 con EX0808)",
      "Número de salidas": "4 relés tipo C para cerradura · 4 relés auxiliares (o hasta 64 con EX0808)",
      "Comunicación": "TCP/IP · RS-485 / OSDP · Wiegand x4 · USB Tipo A",
      "Dimensiones": "226 × 106 × 36.07 mm",
      "Peso bruto": "1.098 kg",
      "Peso neto": "0.494 kg"
    }'
  )
) AS v(name, sku, price, stock, sort_order, image_url, specs);


-- ---------------------------------------------------------------------
-- VERIFICACIÓN
-- ---------------------------------------------------------------------

SELECT p.name AS producto, p.category, p.subcategory, p.brand, p.has_variants,
       p.price AS precio_desde,
       jsonb_array_length(p.documents) AS n_documentos,
       v.name AS variante, v.sku, v.price, v.stock
FROM products p
LEFT JOIN product_variants v ON v.product_id = p.id
WHERE p.name ILIKE '%InBio Pro Plus%'
ORDER BY v.sort_order;
