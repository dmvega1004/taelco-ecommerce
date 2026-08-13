-- =====================================================================
-- TAELCO E-commerce — Carga de productos, lote 1
-- Control de Acceso: MB10-VL · SpeedFace V5L · F22 Mifare ID
--
-- ⚠️ IMPORTANTE — CONVENCIÓN DE NOMBRES DE ARCHIVO
-- Las URLs de este script ya están escritas. Para que funcionen, los
-- archivos DEBEN subirse con EXACTAMENTE estos nombres y carpetas:
--
-- Bucket `productos`:
--   mb10-vl/mb10-vl-1.jpg          (foto limpia del equipo — PRINCIPAL)
--   mb10-vl/mb10-vl-2.jpg          (segunda vista)
--   mb10-vl/mb10-vl-3.jpg          (banner / contexto)
--   speedface-v5l/speedface-v5l-1.jpg   (frontal — PRINCIPAL)
--   speedface-v5l/speedface-v5l-2.jpg   (ángulo con palma)
--   speedface-v5l/speedface-v5l-3.jpg   (banner / contexto)
--   f22/f22-negro.png              (PRINCIPAL — extraída del datasheet)
--   f22/f22-blanco-dorado.png      (variante de color)
--
-- Bucket `documentos`:
--   mb10-vl/ZKTeco-Colombia-Tiempo-y-Asistencia-manual-de-usuario-MB10-VL.pdf
--   mb10-vl/MB10VL-tiempo-asistencia-zkteco.colombia-Guia-Rapida.pdf
--   mb10-vl/MB10-VL-zkteco-colombia-tiempo-y-asistencia-1.pdf
--   speedface-v5l/SpeedFace-V5L-Series_Datasheet_20260717-2.pdf
--   f22/ZKTeco-Colombia-Control-de-Acceso-Huella-F22-Manual-Usuario.pdf
--   f22/ZKTeco-Colombia-Control-de-Acceso-Huella-F22-Guia-Rapida.pdf
--   f22/ZKTeco-Colombia-Control-de-Acceso-Huella-F22-Ficha-Tecnica.pdf
--
-- Si cambias un nombre, corrige la URL correspondiente aquí abajo.
-- El stock por defecto es 5 en los tres productos — edítalo si aplica.
--
-- Ejecutar en Supabase → SQL Editor → New query → pegar → Run
-- =====================================================================


-- =====================================================================
-- 1. MB10-VL — Terminal multibiométrico de Tiempo y Asistencia
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'MB10-VL ZKTeco — Terminal Multibiométrico de Tiempo y Asistencia',

  'Reconocimiento facial por luz visible a 30–50 cm, con huella y tarjeta. Control de asistencia sin contacto, rápido y preciso incluso con iluminación variable.',

  'El MB10-VL es un terminal multibiométrico ideal para gestionar el Tiempo y Asistencia de tu equipo.

Incorpora reconocimiento facial por luz visible, capaz de identificar usuarios a una distancia de 30 a 50 cm con alta velocidad y precisión, incluso en condiciones de iluminación variable.

Su tecnología de aprendizaje profundo mejora la tolerancia al ángulo de rostro y previene intentos de suplantación, ofreciendo una solución segura, rápida y sin contacto.

Compatible con el software BioTime para la gestión centralizada de reportes de asistencia, novedades y nómina.',

  600000, 5,
  'Control de Acceso', 'Multibiométrico', 'ZKTeco',
  false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/mb10-vl/mb10-vl-1.jpg',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/mb10-vl/mb10-vl-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/mb10-vl/mb10-vl-3.jpg'
  ],

  'Pantalla: 2.8 pulgadas TFT
Capacidad de rostros: 100
Capacidad de huellas: 500
Capacidad de tarjetas: 500 (opcional)
Capacidad de transacciones: 50.000
Comunicación: TCP/IP · USB Host · Wi-Fi (opcional)
Hardware: CPU Dual-Core 1 GHz · 256 MB RAM / 256 MB Flash · Cámara binocular 1 MP
Sistema operativo: Linux
Interfaz de control de acceso: cerradura eléctrica de terceros, sensor de puerta, botón de salida
Distancia de reconocimiento facial: 30 cm a 50 cm
Ángulo de aceptación facial: ±30°
Funciones estándar: ADMS, DST (horario de verano), consulta de autoservicio, cambio automático de estado, entrada T9, cámara, ID de usuario de 9 dígitos, múltiples métodos de verificación, timbre programado, SSR
Software compatible: BioTime',

  'Reconocimiento facial por luz visible: identificación a 30–50 cm sin necesidad de iluminación infrarroja dedicada.
