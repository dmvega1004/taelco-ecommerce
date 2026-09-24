# Contenido de la página Contacto — TAELCO

Fuente: información entregada por TAELCO.

Datos que deben vivir en src/lib/contacto.ts (una sola fuente, nunca escritos a
mano en la página):
- correoVentas: ventas@taelcosystems.com (el de contacto ya existe: NEXT_PUBLIC_CONTACT_EMAIL)
- visitaTecnicaValor: 80000
- tiempoRespuesta: "24 horas hábiles"
- formasPago: ["Transferencia bancaria", "Efectivo"]
- resenasUrl: enlace de "Solicitar opiniones" del perfil de Google (pendiente; si
  está vacío, no mostrar los botones de reseñas)
- El horario y la zona de servicio ya existen en contacto.ts: reutilizarlos.

---

## 1. Hero

- Eyebrow: CONTACTO
- Título: Hablemos de tu acceso
- Subtítulo: Cotizaciones, soporte técnico y consultas sobre equipos. Te
  respondemos en menos de 24 horas hábiles; si es urgente, escríbenos por WhatsApp.

---

## 2. ¿Qué necesitas? (cuatro tarjetas)

Al hacer clic en una tarjeta con formulario, bajar al formulario con el asunto ya
seleccionado.

1. **Cotizar un proyecto**
   Conjuntos residenciales, empresas y constructoras. Visitamos, dimensionamos la
   solución y enviamos la propuesta en menos de 24 horas hábiles.
   Acción: formulario con asunto "Cotización de proyecto" + botón secundario de WhatsApp.

2. **Soporte urgente** (tarjeta destacada, borde o fondo en taelco-azul)
   ¿Tu portón no abre o la puerta automática falló? Atendemos emergencias el mismo
   día, según la disponibilidad del equipo técnico.
   Acción: WhatsApp directo con mensaje precargado: "Hola, tengo una emergencia:
   mi portón/puerta dejó de funcionar."

3. **Consulta sobre un producto**
   Compatibilidad, referencias, disponibilidad y fichas técnicas de los equipos
   de la tienda.
   Acción: formulario con asunto "Consulta sobre un producto".

4. **Técnicos e instaladores**
   Vendemos equipos a otros técnicos e instaladores. Escríbenos para conocer
   disponibilidad y condiciones.
   Acción: correo a ventas@taelcosystems.com + WhatsApp.

---

## 3. Formulario y datos de contacto

Mantener el formulario actual (con su anti-spam y su aviso de privacidad). Revisar
que el selector de asunto incluya las opciones de las tarjetas.

Columna de datos:
- WhatsApp y teléfono: +57 313 294 5368
- contacto@taelcosystems.com — Consultas generales
- ventas@taelcosystems.com — Cotizaciones y compras
- Horario: lunes a viernes de 8:00 a. m. a 6:00 p. m.; sábados de 8:00 a. m. a 12:00 m.
- Respuesta en menos de 24 horas hábiles
- Redes: Facebook e Instagram

---

## 4. Visita técnica

Eyebrow: VISITA TÉCNICA
Título: Diagnóstico en sitio, sin costo si contratas el trabajo

En Bucaramanga, Floridablanca, Girón y Piedecuesta la visita técnica tiene un
valor de **$80.000**. Si aceptas la cotización, ese valor se descuenta del total
del trabajo.

En la visita revisamos el equipo o el espacio, identificamos la falla o la
solución más adecuada, y te entregamos la cotización.

---

## 5. Cobertura (mapa esquemático)

Eyebrow: COBERTURA
Título: Dónde trabajamos

Mapa ilustrado y ESQUEMÁTICO (no geográficamente exacto, sin marcador de
dirección) del área metropolitana de Bucaramanga, con los cuatro municipios
resaltados en taelco-azul con su nombre. Ubicación relativa aproximada:
Bucaramanga al centro-norte, Girón al oeste, Floridablanca al sureste,
Piedecuesta al sur de Floridablanca. SVG propio, sin servicios externos de mapas.

Al lado, tres niveles:
- **Área metropolitana** — Instalación, mantenimiento y soporte en sitio.
- **Resto de Santander** — Proyectos empresariales e institucionales. Se evalúan
  según el alcance, porque implican viáticos.
- **Todo Colombia** — Envío de equipos. El flete se cotiza según peso, volumen y destino.

---

## 6. Preguntas frecuentes

Formato acordeón, accesible (botones con aria-expanded).

**¿Atienden emergencias?**
Sí. Cuando un portón o una puerta automática deja de funcionar, atendemos el mismo
día según la disponibilidad del equipo técnico y el tipo de emergencia. Lo más
rápido es escribirnos por WhatsApp.

**¿Cuánto cuesta la visita técnica?**
En el área metropolitana de Bucaramanga (Bucaramanga, Floridablanca, Girón y
Piedecuesta) cuesta $80.000. Si aceptas la cotización, ese valor se descuenta del
total del trabajo.

**¿Trabajan fuera del área metropolitana?**
Sí, en proyectos que por su alcance justifiquen el desplazamiento, ya que implican
viáticos. Cuéntanos de qué se trata y lo evaluamos.

**¿Cada cuánto se debe hacer mantenimiento?**
Recomendamos cada tres meses. Si el equipo tiene uso intenso, como un portón de
conjunto con alto tráfico, puede ser mensual; si el uso es bajo, cada seis meses.
La frecuencia se define en el contrato de mantenimiento.

**¿Qué formas de pago aceptan?**
Transferencia bancaria y efectivo.

**¿Venden equipos a otros técnicos?**
Sí. Escríbenos a ventas@taelcosystems.com o por WhatsApp para conocer
disponibilidad y condiciones.

**¿Envían equipos a otras ciudades?**
Sí, a todo el país. El valor del envío se cotiza aparte según peso, volumen y destino.

**¿Los equipos tienen garantía?**
Sí, garantía directa de fábrica. Consulta las condiciones en nuestra página de
garantías. (Enlazar a /garantias)

---

## 7. Opiniones

Solo si resenasUrl tiene valor.

Título: ¿Ya trabajaste con nosotros?
Texto: Tu opinión ayuda a otros clientes a decidir y a nosotros a mejorar.
Botón: Déjanos tu opinión en Google (abre resenasUrl en pestaña nueva)

---

## 8. CTA final

Banda en taelco-carbon:
Título: ¿Prefieres hablar directamente?
Botones: Escribir por WhatsApp · Llamar (tel:)
