-- =====================================================================
-- TAELCO E-commerce — Módulo Acceso Peatonal, lote 1
-- mTS1000 · FHT2300 (solo cotización) · Kit AVANTI6000Z
--
-- Incluye una micro-migración: columna `quote_only` para equipos
-- industriales cuyo precio depende de versión, transporte e instalación.
--
-- ⚠️ CONVENCIÓN DE NOMBRES — las URLs ya están escritas.
--
-- Bucket `productos`:
--   mts1000/mts1000-1.jpg      (vista en ángulo — PRINCIPAL)
--   mts1000/mts1000-2.jpg      (vista lateral)
--   mts1000/mts1000-3.jpg      (banner ZKTeco con indicaciones LED)
--   fht2300/fht2300-1.jpg      (unidad sencilla sobre blanco — PRINCIPAL)
--   fht2300/fht2300-2.jpg      (con logo ZKTeco)
--   fht2300/fht2300-3.jpg      (unidad doble)
--   avanti6000z/avanti6000z-1.jpg   (cabezal completo — PRINCIPAL)
--   avanti6000z/avanti6000z-2.jpg   (cabezal en perspectiva)
--   avanti6000z/avanti6000z-3.jpg   (kit completo con accesorios)
--
-- Bucket `documentos`:
--   mts1000/mTS1000-torniquete-control-de-acceso-zkteco-colombia-ficha-tecnica-1.pdf
--   fht2300/ZKTeco-Colombia-Control-de-Entrada-FHT2300-Ficha-Tecnica.pdf
--   fht2300/FHT2300_2400_Manual_de_Usuario.pdf
--   avanti6000z/Ficha_tecnica_comercial_AVANTI6000Z_ACCESSMATIC.pdf
--   avanti6000z/Garantia-Warranty-accessmatic-V.22-1-1-1-1-Bkj1JqA3.pdf
--
-- Ejecutar en Supabase → SQL Editor → New query → pegar → Run
-- =====================================================================


-- ---------------------------------------------------------------------
-- MIGRACIÓN: modo "solo cotización"
-- ---------------------------------------------------------------------
-- true = no se muestra precio ni botón de carrito. En su lugar aparece
-- "Precio bajo cotización" y un CTA que abre WhatsApp con el equipo
-- precargado. Para línea industrial pesada: torniquetes de cuerpo
-- entero, barreras vehiculares, pasillos motorizados.

ALTER TABLE products ADD COLUMN IF NOT EXISTS quote_only BOOLEAN DEFAULT FALSE;


-- =====================================================================
-- 1. mTS1000 — Torniquete trípode con brazo abatible
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, quote_only, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'Serie mTS1000 ZKTeco — Torniquete Trípode con Brazo Abatible',

  'Torniquete trípode bidireccional en acero inoxidable SUS304, con brazo abatible de liberación automática en emergencia y señalización LED de dirección.',

  'La serie mTS1000 está fabricada en acero inoxidable SUS304, lo que aumenta su durabilidad y resistencia a la corrosión.

Su diseño compacto y refinado ayuda a ahorrar espacio y costos en escenarios como edificios corporativos, gimnasios, universidades y parques de diversiones. Cuenta con luces LED que indican claramente la dirección en la que está operando, para un uso intuitivo que no requiere instrucciones.

En caso de emergencia o corte de energía, el brazo abatible se libera automáticamente permitiendo a los usuarios salir sin obstáculos, evitando congestiones y posibles accidentes — un requisito clave en normativas de evacuación.

La serie está disponible en tres configuraciones: mTS1000 (base), mTS1011 (con controlador y lector RFID) y mTS1022 (con controlador y combinación de lector de huella dactilar y RFID). Consulta con nuestro equipo técnico cuál se ajusta a tu proyecto.',

  6450000, 3,
  'Torniquetes', 'Torniquetes de Trípode', 'ZKTeco',
  false, false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/mts1000/mts1000-1.jpg',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/mts1000/mts1000-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/mts1000/mts1000-3.jpg'
  ],

  'Requerimientos de energía: AC 110V / 220V, 50/60 Hz