Tecnología de aprendizaje profundo que mejora la tolerancia al ángulo del rostro (±30°) y previene intentos de suplantación.
Verificación sin contacto — mayor higiene y flujo más rápido en horas pico de entrada y salida.
Triple método de verificación: rostro, huella dactilar y tarjeta (opcional).
Generación automática de reportes de asistencia mediante BioTime.
Función SSR (Self-Service Report) para consulta directa desde el equipo.
Conectividad TCP/IP y Wi-Fi opcional para instalaciones sin cableado de red.',

  'Terminal MB10-VL
Fuente de alimentación
Kit de montaje en pared
Manual de usuario y guía rápida',

  'ZKFace — algoritmo de reconocimiento facial por luz visible con aprendizaje profundo.
ZKFinger — algoritmo de coincidencia dactilar de alta velocidad.
BioTime — plataforma de gestión de tiempo y asistencia con reportes automáticos.
ADMS — sincronización automática de datos con el servidor central.
Anti-spoofing — detección de intentos de suplantación con fotografías o video.',

  '[
    {"nombre":"Ficha Técnica MB10-VL","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/mb10-vl/MB10-VL-zkteco-colombia-tiempo-y-asistencia-1.pdf"},
    {"nombre":"Guía Rápida MB10-VL","tipo":"Guía rápida","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/mb10-vl/MB10VL-tiempo-asistencia-zkteco.colombia-Guia-Rapida.pdf"},
    {"nombre":"Manual de Usuario MB10-VL","tipo":"Manual","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/mb10-vl/ZKTeco-Colombia-Tiempo-y-Asistencia-manual-de-usuario-MB10-VL.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- 2. SpeedFace-V5L [WiFi] — Terminal de reconocimiento facial
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'SpeedFace-V5L [WiFi] ZKTeco — Terminal de Control de Acceso con Reconocimiento Facial',

  'Reconocimiento facial, de palma y huella en un solo equipo. Detecta rostros con mascarilla, verifica en menos de 0,35 s y suma QR dinámico y videoportero SIP.',

  'La serie SpeedFace-V5L combina inteligencia artificial, visión por computador y reconocimiento biométrico facial, de palma y huella, todo en un solo dispositivo de alto rendimiento.

Detecta rostros incluso con mascarilla, verifica identidades en segundos y mejora la seguridad con algoritmos anti-spoofing de última generación.

Compatible con códigos QR dinámicos, videollamadas por app y protocolos ONVIF y SIP, es ideal para entornos como hospitales, fábricas, escuelas y edificios corporativos.

Mejora la seguridad y la eficiencia en tus instalaciones con verificación sin contacto y gestión centralizada desde ZKBio CVAccess o desde la nube con ZKBio Zlink.',

  1540000, 5,
  'Control de Acceso', 'Reconocimiento Facial', 'ZKTeco',
  false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/speedface-v5l/speedface-v5l-1.jpg',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/speedface-v5l/speedface-v5l-2.jpg',
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/speedface-v5l/speedface-v5l-3.jpg'
  ],

  'Modelo: SpeedFace V5L
