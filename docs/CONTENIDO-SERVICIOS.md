# Contenido de las páginas de Servicios — TAELCO

Fuente: información entregada por TAELCO. Todas las confirmaciones pendientes fueron
respondidas por TAELCO el 24 de septiembre de 2026: este documento está listo para publicar.

Regla de redacción: español de Colombia, tono profesional y sobrio. Sin superlativos
("los mejores", "líderes", "de la más alta calidad"), sin signos de admiración y sin
cifras que no estén en este documento.

---

## Datos que reutiliza el código (no escribirlos a mano)

- Visita técnica: `CONTACTO.visitaTecnicaValor` ($80.000, descontable si se acepta la cotización)
- Tiempo de respuesta: `CONTACTO.tiempoRespuesta` (24 horas hábiles)
- Zona: `CONTACTO.areaServida` (Bucaramanga, Floridablanca, Piedecuesta, Girón)
- Horario, teléfono, WhatsApp y formas de pago: `src/lib/contacto.ts`
- Marcas: `src/lib/marcas.ts`
- Proyectos relacionados: tabla `projects`, por tipo de trabajo
- **Datos nuevos que deben vivir en `src/lib/contacto.ts`** (una sola fuente):
  - `garantiaManoObraMeses: 3`
  - `contratoMantenimiento`: `{ visitasEmergenciaIncluidas: 2, horasHabilesRespuesta: 12 }`

**Condiciones del contrato de mantenimiento** (texto base, reutilizar donde se mencione):
- Visitas programadas con la frecuencia que se defina según el uso del equipo.
- Prioridad en la atención de fallas.
- Dos visitas técnicas de emergencia sin costo de mano de obra durante la vigencia del contrato.
- El técnico llega al sitio en un plazo máximo de 12 horas hábiles desde que recibimos el reporte.
- Si la falla impide por completo la operación del portón o pone en riesgo a personas o
  vehículos, la atención es inmediata y prioritaria.
- Si en la visita encontramos un repuesto dañado, te enviamos un informe con fotos y la
  cotización del cambio. Los repuestos no están incluidos en el contrato.
- Nota al pie: "Las condiciones exactas quedan escritas en cada contrato."

**Corrección obligatoria de la página actual:** quitar "Ingenieros certificados". El equipo
real son técnicos con formación tecnológica, coordinados por un ingeniero titulado.

---

## 1. Página general `/servicios`

**Meta título:** Servicios de automatización, mantenimiento e instalación de portones en Bucaramanga | TAELCO
**Meta descripción:** Mantenimiento preventivo y correctivo, instalación de motores, fabricación de portones y control de acceso en Bucaramanga, Floridablanca, Piedecuesta y Girón. Visita técnica con diagnóstico en sitio.

### Hero
- Eyebrow: SERVICIOS
- Título: Instalamos, reparamos y mantenemos tus accesos
- Subtítulo: Portones automáticos, puertas de vidrio, barreras y control de acceso en el
  área metropolitana de Bucaramanga. Un mismo equipo responde por el equipo desde la
  instalación hasta su mantenimiento.
- Botones: Solicitar visita técnica (WhatsApp) · Tengo una emergencia (WhatsApp con mensaje de emergencia)

### Tarjetas de servicios (seis, enlazan a cada página)
1. **Mantenimiento preventivo.** Revisiones programadas que evitan que el portón falle en el peor momento.
2. **Reparación y mantenimiento correctivo.** Diagnóstico y reparación cuando el equipo ya falló. Emergencias el mismo día según disponibilidad.
3. **Instalación de automatización.** Motores para portones corredizos, batientes y seccionados, puertas de vidrio, cortinas y barreras.
4. **Fabricación de portones.** Portones a la medida, listos para automatizar.
5. **Control de acceso y seguridad electrónica.** Biometría, lectores RFID, torniquetes y cámaras.
6. **Motobombas y tableros eléctricos.** Mantenimiento de motobombas y equipos de presión, y tableros armados desde cero para que las bombas funcionen solas.

### Cómo trabajamos (proceso en 5 pasos)
1. **Nos cuentas qué necesitas.** Por WhatsApp, llamada o formulario.
2. **Visita técnica.** Revisamos el equipo o el espacio en sitio.
3. **Cotización.** La recibes en menos de 24 horas hábiles.
4. **Ejecución.** Una cuadrilla con técnico especialista realiza el trabajo.
5. **Orden de trabajo firmada.** Al terminar te entregamos la orden de trabajo con la
   descripción de lo realizado, las observaciones y las sugerencias, firmada por el
   técnico que hizo el servicio y con tu aceptación.