Consumo de energía: 40 W en funcionamiento · 10 W en reposo
Temperatura de funcionamiento: -28 °C a 60 °C
Humedad de funcionamiento: 5 % RH a 80 % RH
Entorno operativo: interior / exterior (si está protegido)
Velocidad de rendimiento: RFID máximo 25/minuto · huella máximo 20/minuto
Ancho de carril: 478 mm
Largo del brazo: 478 mm
Huella de instalación: 250 × 138 mm
Dimensiones (L × An × Al): 798 × 750 × 950 mm
Dimensiones del paquete (L × An × Al): 380 × 450 × 1150 mm
Peso neto: 35 kg
Peso bruto con paquete: 40 kg
Indicación de luces LED: sí
Sistema de control: entrada controlada por contacto seco
Material del gabinete: SUS304 (opcional SUS316)
Material de la tapa: acrílico / vidrio templado
Material de barrera: SUS304
Movimiento de barrera: girado
Modo de emergencia: soportado (apagado con caída del brazo)
Nivel de seguridad: medio
MCBF (ciclos antes de falla): 2 millones
Certificaciones: CE y FCC',

  'Carcasa de acero inoxidable SUS304 — resistente a la corrosión y al uso intensivo.
Torniquete trípode bidireccional: controla entrada y salida con un solo equipo.
Brazo abatible con liberación automática en emergencia o corte de energía, permitiendo la evacuación libre.
Señales LED de dirección para un uso intuitivo, sin necesidad de instrucciones al usuario.
Alta tasa de rendimiento: hasta 25 personas por minuto con RFID.
Proceso de instalación fácil y rápido, con huella reducida de 250 × 138 mm.
Vida útil de 2 millones de ciclos antes de falla.
Desbloqueo mecánico manual para mantenimiento o contingencias.
Control por contacto seco: compatible con prácticamente cualquier panel de control de acceso.',

  'Torniquete trípode mTS1000
Brazos de acero inoxidable
Kit de anclaje al piso
Manual de instalación y ficha técnica

Accesorios opcionales que se cotizan por separado: caja de tarjetas, control remoto, lector QR, lector RFID o biométrico integrado (versiones mTS1011 y mTS1022).',

  'SUS304 — acero inoxidable austenítico de grado sanitario, estándar en equipamiento de acceso profesional.
Brazo abatible (drop-arm) — mecanismo de liberación por gravedad ante corte de energía, exigido en rutas de evacuación.
Contacto seco — interfaz eléctrica universal que permite conectar el torniquete a cualquier controlador de acceso.
Señalización LED bidireccional — retroalimentación visual inmediata de paso permitido o denegado.
MCBF de 2 millones de ciclos — vida útil mecánica certificada para tránsito alto.',

  '[
    {"nombre":"Ficha Técnica Serie mTS1000","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/mts1000/mTS1000-torniquete-control-de-acceso-zkteco-colombia-ficha-tecnica-1.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- 2. FHT2300 — Torniquete de cuerpo completo · SOLO COTIZACIÓN
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, quote_only, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'Serie FHT2300 ZKTeco — Torniquete de Cuerpo Completo',

  'Torniquete de cuerpo completo en acero inoxidable SUS304 con protección IP54. Carril bidireccional de 580 mm para seguridad perimetral en exteriores y alto tránsito.',

  'El torniquete FHT2300 es una solución robusta y eficiente, diseñada para garantizar la seguridad perimetral en exteriores.

Fabricado en acero inoxidable SUS304, este torniquete de cuerpo completo cuenta con un carril bidireccional de 580 mm, ideal para controlar el flujo de personas en entornos de alto tránsito y condiciones climáticas adversas.

Su sistema mecánico avanzado incluye una caja de mainframe y un marco resistente, en los que se integran componentes clave como el indicador de dirección, núcleo, panel de control, controlador de acceso y bloqueo, todos dentro de una unidad central. Esto asegura un funcionamiento confiable y duradero, perfecto para áreas de acceso restringido y espacios que requieren un alto nivel de seguridad.

La serie está disponible en tres configuraciones: FHT2300 (base), FHT2311 (con panel de acceso y lectores RFID integrados) y FHT2322 (con panel de acceso, lectores de huella y RFID integrados).

El precio depende de la configuración elegida, del transporte especializado y de las condiciones de instalación en sitio. Solicita una cotización y nuestro equipo técnico dimensionará la solución para tu proyecto.',

  0, 0,
  'Torniquetes', 'Torniquetes de Cuerpo Entero', 'ZKTeco',
  false, false, true, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/fht2300/fht2300-1.jpg',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/fht2300/fht2300-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/fht2300/fht2300-3.jpg'
  ],

  'Fuente de alimentación: AC 100V / 200V, 50/60 Hz