N.° de pedido: AC01-SP14H-P47
Pantalla: LCD a color de 5" @ ISP (720 × 1280)
Cámara: binocular de 2 MP con WDR
Sistema operativo: Linux
Hardware: CPU A55 de cuatro núcleos a 1,2 GHz · RAM 1 GB · ROM 8 GB · luz de fondo · teclado virtual de 16 teclas · sensor de huella Z-ID · carcasa en plata metalizado
Métodos de autenticación: reconocimiento facial / huella dactilar / palma de la mano (opcional) / tarjeta / contraseña (teclado virtual)
Capacidad de huellas: 10.000 (1:N)
Capacidad de palma: 3.000 (1:N) (opcional)
Capacidad de tarjetas: 10.000 (1:N)
Capacidad de usuarios: 10.000 (1:N)
Capacidad de transacciones: 200.000 (1:N)
Longitud máxima de contraseña: 8 dígitos
Velocidad de autenticación: <0,5 s (huella) · <0,35 s (facial) · <0,35 s (palma)
Distancia de autenticación sin contacto: 30–170 cm (facial) · 15–40 cm (palma)
FAR: ≤0,01 % (facial) · ≤0,0001 % (huella) · ≤0,01 % (palma)
FRR: ≤0,02 % (facial) · ≤0,01 % (huella) · ≤0,17 % (palma)
Algoritmo biométrico: ZKFace V3.6 · ZKFingerprint V13.0 (estándar) / V10.0 (opcional) · ZKPalmVein V20.1
Tipo de tarjeta: ID 125 kHz (opcional) · ICCard 13,56 MHz (opcional) · módulos multitecnología con ID, IC, DESFire EV1/EV2, FeliCa, HID Prox y HID iClass
Código QR: QR dinámicos desde la app ZKBio CVAccess (opcional, vía cámara frontal)
Comunicación: TCP/IP ×1 · Wi-Fi IEEE 802.1b/g/n/a/ac/ax 2,4 GHz / 5 GHz (opcional) · Wiegand entrada y salida ×1 · RS485 ZKTeco ×1 · 1 entrada auxiliar · 1 salida auxiliar · 1 cerradura eléctrica · 1 sensor de puerta · 1 botón de salida · 1 alarma
Videoportero: protocolo SIP estándar. Monitor interior VT07-B22L / VT07-B26L-W. Software ZKBio CVAccess y BioTalk Pro. App ZKBio Zlink y ZKBio Zexus
Interfaz de control de acceso: RS485 (controlador DM10 de ampliación para una puerta / lector de tarjetas RS485 / lector biométrico)
Fuente de alimentación: DC 12V 3A
Temperatura de funcionamiento: -10 °C a 45 °C
Humedad de funcionamiento: 10 % a 90 % RH (sin condensación)
Dimensiones: 202,93 × 91,93 × 21,5 mm (L × An × Al)
Peso bruto: 1,3 kg
Peso neto: 0,6 kg
Software compatible: ZKBio CVAccess (AC Push) y ZKBio Time (TA Push). En la nube: ZKBio Zlink',

  'Detección de rostro con mascarilla — verificación sin pedirle al usuario que se descubra.
Triple biometría en un solo equipo: rostro, palma de la mano y huella dactilar.
Anti-spoofing de última generación: rechaza intentos de suplantación con fotos, video o máscaras.
Verificación a distancia: reconoce rostros entre 30 cm y 170 cm, sin contacto físico.
Códigos QR dinámicos para el control de visitantes desde la app móvil.
Videoportero SIP integrado con monitor interior y llamadas desde la aplicación.
Wi-Fi de doble banda opcional (2,4 y 5 GHz) para instalaciones sin cableado de red.
Anti-passback, alarma antisabotaje y captura fotográfica de eventos.
Gestión local con ZKBio CVAccess o en la nube con ZKBio Zlink.',

  'Terminal SpeedFace-V5L [WiFi]
Fuente de alimentación DC 12V 3A
Kit de montaje en pared
Manual de usuario y guía rápida

Nota: la cerradura electromagnética, el botón de salida y el monitor de videoportero se cotizan por separado.',

  'ZKFace V3.6 — motor de reconocimiento facial con detección de vida y tolerancia a mascarilla.