### Bloque destacado: la orden de trabajo
Eyebrow: RESPALDO
Título: Cada servicio queda por escrito
Texto: Al terminar cada intervención recibes una orden de trabajo con lo que se hizo, lo
que encontramos y lo que recomendamos revisar. La firma el técnico responsable y la
firmas tú al recibir el trabajo. Así sabes qué se hizo en tu equipo, cuándo y quién lo hizo.

### Bloque: contratos de mantenimiento (conjuntos y empresas)
Eyebrow: CONJUNTOS Y EMPRESAS
Título: Mantenimiento por contrato
Texto: Para conjuntos residenciales, empresas y centros comerciales ofrecemos contratos de
mantenimiento con visitas programadas. La frecuencia se define según el uso del equipo:
recomendamos cada tres meses; mensual si el tráfico es alto y semestral si el uso es bajo.

Lista de beneficios con íconos: las seis "Condiciones del contrato de mantenimiento" de
arriba, con la nota al pie. Destacar visualmente dos cifras: "2 visitas de emergencia
incluidas" y "Técnico en sitio en máximo 12 horas hábiles".
Botón: Solicitar propuesta de mantenimiento (WhatsApp) · Propuesta para mi conjunto o empresa (formulario)

### Visita técnica
Reutilizar el bloque de la página de Contacto: $80.000 en el área metropolitana, descontable
del total si aceptas la cotización.

### Proyectos recientes
Tres proyectos activos más recientes, con enlace a /proyectos.

### Preguntas frecuentes (acordeón)
- **¿Atienden equipos que no instalaron ustedes?** Sí. Atendemos equipos de cualquier
  marca, instalados por nosotros o por otros. En la visita técnica revisamos su estado y te
  decimos qué necesita.
- **¿Cuánto cuesta la visita técnica?** (igual que en Contacto)
- **¿Atienden emergencias?** (igual que en Contacto)
- **¿Cada cuánto se debe hacer mantenimiento?** (igual que en Contacto)
- **¿Qué recibo al terminar el servicio?** Una orden de trabajo con la descripción de lo
  realizado, observaciones y sugerencias, firmada por el técnico y con tu aceptación.
- **¿El trabajo tiene garantía?** Sí. La instalación y las reparaciones tienen garantía de
  3 meses sobre la mano de obra. Los equipos nuevos tienen además la garantía de fábrica
  (enlazar a /garantias).
- **¿Qué incluye un contrato de mantenimiento?** Resumen de las condiciones del contrato:
  visitas programadas, prioridad, dos visitas de emergencia sin costo de mano de obra y
  técnico en sitio en máximo 12 horas hábiles. Los repuestos se cotizan aparte.
- **¿Qué formas de pago aceptan?** Transferencia bancaria y efectivo.

### CTA final (banda carbón)
Título: ¿Tu portón necesita atención?
Botones: Escribir por WhatsApp · Llamar

---

## 2. `/servicios/mantenimiento-preventivo`

**Meta título:** Mantenimiento preventivo de portones automáticos en Bucaramanga | TAELCO
**Meta descripción:** Revisión, lubricación y ajuste de motores de portones, puertas automáticas y barreras. Contratos para conjuntos y empresas en Bucaramanga y su área metropolitana.

- Título: Mantenimiento preventivo de portones y accesos automáticos
- Entrada: Un portón automático trabaja cientos de ciclos al mes. El desgaste no avisa: se
  acumula en engranajes, rodamientos y ajustes hasta que el equipo se detiene, casi siempre
  en el momento menos conveniente. El mantenimiento preventivo detecta ese desgaste antes
  de que se convierta en una falla.

### Qué revisamos en cada visita
- Motor, reductor y engranajes: ruidos, temperatura y desgaste
- Lubricación de piezas móviles: cremallera, rieles, bisagras y rodamientos
- Finales de carrera: que el portón abra y cierre en la posición correcta
- Fotoceldas y dispositivos de seguridad: que detengan y reviertan el movimiento ante un obstáculo
- Fuerza y velocidad del motor, calibradas según el peso de la hoja
- Tarjeta de control, conexiones y protecciones eléctricas
- Estructura: ruedas, guías, soldaduras y alineación de la hoja
- Controles remotos y dispositivos de apertura
- Batería de respaldo, cuando el equipo la tiene

### Equipos que atendemos
Portones corredizos, batientes y seccionados · puertas automáticas de vidrio · cortinas
enrollables · barreras vehiculares · torniquetes y equipos de control de acceso.