Temperatura de operación: -28 °C hasta 60 °C
Humedad de operación: 0 % hasta 95 %
Ambiente de operación: interior / exterior
Velocidad de verificación: RFID máximo 30/minuto · huella digital máximo 25/minuto · rostro máximo 15/minuto · vena máximo 15/minuto
Ancho del carril: 580 mm
Espacio necesario de instalación: 1400 × 1395 mm
Dimensiones: 1400 × 1395 × 2220 mm
Dimensiones con empaque: 1975 × 1085 × 935 mm · 2100 × 1435 × 735 mm
Indicador LED: sí
Material del gabinete: acero inoxidable SUS304
Material de la barrera: acero inoxidable SUS304
Movimiento de la barrera: giratorio
Modo de emergencia: sí
Nivel de seguridad: alto
Número de ciclos antes de falla: 2 millones
Índice de protección: IP54',

  'Barrera de cuerpo completo de 2,22 m de altura: impide el salto o el paso por debajo, a diferencia de un trípode.
Protección IP54 — apto para instalación a la intemperie en perímetros industriales.
Acero inoxidable SUS304 en gabinete y barrera, resistente a la corrosión y al vandalismo.
Mecanismo semiautomático con diseño modular que facilita el mantenimiento por componentes.
Nivel de seguridad alto: la configuración recomendada para perímetros críticos.
Verificación multimodal según versión: RFID, huella, rostro y vena de la palma.
Rango térmico extremo: opera de -28 °C a 60 °C.
Vida útil de 2 millones de ciclos.
Aplicaciones típicas: gobierno, corporativos, industria y transporte público.',

  'Torniquete de cuerpo completo FHT2300
Estructura, mecanismo y unidad central de control
Kit de anclaje al piso
Manual de usuario y ficha técnica

Nota: el transporte especializado y la instalación se cotizan por separado. Las versiones FHT2311 y FHT2322 incluyen lectores integrados.',

  'SUS304 — acero inoxidable de grado profesional en gabinete y barrera.
IP54 — protección contra polvo y salpicaduras de agua desde cualquier dirección.
Diseño modular — permite reemplazar componentes individuales sin desmontar la unidad completa.
Mecanismo semiautomático — asistencia mecánica al giro que reduce el esfuerzo del usuario.
Modo de emergencia — liberación de la barrera ante corte de energía para permitir evacuación.
Verificación multimodal — compatible con RFID, huella, reconocimiento facial y vena de la palma.',

  '[
    {"nombre":"Ficha Técnica FHT2300","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/fht2300/ZKTeco-Colombia-Control-de-Entrada-FHT2300-Ficha-Tecnica.pdf"},
    {"nombre":"Manual de Usuario FHT2300 / FHT2400","tipo":"Manual","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/fht2300/FHT2300_2400_Manual_de_Usuario.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- 3. Kit AVANTI6000Z — Puerta automática telescópica
--    is_kit = true → aparece también en /categoria/soluciones-integrales
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, quote_only, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'Kit Puerta Automática Telescópica ACCESSMATIC AVANTI6000Z — 6 metros',

  'Cabezal telescópico para puertas peatonales deslizantes de alto tráfico. Hasta 6 metros de ancho con cuatro hojas de 120 kg cada una. Uso intensivo.',

  'Sistema de apertura para puertas peatonales automáticas deslizantes telescópicas de alto tráfico.

El AVANTI6000Z es un cabezal telescópico completo que incluye motor sin escobillas, tarjeta electrónica, banda de transmisión y carros de soporte de hoja. Cubre espacios de hasta 6 metros con una apertura máxima libre de 3.960 mm, distribuida en cuatro hojas de hasta 120 kg cada una.

Su configuración telescópica permite lograr una apertura libre mucho mayor que una corredera convencional en el mismo espacio de fachada — la solución habitual cuando el vano es amplio pero el muro lateral disponible es corto.

Diseñado para uso intensivo, es ideal para entradas de centros comerciales, hoteles, clínicas, aeropuertos, oficinas corporativas y cualquier acceso con tránsito elevado de personas.

Incluye batería de respaldo, sensor de presencia y movimiento, y dos controles remotos multifuncionales. Cuenta con 3 años de garantía de fábrica.',

  6750000, 2,
  'Puertas Automáticas', 'Puertas Peatonales Automáticas', 'ACCESSMATIC',
  true, false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/avanti6000z/avanti6000z-1.jpg',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/avanti6000z/avanti6000z-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/avanti6000z/avanti6000z-3.jpg'
  ],

  'Referencia: AVANTI 6000Z