ZKPalmVein V20.1 — reconocimiento de venas de la palma, biometría sin contacto de alta seguridad.
ZKFingerprint V13.0 — algoritmo dactilar de última generación.
ZKBio CVAccess — plataforma local de gestión de control de acceso.
ZKBio Zlink — gestión en la nube desde aplicación móvil.
SIP y ONVIF — protocolos estándar de videoportero y video vigilancia.
Anti-spoofing con cámara binocular WDR — distingue un rostro real de una fotografía.',

  '[
    {"nombre":"Datasheet SpeedFace-V5L Series","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/speedface-v5l/SpeedFace-V5L-Series_Datasheet_20260717-2.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- 3. F22 Mifare ID — Terminal biométrica de huella
-- =====================================================================

INSERT INTO products (
  name, short_description, description, price, stock,
  category, subcategory, brand, is_kit, has_variants, active,
  image_url, gallery_urls,
  specifications, features, includes, technologies, documents
) VALUES (
  'F22 Mifare ID ZKTeco — Terminal Biométrica de Huella con Lector Mifare',

  'Terminal ultradelgada de huella con Wi-Fi y teclado táctil. Funciona de forma independiente o conectada a cualquier panel con Wiegand estándar.',

  'F22 es una terminal biométrica ultradelgada para control de acceso y gestión de asistencia de empleados, integrada con sensor Z-ID y comunicación Wi-Fi, lo que en conjunto con su avanzado y veloz algoritmo ofrece un rendimiento grande, confiable y preciso.

El F22 brinda una mejor experiencia con su teclado táctil y ofrece una gran flexibilidad para su instalación como dispositivo independiente o conectado a cualquier panel de control de acceso que soporte señal Wiegand estándar.

Su sensor de detección por infrarrojos garantiza una lectura de alta calidad de imagen, y las opciones TCP/IP y Wi-Fi permiten integrarlo en distintos tipos de red sin obra adicional.',

  750000, 5,
  'Control de Acceso', 'Huella', 'ZKTeco',
  false, false, true,

  'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/f22/f22-negro.png',
  ARRAY[
    'https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/productos/f22/f22-blanco-dorado.png'
  ],

  'Pantalla: TFT-LCD a color de 2.4 pulgadas
Capacidad de huellas digitales: 3.000
Capacidad de tarjetas: 5.000 (opcional) ID o MIFARE
Capacidad de eventos: 30.000
Sensor: Z-ID (detección por infrarrojos)
Versión de algoritmo: ZKFinger VX10.0
Comunicación: RS232 · RS485 · TCP/IP · USB-host · Wi-Fi
Interfaz de control de acceso: cerradura eléctrica, sensor de puerta, botón de salida, alarma
Wiegand: entrada y salida
Entrada auxiliar: 1 para vinculaciones
Funciones estándar: horario de verano, cambio automático de estado, consulta de registros, teclado T9, anti-passback, ID de usuario de 14 dígitos (opcional), timbre programado, impresora (opcional), ADMS
Fuente de alimentación: 12V DC, 3A
Temperatura de operación: 0 °C hasta 45 °C
Humedad de operación: 20 % – 80 %
Dimensiones: 158,5 × 78 × 19,4 mm
SDK y software: Standalone SDK, ZKBio CVAccess

Nota: RS232 es para impresora externa y RS485 para lectores RS485.',

  'Diseño ultradelgado y elegante — solo 19,4 mm de profundidad.
Pantalla TFT a color de 2.4 pulgadas con teclado táctil.
Wi-Fi estándar: se integra a la red sin cableado adicional.
Funciones avanzadas de control de acceso: anti-passback, cerradura eléctrica, sensor de puerta, botón de salida y alarma.
Entrada auxiliar para conectar un detector o interruptor de emergencia.
Multi-verificación: huella, tarjeta (opcional) y contraseña, combinables entre sí.
Instalación flexible: funciona autónomo o conectado a cualquier panel con Wiegand estándar.
Sensor Z-ID con detección por infrarrojos para lectura de alta calidad incluso en dedos secos.',

  'Terminal F22 Mifare ID
Fuente de alimentación 12V DC 3A
Kit de montaje en pared
Manual de usuario y guía rápida

Accesorios opcionales que se cotizan por separado: lector RFID, botón de salida, electroimán, alarma y sensor de puerta.',

  'ZKFinger VX10.0 — algoritmo de coincidencia dactilar comercial de alta velocidad.
Sensor Z-ID — captura por infrarrojos con alta calidad de imagen.
MIFARE 13,56 MHz — lectura de tarjetas de proximidad cifradas.
Wiegand estándar — compatibilidad con paneles de control de acceso de terceros.
ADMS — sincronización automática de datos con el servidor.
Anti-Passback — impide el uso duplicado de una credencial sin registro de salida.',

  '[
    {"nombre":"Ficha Técnica F22","tipo":"Ficha técnica","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/f22/ZKTeco-Colombia-Control-de-Acceso-Huella-F22-Ficha-Tecnica.pdf"},
    {"nombre":"Guía Rápida F22","tipo":"Guía rápida","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/f22/ZKTeco-Colombia-Control-de-Acceso-Huella-F22-Guia-Rapida.pdf"},
    {"nombre":"Manual de Usuario F22","tipo":"Manual","url":"https://mlahqkrvymjoqmqlsrmj.supabase.co/storage/v1/object/public/documentos/f22/ZKTeco-Colombia-Control-de-Acceso-Huella-F22-Manual-Usuario.pdf"}
  ]'::jsonb
);


-- =====================================================================
-- VERIFICACIÓN
-- =====================================================================

SELECT name, subcategory, brand, price, stock,
       array_length(gallery_urls, 1) AS n_galeria,
       jsonb_array_length(documents) AS n_documentos
FROM products
WHERE category = 'Control de Acceso'
ORDER BY subcategory, name;