### Frecuencia recomendada
Cada tres meses. Mensual para equipos de alto tráfico, como el portón de un conjunto;
semestral para uso bajo.

### Qué recibes
Orden de trabajo firmada con lo revisado, las observaciones y las sugerencias. Si
encontramos piezas desgastadas, te decimos cuáles y te enviamos la cotización.

### Contrato de mantenimiento
Bloque con las "Condiciones del contrato de mantenimiento" (mismo componente que en /servicios).

### Equipos de cualquier marca
Atendemos equipos de cualquier marca, instalados por nosotros o por otros.

- Proyectos relacionados: tipo `mantenimiento`
- CTA: Solicitar mantenimiento preventivo (WhatsApp) · Propuesta para mi conjunto o empresa

---

## 3. `/servicios/reparacion-de-portones`

**Meta título:** Reparación de portones automáticos y mantenimiento correctivo en Bucaramanga | TAELCO
**Meta descripción:** ¿Tu portón no abre o se detiene a mitad de camino? Diagnóstico y reparación de motores, puertas automáticas y barreras. Emergencias el mismo día según disponibilidad.

- Título: Reparación y mantenimiento correctivo
- Entrada: Cuando un portón deja de funcionar, el problema no es solo técnico: un conjunto
  sin acceso vehicular o una bodega que no cierra no pueden esperar. Diagnosticamos la
  causa, te decimos qué hay que cambiar y lo reparamos.

### Fallas que atendemos
- El portón no abre, no cierra o se detiene a mitad de recorrido
- El motor zumba pero no mueve la hoja
- Los controles remotos dejaron de funcionar
- El portón se devuelve solo o no detecta obstáculos
- Ruidos, golpes o movimiento brusco
- Daños por descargas eléctricas o variaciones de voltaje
- Hoja descuadrada, ruedas o rieles dañados

### Cómo atendemos una falla
1. Nos escribes por WhatsApp con una foto o un video corto del problema
2. Visita técnica y diagnóstico en sitio
3. Cotización de repuestos y mano de obra
4. Reparación y pruebas de funcionamiento
5. Orden de trabajo firmada

### Emergencias
Atendemos emergencias el mismo día, según la disponibilidad del equipo técnico y el tipo de
emergencia. Botón destacado: Reportar una emergencia (WhatsApp con mensaje precargado).

Recuadro: "¿Tienes contrato de mantenimiento con nosotros? Tu atención es prioritaria: el
técnico llega en máximo 12 horas hábiles, y de inmediato si el portón no opera o hay riesgo
para personas o vehículos. Tu contrato incluye dos visitas de emergencia sin costo de mano
de obra."

### Garantía
Las reparaciones tienen garantía de 3 meses sobre la mano de obra. Reparamos equipos de
cualquier marca, instalados por nosotros o por otros.

- Proyectos relacionados: tipo `reparacion`
- CTA: Reportar una falla (WhatsApp) · Llamar

---

## 4. `/servicios/instalacion-de-portones-automaticos`

**Meta título:** Instalación de motores para portones y puertas automáticas en Bucaramanga | TAELCO
**Meta descripción:** Instalación de motores para portones corredizos, batientes y seccionados, puertas de vidrio, cortinas y barreras vehiculares. Equipos ZKTeco, BFT, ACCESSMATIC, PPA y LiftMaster.

- Título: Instalación de automatización de accesos
- Entrada: Un motor bien elegido y mal instalado falla antes de tiempo. Dimensionamos el
  equipo según el peso, el tamaño y el uso del portón, y lo instalamos siguiendo las
  especificaciones del fabricante para conservar la garantía de fábrica.

### Qué instalamos
- Motores para portones corredizos
- Motores para portones batientes
- Motores para portones seccionados
- Puertas automáticas de vidrio
- Cortinas enrollables
- Barreras vehiculares

### Qué incluye la instalación
Visita y dimensionamiento · montaje del motor y sus accesorios · cableado y protecciones ·
programación de finales de carrera, fuerza y controles · pruebas de seguridad con
fotoceldas · explicación de uso al cliente · orden de trabajo firmada · garantía de 3 meses
sobre la mano de obra, además de la garantía de fábrica del equipo.

### Equipos con respaldo de fábrica
Logos de las marcas (MARCAS) y enlace a la tienda de Motores.

- Proyectos relacionados: tipos `instalacion` y `adecuacion`
- CTA: Cotizar instalación (WhatsApp) · Ver motores en la tienda (/categoria/acceso-vehicular)

---

## 5. `/servicios/fabricacion-de-portones`