Voltaje de entrada: 90 – 250V AC
Frecuencia: 50/60 Hz
Voltaje de trabajo: 24V DC
Tipo de motor: 24V / 100W / 2300 rpm, sin escobillas
Apertura máxima libre: 3.960 mm
Tipo de trabajo: intensivo
Peso máximo soportado: 120 kg × 4 hojas
Velocidad de apertura y cierre: 10 – 55 cm/s
Tiempo de apertura: ajustable de 1 a 60 s
Medidas del producto: largo 620,0 cm · ancho 24,0 cm · alto 18,0 cm
Peso: 45 kg
Garantía: 3 años',

  'Configuración telescópica: cada lado se abre con dos hojas superpuestas, logrando una apertura libre muy superior a la de una corredera simple en el mismo ancho de fachada.
Motor sin escobillas de 24V y 2300 rpm — mayor vida útil y funcionamiento silencioso frente a un motor con escobillas.
Diseñado para uso intensivo y continuo en accesos de alto tránsito.
Soporta cuatro hojas de hasta 120 kg cada una — admite vidrio templado de gran formato.
Velocidad y tiempo de apertura totalmente configurables según el flujo de personas.
Batería de respaldo incluida: la puerta sigue operando ante corte de energía.
Sensor de presencia y movimiento incluido para apertura automática y seguridad antiaplastamiento.
Compatible con diferentes sistemas de control de acceso (opcionales).
3 años de garantía de fábrica.',

  'Cabezal telescópico AVANTI6000Z (motor, tarjeta electrónica, banda y carros de soporte de hoja)
Sensor de presencia y movimiento (Ref. V515)
Control remoto multifuncional (Ref. ALN6) × 2
Batería de respaldo (Ref. AF4X2) × 1
Manual de instalación y certificado de garantía

Nota: las hojas de vidrio, los perfiles y la obra civil no están incluidos y se cotizan según el diseño de la fachada.',

  'Motor brushless (sin escobillas) — elimina el desgaste por fricción de las escobillas, alargando la vida útil y reduciendo el ruido.
Apertura telescópica — dos hojas por lado que se deslizan superpuestas para maximizar el vano libre.
Batería de respaldo AF4X2 — operación continua ante fallas de energía, requisito en rutas de evacuación.
Sensor de presencia V515 — detección por microondas e infrarrojo para apertura automática y protección antiaplastamiento.
Control remoto ALN6 — gestión multifunción de modos de operación (abierto permanente, solo salida, bloqueado).
Compatibilidad con control de acceso — integrable con lectores biométricos o RFID.',

  '[
    {"nombre":"Ficha Técnica Comercial AVANTI6000Z","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/avanti6000z/Ficha_tecnica_comercial_AVANTI6000Z_ACCESSMATIC.pdf"},
    {"nombre":"Certificado de Garantía ACCESSMATIC","tipo":"Garantía","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/avanti6000z/Garantia-Warranty-accessmatic-V.22-1-1-1-1-Bkj1JqA3.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- VERIFICACIÓN
-- =====================================================================

SELECT category, subcategory, name, brand,
       CASE WHEN quote_only THEN 'Bajo cotización' ELSE to_char(price,'$999,999,999') END AS precio,
       is_kit, stock
FROM products
WHERE category IN ('Torniquetes','Puertas Automáticas')
ORDER BY category, subcategory;
