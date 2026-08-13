-- =====================================================================
-- TAELCO E-commerce — Carga de productos, lote 2
-- Control de Acceso: FR1500S · SCR100
-- Con estos dos se completan las 6 subcategorías de Control de Acceso.
--
-- ⚠️ CONVENCIÓN DE NOMBRES — las URLs ya están escritas.
-- Sube los archivos con EXACTAMENTE estos nombres y carpetas:
--
-- Bucket `productos`:
--   fr1500s/fr1500s-1.png   (oficial extraída del datasheet — PRINCIPAL)
--   fr1500s/fr1500s-2.jpg   (frontal plana)
--   fr1500s/fr1500s-3.jpg   (banner verde FR1500S)
--   scr100/scr100-1.png     (oficial extraída del datasheet — PRINCIPAL)
--   scr100/scr100-2.jpg     (mano acercando la tarjeta)
--   scr100/scr100-3.jpg     (vista en ángulo)
--
-- Bucket `documentos`:
--   fr1500s/ZKTeco-Colombia-Control-de-acceso-FR1500S-Ficha-tecnica.pdf
--   scr100/ZKTeco-Colombia-Control-de-Acceso-RFID-SCR100-Ficha-Tecnica-1.pdf
--   scr100/Manual_usuario_completo_SCR100.pdf
--
-- Stock por defecto: 5 en ambos.
-- Ejecutar en Supabase → SQL Editor → New query → pegar → Run
-- =====================================================================


-- =====================================================================
-- 1. FR1500S — Lector de huella esclavo RS485, empotrado, IP65
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'FR1500S ZKTeco — Lector de Huella Esclavo RS485 con Sensor Z-ID',

  'Lector biométrico empotrado en acero inoxidable con protección IP65. Sensor Z-ID y comunicación RS485 para integrarse a controladores inBio e inBio Pro.',

  'El FR1500S es un lector biométrico de huella digital con interfaz RS485, ideal para instalaciones profesionales.

Su diseño empotrado y carcasa de acero inoxidable garantizan una instalación limpia y resistente, incluso en entornos exigentes.

Incorpora un sensor Z-ID de alta precisión y cuenta con nivel de protección IP65, lo que lo hace hermético al polvo y resistente a salpicaduras de agua desde cualquier dirección. Compatible con cajas de conexiones estándar de una unidad.

Importante: el FR1500S es un lector esclavo. No opera de forma autónoma — debe conectarse a un controlador de la serie inBio o inBio Pro, o a un dispositivo de huella standalone, que es donde reside la base de datos de usuarios y la lógica de acceso.',

  450000, 5,
  'Control de Acceso', 'Biométrico', 'ZKTeco',
  false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/fr1500s/fr1500s-1.png',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/fr1500s/fr1500s-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/fr1500s/fr1500s-3.jpg'
  ],

  'Nivel de protección: IP65 — hermético al polvo y resistente a salpicaduras de agua desde cualquier dirección
Sensor: Z-ID
Algoritmo: ZKFinger V10.0
Hardware: CPU de 1.0 GHz
Comunicación: RS485
Compatibilidad: controladores inBio / inBio Pro · dispositivos de huella standalone
Características estándar: tarjeta 125 kHz RFID
Características opcionales: tarjeta de proximidad 125 kHz HID · tarjeta 13.56 MHz IC (S50 / S70) · tarjeta 13.56 MHz HID iClass
Aviso de timbre: indicador de tres colores
Fuente de alimentación: DC 12V
Consumo en modo de espera: 12V × 60 mA = 0,72 W
Corriente máxima de escaneo de huella: 140 mA
Temperatura de trabajo: -10 °C a 45 °C
Humedad de trabajo: 20 % a 95 %
Dimensiones (L × An × Al): 121,3 × 77,3 × 38 mm
Instalación: montaje empotrado en caja de conexiones estándar de una unidad',

  'Protección IP65: apto para exteriores, parqueaderos, zonas de lavado y ambientes industriales con polvo o humedad.
Carcasa frontal en acero inoxidable — resistente al vandalismo y a la corrosión.
Diseño de montaje empotrado para una instalación ordenada, sin cajas sobresalientes en la pared.
Sensor Z-ID de alta precisión con lectura confiable incluso en dedos secos o desgastados.
Indicador luminoso de tres colores para señalizar acceso concedido, denegado o estado de espera.
Lector RFID de 125 kHz incorporado de serie, con opciones HID, IC y iClass.
Instalación en caja de conexiones estándar de una unidad — no requiere obra especial.
Bajo consumo: 0,72 W en espera.',

  'Lector FR1500S
Marco de montaje empotrado
Tornillería y kit de instalación
Ficha técnica

Nota: requiere un controlador inBio o inBio Pro para operar. La fuente de alimentación, la cerradura y el cableado RS485 se cotizan por separado según el diseño del proyecto.',

  'ZKFinger V10.0 — algoritmo de coincidencia dactilar de alta velocidad y precisión.