**Meta título:** Fabricación de portones a la medida en Bucaramanga | TAELCO
**Meta descripción:** Diseño, fabricación e instalación de portones corredizos, batientes y seccionados a la medida, listos para automatizar.

- Título: Fabricación de portones a la medida
- Entrada: Fabricamos el portón pensando desde el inicio en el motor que lo va a mover. Así
  el peso, las guías y los puntos de anclaje quedan listos para automatizar, sin
  adaptaciones posteriores.

### Qué fabricamos
Portones corredizos · portones batientes · portones seccionados · adecuación y reparación
de estructuras existentes. Diseños desde líneas modernas (lamas horizontales, paneles
cerrados) hasta portones ornamentales.

### Materiales y acabados
- Estructura en tubería estructural, dimensionada para el peso de la hoja y el motor.
- Acabado en pintura epóxica, o pintura electrostática cuando el proyecto lo requiere.
- Revestimientos según el diseño: paneles tipo madera, lámina perforada o reja.

### Proceso (con la secuencia de fotos del proyecto de ejemplo)
1. Visita y medición
2. Propuesta de diseño y cotización
3. Obra civil cuando se necesita: columnas y bases (foto proceso-1)
4. Fabricación y montaje de las hojas (fotos proceso-2 y proceso-3)
5. Automatización con motor y accesorios (foto proceso-4)
6. Entrega con orden de trabajo firmada y garantía de 3 meses sobre la mano de obra

- Proyectos relacionados: tipo `fabricacion`
- CTA: Cotizar un portón (WhatsApp)

---

## 6. `/servicios/control-de-acceso`

**Meta título:** Instalación de control de acceso biométrico y seguridad electrónica en Bucaramanga | TAELCO
**Meta descripción:** Instalación e integración de reconocimiento facial, lectores de huella y RFID, torniquetes y cámaras de seguridad, y mantenimiento de sistemas de alarma contra incendio para empresas, locales y conjuntos.

- Título: Control de acceso y seguridad electrónica
- Entrada: Controlar quién entra, a qué hora y por dónde. Instalamos e integramos equipos
  de identificación biométrica, lectores de tarjeta, torniquetes y cámaras, y los
  conectamos con el portón o la puerta que protegen.

### Qué instalamos
- Terminales de reconocimiento facial y huella
- Lectores RFID y de tarjeta
- Paneles de control de acceso
- Torniquetes y puertas peatonales automáticas
- Cámaras de seguridad

### Sistemas de alarma contra incendio
Mantenimiento preventivo y correctivo de sistemas convencionales de detección y alarma:
- Paneles de control de alarma: limpieza electrónica, diagnóstico de la tarjeta, ajuste de
  borneras y prueba de las baterías de respaldo
- Detectores de humo: desmontaje y limpieza de la cámara óptica
- Estaciones manuales: revisión y corrección de falsos contactos
- Sirenas y luces estroboscópicas
- Pruebas con humo sintético en aerosol y verificación del nivel sonoro

Si las sirenas se activan sin motivo, casi siempre hay un detector sucio o un falso
contacto en el circuito. Lo encontramos, lo corregimos y te dejamos documentado qué zona
cubre cada circuito.