Sensor Z-ID — captura óptica de huella con alta calidad de imagen.
RS485 — bus de comunicación industrial, resistente al ruido eléctrico y apto para tramos largos de cable.
IP65 — certificación internacional de estanqueidad al polvo y al agua proyectada.
Compatibilidad RFID multitecnología — 125 kHz y 13,56 MHz según configuración.',

  '[
    {"nombre":"Ficha Técnica FR1500S","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/fr1500s/ZKTeco-Colombia-Control-de-acceso-FR1500S-Ficha-tecnica.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- 2. SCR100 — Control de acceso IP con lector RFID
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'SCR100 ZKTeco — Control de Acceso IP con Lector RFID',

  'Control de acceso autónomo con lector RFID integrado, administración por TCP/IP o navegador web, y Wiegand de entrada y salida para operar como maestro o esclavo.',

  'El SCR100 es un sistema de control de acceso moderno con lector RFID integrado, ideal para soluciones seguras y eficientes.

Opera como dispositivo autónomo, permitiendo la conexión de cerradura eléctrica, botón de salida, sensor de puerta y alarma. Cuenta con indicador audiovisual para señalizar acceso concedido o denegado.

Su compatibilidad Wiegand ofrece máxima flexibilidad: puede funcionar como dispositivo maestro conectando un lector externo, o como lector esclavo conectado a un panel de acceso.

Se administra por red a través de TCP/IP o por conexión RS232/485 usando el software de gestión, o directamente desde un navegador mediante su interfaz webserver — sin necesidad de instalar programas.',

  550000, 5,
  'Control de Acceso', 'RFID', 'ZKTeco',
  false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/scr100/scr100-1.png',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/scr100/scr100-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/scr100/scr100-3.jpg'
  ],

  'Capacidad de tarjetas: 30.000
Capacidad de eventos: 50.000
Comunicación: TCP/IP · RS232/485 · USB-Host
Wiegand: entrada y salida
Funciones estándar: lector RFID, Anti-Passback, webserver, ID de 9 dígitos
Funciones opcionales: MIFARE
Interfaz de control de acceso: cerradura eléctrica, botón de salida, sensor de puerta, salida de alarma
Rango de lectura de tarjetas: 10 a 15 cm
Fuente de alimentación: DC 12V
Temperatura de operación: 0 °C a 45 °C
Humedad de operación: 20 % a 80 %
Dimensiones: 153 × 95,5 × 35,5 mm
Peso total: 0,8 kg',

  'Opera de forma autónoma: conecta directamente cerradura eléctrica, botón de salida, sensor de puerta y alarma, sin necesidad de un panel adicional.
Doble rol gracias a Wiegand de entrada y salida — funciona como dispositivo maestro con lector externo, o como lector esclavo de un panel existente.
Administración desde el navegador mediante su interfaz webserver integrada, sin instalar software.
Rango de lectura amplio: reconoce la tarjeta entre 10 y 15 cm.
Indicador audiovisual que señaliza acceso concedido o denegado.
Anti-Passback: impide que una misma tarjeta se use dos veces seguidas sin registro de salida.
Alta capacidad: 30.000 tarjetas y 50.000 eventos almacenados en el equipo.
Diseño elegante y moderno en negro con indicador luminoso azul.',

  'Equipo SCR100
Kit de montaje en pared
Manual de usuario y ficha técnica

Nota: las tarjetas RFID, la cerradura electromagnética, el botón de salida y la fuente de alimentación se cotizan por separado.',

  'RFID 125 kHz — lectura de tarjetas de proximidad estándar.
MIFARE 13,56 MHz (opcional) — tarjetas cifradas de mayor seguridad.
Wiegand bidireccional — integración con paneles de control de acceso de cualquier marca.
Webserver embebido — configuración y consulta desde el navegador, sin software cliente.
Anti-Passback — control de secuencia entrada/salida para evitar el préstamo de credenciales.
TCP/IP y RS232/485 — doble vía de comunicación para redes modernas o instalaciones seriales existentes.',

  '[
    {"nombre":"Ficha Técnica SCR100","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/scr100/ZKTeco-Colombia-Control-de-Acceso-RFID-SCR100-Ficha-Tecnica-1.pdf"},
    {"nombre":"Manual de Usuario SCR100","tipo":"Manual","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/scr100/Manual_usuario_completo_SCR100.pdf","paginas":22}
  ]'::jsonb
);


-- =====================================================================
-- VERIFICACIÓN — las 6 subcategorías de Control de Acceso
-- =====================================================================

SELECT subcategory, count(*) AS productos, string_agg(name, ' · ' ORDER BY name) AS equipos
FROM products
WHERE category = 'Control de Acceso' AND active = true
GROUP BY subcategory
ORDER BY subcategory;