### Integración con software
Desarrollamos software propio que se conecta con lectores biométricos para gestionar
usuarios y registros de acceso (enlazar a /nosotros#tecnologia si existe el ancla).

- Proyectos relacionados: proyectos con marca `zkteco`, o cuyo campo de equipos mencione
  control de acceso, biometría o cámaras
- CTA: Cotizar un sistema de control de acceso (WhatsApp) · Ver equipos (/categoria/control-acceso)

---

## 7. `/servicios/motobombas-y-tableros-electricos`

Reemplaza a `/servicios/mantenimiento-electromecanico`. La dirección antigua redirige de
forma permanente (308) a la nueva.

Nombre en tarjetas y menú: **Motobombas y tableros eléctricos**
Resumen para la tarjeta: Mantenimiento de motobombas y equipos de presión, y tableros
eléctricos armados desde cero para que las bombas funcionen solas.

**Meta título:** Mantenimiento de motobombas y tableros eléctricos en Bucaramanga | TAELCO
**Meta descripción:** Mantenimiento de motobombas centrífugas, periféricas y contra incendio, y equipos de presión. Armado de tableros eléctricos desde cero e instalación para el funcionamiento automático de las bombas.

- Título: Motobombas y tableros eléctricos
- Entrada: Cuando la bomba falla, el edificio se queda sin agua. Mantenemos los equipos de
  bombeo y armamos los tableros que los controlan, para que las bombas enciendan, se apaguen
  y se turnen solas, sin que nadie tenga que estar pendiente.

### Equipos que atendemos
- Motobombas centrífugas
- Motobombas periféricas
- Equipos de presión para edificios y conjuntos residenciales
- Motobombas de la red contra incendio
- Tableros eléctricos de control y fuerza

### Mantenimiento de motobombas
Preventivo y correctivo. En cada visita revisamos:
- Voltaje y consumo de corriente del motor
- Rodamientos, sello mecánico, ruidos y vibraciones
- Presiones de arranque y parada del equipo de presión
- Funcionamiento del control de nivel
- Conexiones eléctricas, ajuste de bornes y protecciones
- Funcionamiento automático y alternancia entre bombas

### Tableros eléctricos armados desde cero
Diseñamos y armamos el tablero según la potencia y el número de bombas, y lo instalamos
completo en sitio:
- **Arranque y protección:** contactores, relés térmicos y breakers que protegen el motor.
- **Control de nivel:** flotadores o electroniveles que encienden y apagan la bomba sola.
- **Alternancia de bombas:** dos bombas que trabajan por turnos, y una respalda a la otra si falla.
- **Variador de frecuencia:** presión constante y menor consumo de energía.

### Instalación para funcionamiento automático
Conexiones eléctricas, montaje del tablero, instalación del control de nivel, pruebas de
funcionamiento automático y puesta en marcha. Al terminar entregamos la orden de trabajo
firmada. La instalación y las reparaciones tienen garantía de 3 meses sobre la mano de obra.

### Para empresas
Trabajamos en subestaciones eléctricas, zonas francas y centros comerciales, donde la
seguridad y la documentación no son opcionales. También atendemos el mantenimiento eléctrico
de sedes, bodegas y locales comerciales.

### Cobertura
Área metropolitana de Bucaramanga. Proyectos en el resto de Santander según su alcance.

- Proyectos relacionados: los que tengan este servicio asignado en el panel
- Galería: fotos del módulo Galería asignadas a este servicio
- CTA: Solicitar mantenimiento de motobombas (WhatsApp) · Cotizar un tablero eléctrico (WhatsApp) · Propuesta para mi empresa (formulario)

Preguntas frecuentes propias:
- **¿Cada cuánto se hace mantenimiento a una motobomba?** Depende de las horas de trabajo
  del equipo. En la visita técnica revisamos el estado y te recomendamos la frecuencia.
- **¿Pueden automatizar una bomba que hoy se enciende a mano?** Sí. Armamos el tablero con
  control de nivel para que la bomba encienda y se apague sola.
- **¿Atienden bombas de cualquier marca?** Sí, instaladas por nosotros o por otros.

---

## Fotos (carpeta `public/servicios/`)

Fotos reales de trabajos de TAELCO, entregadas el 24 de septiembre de 2026.

| Archivo | Qué muestra | Dónde se usa |
|---|---|---|
| `porton-batiente-automatizado.jpg` | Portón batiente ornamental con dos motores de brazo instalados | Hero de /servicios y portada de Instalación |
| `portones-edificio-parqueadero.jpg` | Acceso vehicular de edificio con dos hojas automatizadas y balizas | Portada de Mantenimiento preventivo |
| `porton-corredizo-panel-negro.jpg` | Portón corredizo residencial en panel negro con puerta peatonal | Portada de Fabricación |
| `porton-corredizo-lamas-madera.jpg` | Portón corredizo con lamas tipo madera y lámina perforada | Galería de Fabricación e Instalación |
| `proceso-1-columnas.jpg` | Columnas en construcción con formaleta | Proceso de Fabricación, paso 3 |
| `proceso-2-montaje-hoja.jpg` | Montaje de la primera hoja | Proceso de Fabricación, paso 4 |
| `proceso-3-porton-instalado.jpg` | Portón completo antes de automatizar | Proceso de Fabricación, paso 4 |
| `proceso-4-automatizado.jpg` | El mismo portón con motores y columnas enchapadas | Proceso de Fabricación, paso 5 |
| `porton-ornamental-noche.jpg` | El portón terminado, de noche e iluminado | Galería de Fabricación (opcional) |

Reparación, Control de acceso y Motobombas usan por ahora las fotos de `public/nosotros/`
y de `public/hero/`. Desde ahora, las fotos nuevas de cualquier servicio se suben desde el
panel (módulo Galería), sin tocar el código; una foto de la galería marcada como portada
reemplaza la portada fija del servicio.

Textos alternativos descriptivos, sin nombres de clientes ni ubicaciones exactas.
