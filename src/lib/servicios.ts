// Servicios de TAELCO: fuente única para /servicios, /servicios/[slug], el menú, el footer, el
// sitemap y el JSON-LD. Los textos salen de docs/CONTENIDO-SERVICIOS.md, confirmado por TAELCO;
// las cifras del negocio se leen de CONTACTO para no escribirlas a mano.

import type { StaticImageData } from 'next/image'
import type { LucideIcon } from 'lucide-react'
import { Droplets, Fingerprint, Hammer, Settings, ShieldCheck, Wrench } from 'lucide-react'
import { CONTACTO } from '@/lib/contacto'
import { MARCAS } from '@/lib/marcas'

import fotoPortonBatiente from '../../public/servicios/porton-batiente-automatizado.jpg'
import fotoPortonesEdificio from '../../public/servicios/portones-edificio-parqueadero.jpg'
import fotoPanelNegro from '../../public/servicios/porton-corredizo-panel-negro.jpg'
import fotoLamasMadera from '../../public/servicios/porton-corredizo-lamas-madera.jpg'
import fotoProcesoColumnas from '../../public/servicios/proceso-1-columnas.jpg'
import fotoProcesoMontaje from '../../public/servicios/proceso-2-montaje-hoja.jpg'
import fotoProcesoInstalado from '../../public/servicios/proceso-3-porton-instalado.jpg'
import fotoOrnamentalNoche from '../../public/servicios/porton-ornamental-noche.jpg'
import fotoProcesoAutomatizado from '../../public/servicios/proceso-4-automatizado.jpg'
import fotoServicioTecnico from '../../public/hero/servicio_tecnico_porton_electrico.jpg'
import fotoControlAcceso from '../../public/hero/control_de_acceso.jpg'
import fotoMotobomba from '../../public/nosotros/motobomba.jpg'

export type FotoServicio = { src: StaticImageData; alt: string }

const { garantiaManoObraMeses } = CONTACTO
const GARANTIA_MANO_OBRA = `garantía de ${garantiaManoObraMeses} meses sobre la mano de obra`

// ── Botones de llamada a la acción ──

export type BotonServicio =
  // Sin mensaje, usa el mensajeWhatsapp del servicio
  | { tipo: 'whatsapp'; texto: string; mensaje?: string; origen: string }
  | { tipo: 'telefono'; texto: string; origen: string }
  | { tipo: 'enlace'; texto: string; href: string }
  // Formulario de /contacto con el asunto preseleccionado (debe ser uno de ASUNTOS)
  | { tipo: 'formulario'; texto: string; asunto: string }

// ── Secciones de contenido de cada página de servicio ──

export type SeccionServicio =
  | { tipo: 'lista'; titulo: string; intro?: string; items: string[]; nota?: string }
  // Lista de partes con nombre destacado: "Control de nivel: flotadores o electroniveles..."
  | { tipo: 'partes'; titulo: string; intro?: string; items: { titulo: string; texto: string }[] }
  | { tipo: 'etiquetas'; titulo: string; items: string[]; nota?: string }
  | { tipo: 'texto'; titulo: string; parrafos: string[]; enlace?: { href: string; texto: string } }
  | { tipo: 'pasos'; titulo: string; pasos: string[] }
  // Línea de tiempo con fotos ampliables (Lightbox)
  | { tipo: 'proceso-fotos'; titulo: string; pasos: { titulo: string; fotos: FotoServicio[] }[] }
  | { tipo: 'emergencia'; titulo: string; texto: string; boton: { texto: string; mensaje: string; origen: string } }
  // Condiciones del contrato de mantenimiento (componente ContratoMantenimiento)
  | { tipo: 'contrato'; variante: 'completo' | 'recuadro' }
  | { tipo: 'marcas'; titulo: string; enlace: { href: string; texto: string } }
  | { tipo: 'galeria'; titulo: string; fotos: FotoServicio[] }

// Preparado para publicar más adelante planes o precios de mantenimiento; hoy ningún servicio
// los define y las páginas no los muestran.
export type PlanServicio = {
  nombre: string
  descripcion: string
  frecuencia?: string
  precioDesde?: number // COP
}

export type Servicio = {
  slug: string
  nombre: string // título de la tarjeta y de las migas de pan
  nombreCorto: string // menú y footer
  icono: LucideIcon
  resumen: string // texto de la tarjeta en /servicios
  imagen: FotoServicio
  metaTitulo: string
  metaDescripcion: string
  titulo: string // H1 de la página
  entrada: string
  secciones: SeccionServicio[]
  preguntas?: { pregunta: string; respuesta: string }[]
  botones: BotonServicio[] // el primero es la acción principal (hero y cierre)
  mensajeWhatsapp: string
  origen: string // prefijo de data-origen para el evento whatsapp_click
  palabrasClave: string[] // cómo lo busca la gente en el buscador (src/lib/busqueda.ts)
  planes?: PlanServicio[]
}

const listaEs = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })

export const SERVICIOS: Servicio[] = [
  {
    slug: 'mantenimiento-preventivo',
    nombre: 'Mantenimiento preventivo',
    nombreCorto: 'Mantenimiento preventivo',
    icono: ShieldCheck,
    resumen: 'Revisiones programadas que evitan que el portón falle en el peor momento.',
    imagen: { src: fotoPortonesEdificio, alt: 'Acceso vehicular de un edificio con dos hojas automatizadas y balizas' },
    metaTitulo: `Mantenimiento preventivo de portones automáticos en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion:
      `Revisión, lubricación y ajuste de motores de portones, puertas automáticas y barreras. Contratos para conjuntos y empresas en ${CONTACTO.municipio} y su área metropolitana.`,
    titulo: 'Mantenimiento preventivo de portones y accesos automáticos',
    entrada:
      'Un portón automático trabaja cientos de ciclos al mes. El desgaste no avisa: se acumula en engranajes, rodamientos y ajustes hasta que el equipo se detiene, casi siempre en el momento menos conveniente. El mantenimiento preventivo detecta ese desgaste antes de que se convierta en una falla.',
    secciones: [
      {
        tipo: 'lista',
        titulo: 'Qué revisamos en cada visita',
        items: [
          'Motor, reductor y engranajes: ruidos, temperatura y desgaste',
          'Lubricación de piezas móviles: cremallera, rieles, bisagras y rodamientos',
          'Finales de carrera: que el portón abra y cierre en la posición correcta',
          'Fotoceldas y dispositivos de seguridad: que detengan y reviertan el movimiento ante un obstáculo',
          'Fuerza y velocidad del motor, calibradas según el peso de la hoja',
          'Tarjeta de control, conexiones y protecciones eléctricas',
          'Estructura: ruedas, guías, soldaduras y alineación de la hoja',
          'Controles remotos y dispositivos de apertura',
          'Batería de respaldo, cuando el equipo la tiene',
        ],
      },
      {
        tipo: 'etiquetas',
        titulo: 'Equipos que atendemos',
        items: [
          'Portones corredizos, batientes y seccionados',
          'Puertas automáticas de vidrio',
          'Cortinas enrollables',
          'Barreras vehiculares',
          'Torniquetes y equipos de control de acceso',
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Frecuencia recomendada',
        parrafos: ['Cada tres meses. Mensual para equipos de alto tráfico, como el portón de un conjunto; semestral para uso bajo.'],
      },
      {
        tipo: 'texto',
        titulo: 'Qué recibes',
        parrafos: [
          'Orden de trabajo firmada con lo revisado, las observaciones y las sugerencias. Si encontramos piezas desgastadas, te decimos cuáles y te enviamos la cotización.',
        ],
      },
      { tipo: 'contrato', variante: 'completo' },
      {
        tipo: 'texto',
        titulo: 'Equipos de cualquier marca',
        parrafos: ['Atendemos equipos de cualquier marca, instalados por nosotros o por otros.'],
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Solicitar mantenimiento preventivo',
        origen: 'servicio_mantenimiento_preventivo_cta',
      },
      { tipo: 'formulario', texto: 'Propuesta para mi conjunto o empresa', asunto: 'Contrato de mantenimiento' },
    ],
    mensajeWhatsapp: 'Hola, quiero solicitar mantenimiento preventivo para mi portón.',
    origen: 'servicio_mantenimiento_preventivo',
    palabrasClave: ['revisión', 'lubricación', 'contrato', 'conjunto residencial', 'portón', 'motor', 'barrera', 'puerta automática'],
  },
  {
    slug: 'reparacion-de-portones',
    nombre: 'Reparación y mantenimiento correctivo',
    nombreCorto: 'Reparación de portones',
    icono: Wrench,
    resumen: 'Diagnóstico y reparación cuando el equipo ya falló. Emergencias el mismo día según disponibilidad.',
    imagen: { src: fotoServicioTecnico, alt: 'Tarjeta de control de un motor de portón corredizo abierta para diagnóstico, junto a un control remoto' },
    metaTitulo: `Reparación de portones automáticos y mantenimiento correctivo en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion:
      '¿Tu portón no abre o se detiene a mitad de camino? Diagnóstico y reparación de motores, puertas automáticas y barreras. Emergencias el mismo día según disponibilidad.',
    titulo: 'Reparación y mantenimiento correctivo',
    entrada:
      'Cuando un portón deja de funcionar, el problema no es solo técnico: un conjunto sin acceso vehicular o una bodega que no cierra no pueden esperar. Diagnosticamos la causa, te decimos qué hay que cambiar y lo reparamos.',
    secciones: [
      {
        tipo: 'lista',
        titulo: 'Fallas que atendemos',
        items: [
          'El portón no abre, no cierra o se detiene a mitad de recorrido',
          'El motor zumba pero no mueve la hoja',
          'Los controles remotos dejaron de funcionar',
          'El portón se devuelve solo o no detecta obstáculos',
          'Ruidos, golpes o movimiento brusco',
          'Daños por descargas eléctricas o variaciones de voltaje',
          'Hoja descuadrada, ruedas o rieles dañados',
        ],
      },
      {
        tipo: 'pasos',
        titulo: 'Cómo atendemos una falla',
        pasos: [
          'Nos escribes por WhatsApp con una foto o un video corto del problema',
          'Visita técnica y diagnóstico en sitio',
          'Cotización de repuestos y mano de obra',
          'Reparación y pruebas de funcionamiento',
          'Orden de trabajo firmada',
        ],
      },
      {
        tipo: 'emergencia',
        titulo: 'Emergencias',
        texto: 'Atendemos emergencias el mismo día, según la disponibilidad del equipo técnico y el tipo de emergencia.',
        boton: {
          texto: 'Reportar una emergencia',
          mensaje: 'Hola, tengo una emergencia: mi portón/puerta dejó de funcionar.',
          origen: 'servicio_reparacion_de_portones_emergencia',
        },
      },
      { tipo: 'contrato', variante: 'recuadro' },
      {
        tipo: 'texto',
        titulo: 'Garantía',
        parrafos: [
          `Las reparaciones tienen ${GARANTIA_MANO_OBRA}. Reparamos equipos de cualquier marca, instalados por nosotros o por otros.`,
        ],
        enlace: { href: '/garantias', texto: 'Ver la política de garantías' },
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Reportar una falla',
        origen: 'servicio_reparacion_de_portones_cta',
      },
      { tipo: 'telefono', texto: 'Llamar', origen: 'servicio_reparacion_de_portones_llamar' },
    ],
    mensajeWhatsapp: 'Hola, mi portón tiene una falla y necesito una reparación.',
    origen: 'servicio_reparacion_de_portones',
    palabrasClave: ['arreglo', 'daño', 'falla', 'no abre', 'no cierra', 'emergencia', 'técnico', 'portón', 'motor', 'tarjeta'],
  },
  {
    slug: 'instalacion-de-portones-automaticos',
    nombre: 'Instalación de automatización',
    nombreCorto: 'Instalación de motores',
    icono: Settings,
    resumen: 'Motores para portones corredizos, batientes y seccionados, puertas de vidrio, cortinas y barreras.',
    imagen: { src: fotoPortonBatiente, alt: 'Portón batiente ornamental con dos motores de brazo instalados' },
    metaTitulo: `Instalación de motores para portones y puertas automáticas en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion: `Instalación de motores para portones corredizos, batientes y seccionados, puertas de vidrio, cortinas y barreras vehiculares. Equipos ${listaEs.format(MARCAS.map((marca) => marca.nombre))}.`,
    titulo: 'Instalación de automatización de accesos',
    entrada:
      'Un motor bien elegido y mal instalado falla antes de tiempo. Dimensionamos el equipo según el peso, el tamaño y el uso del portón, y lo instalamos siguiendo las especificaciones del fabricante para conservar la garantía de fábrica.',
    secciones: [
      {
        tipo: 'lista',
        titulo: 'Qué instalamos',
        items: [
          'Motores para portones corredizos',
          'Motores para portones batientes',
          'Motores para portones seccionados',
          'Puertas automáticas de vidrio',
          'Cortinas enrollables',
          'Barreras vehiculares',
        ],
      },
      {
        tipo: 'lista',
        titulo: 'Qué incluye la instalación',
        items: [
          'Visita y dimensionamiento',
          'Montaje del motor y sus accesorios',
          'Cableado y protecciones',
          'Programación de finales de carrera, fuerza y controles',
          'Pruebas de seguridad con fotoceldas',
          'Explicación de uso al cliente',
          'Orden de trabajo firmada',
          `${GARANTIA_MANO_OBRA.charAt(0).toUpperCase()}${GARANTIA_MANO_OBRA.slice(1)}, además de la garantía de fábrica del equipo`,
        ],
      },
      {
        tipo: 'marcas',
        titulo: 'Equipos con respaldo de fábrica',
        enlace: { href: '/categoria/acceso-vehicular', texto: 'Ver motores en la tienda' },
      },
      {
        tipo: 'galeria',
        titulo: 'Galería',
        fotos: [{ src: fotoLamasMadera, alt: 'Portón corredizo con lamas tipo madera y lámina perforada' }],
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Cotizar instalación',
        origen: 'servicio_instalacion_de_portones_automaticos_cta',
      },
      { tipo: 'enlace', texto: 'Ver motores en la tienda', href: '/categoria/acceso-vehicular' },
    ],
    mensajeWhatsapp: 'Hola, quiero cotizar la instalación de un motor para mi portón.',
    origen: 'servicio_instalacion_de_portones_automaticos',
    palabrasClave: ['motor', 'motor corredizo', 'motor batiente', 'automatizar', 'puerta de vidrio', 'cortina', 'barrera', 'talanquera', 'control remoto', 'portón eléctrico'],
  },
  {
    slug: 'fabricacion-de-portones',
    nombre: 'Fabricación de portones',
    nombreCorto: 'Fabricación de portones',
    icono: Hammer,
    resumen: 'Portones a la medida, listos para automatizar.',
    imagen: { src: fotoPanelNegro, alt: 'Portón corredizo residencial en panel negro con puerta peatonal' },
    metaTitulo: `Fabricación de portones a la medida en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion:
      'Diseño, fabricación e instalación de portones corredizos, batientes y seccionados a la medida, listos para automatizar.',
    titulo: 'Fabricación de portones a la medida',
    entrada:
      'Fabricamos el portón pensando desde el inicio en el motor que lo va a mover. Así el peso, las guías y los puntos de anclaje quedan listos para automatizar, sin adaptaciones posteriores.',
    secciones: [
      {
        tipo: 'etiquetas',
        titulo: 'Qué fabricamos',
        items: ['Portones corredizos', 'Portones batientes', 'Portones seccionados', 'Adecuación y reparación de estructuras existentes'],
        nota: 'Diseños desde líneas modernas (lamas horizontales, paneles cerrados) hasta portones ornamentales.',
      },
      {
        tipo: 'lista',
        titulo: 'Materiales y acabados',
        items: [
          'Estructura en tubería estructural, dimensionada para el peso de la hoja y el motor.',
          'Acabado en pintura epóxica, o pintura electrostática cuando el proyecto lo requiere.',
          'Revestimientos según el diseño: paneles tipo madera, lámina perforada o reja.',
        ],
      },
      {
        tipo: 'proceso-fotos',
        titulo: 'Proceso',
        pasos: [
          { titulo: 'Visita y medición', fotos: [] },
          { titulo: 'Propuesta de diseño y cotización', fotos: [] },
          {
            titulo: 'Obra civil cuando se necesita: columnas y bases',
            fotos: [{ src: fotoProcesoColumnas, alt: 'Columnas del portón en construcción con formaleta' }],
          },
          {
            titulo: 'Fabricación y montaje de las hojas',
            fotos: [
              { src: fotoProcesoMontaje, alt: 'Montaje de la primera hoja del portón' },
              { src: fotoProcesoInstalado, alt: 'Portón completo instalado, antes de automatizar' },
            ],
          },
          {
            titulo: 'Automatización con motor y accesorios',
            fotos: [{ src: fotoProcesoAutomatizado, alt: 'El mismo portón con motores y columnas enchapadas' }],
          },
          { titulo: `Entrega con orden de trabajo firmada y ${GARANTIA_MANO_OBRA}`, fotos: [] },
        ],
      },
      {
        tipo: 'galeria',
        titulo: 'Galería',
        fotos: [
          { src: fotoLamasMadera, alt: 'Portón corredizo con lamas tipo madera y lámina perforada' },
          { src: fotoOrnamentalNoche, alt: 'Portón ornamental terminado, de noche e iluminado' },
        ],
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Cotizar un portón',
        origen: 'servicio_fabricacion_de_portones_cta',
      },
    ],
    mensajeWhatsapp: 'Hola, quiero cotizar la fabricación de un portón a la medida.',
    origen: 'servicio_fabricacion_de_portones',
    palabrasClave: ['portón', 'puerta', 'reja', 'ornamentación', 'metálico', 'a la medida', 'soldadura', 'corredizo', 'batiente'],
  },
  {
    slug: 'control-de-acceso',
    nombre: 'Control de acceso y seguridad electrónica',
    nombreCorto: 'Control de acceso',
    icono: Fingerprint,
    resumen: 'Biometría, lectores RFID, torniquetes, cámaras y alarmas contra incendio.',
    imagen: { src: fotoControlAcceso, alt: 'Torniquetes de control de acceso con validación de tarjeta' },
    metaTitulo: `Instalación de control de acceso biométrico y seguridad electrónica en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion:
      'Instalación e integración de reconocimiento facial, lectores de huella y RFID, torniquetes y cámaras de seguridad, y mantenimiento de sistemas de alarma contra incendio para empresas, locales y conjuntos.',
    titulo: 'Control de acceso y seguridad electrónica',
    entrada:
      'Controlar quién entra, a qué hora y por dónde. Instalamos e integramos equipos de identificación biométrica, lectores de tarjeta, torniquetes y cámaras, y los conectamos con el portón o la puerta que protegen.',
    secciones: [
      {
        tipo: 'lista',
        titulo: 'Qué instalamos',
        items: [
          'Terminales de reconocimiento facial y huella',
          'Lectores RFID y de tarjeta',
          'Paneles de control de acceso',
          'Torniquetes y puertas peatonales automáticas',
          'Cámaras de seguridad',
        ],
      },
      {
        tipo: 'lista',
        titulo: 'Sistemas de alarma contra incendio',
        intro: 'Mantenimiento preventivo y correctivo de sistemas convencionales de detección y alarma:',
        items: [
          'Paneles de control de alarma: limpieza electrónica, diagnóstico de la tarjeta, ajuste de borneras y prueba de las baterías de respaldo',
          'Detectores de humo: desmontaje y limpieza de la cámara óptica',
          'Estaciones manuales: revisión y corrección de falsos contactos',
          'Sirenas y luces estroboscópicas',
          'Pruebas con humo sintético en aerosol y verificación del nivel sonoro',
        ],
        nota: 'Si las sirenas se activan sin motivo, casi siempre hay un detector sucio o un falso contacto en el circuito. Lo encontramos, lo corregimos y te dejamos documentado qué zona cubre cada circuito.',
      },
      {
        tipo: 'texto',
        titulo: 'Integración con software',
        parrafos: [
          'Desarrollamos software propio que se conecta con lectores biométricos para gestionar usuarios y registros de acceso.',
        ],
        enlace: { href: '/nosotros#tecnologia', texto: 'Conoce nuestra tecnología propia' },
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Cotizar un sistema de control de acceso',
        origen: 'servicio_control_de_acceso_cta',
      },
      { tipo: 'enlace', texto: 'Ver equipos', href: '/categoria/control-acceso' },
    ],
    mensajeWhatsapp: 'Hola, quiero cotizar un sistema de control de acceso.',
    origen: 'servicio_control_de_acceso',
    palabrasClave: ['biométrico', 'biometría', 'huella', 'facial', 'cámaras', 'CCTV', 'alarma', 'incendio', 'torniquete', 'RFID', 'tarjeta', 'ZKTeco'],
  },
  {
    slug: 'motobombas-y-tableros-electricos',
    nombre: 'Motobombas y tableros eléctricos',
    nombreCorto: 'Motobombas y tableros eléctricos',
    icono: Droplets,
    resumen:
      'Mantenimiento de motobombas y equipos de presión, y tableros eléctricos armados desde cero para que las bombas funcionen solas.',
    imagen: { src: fotoMotobomba, alt: 'Motobomba con tanque de presión y manómetro durante un mantenimiento' },
    metaTitulo: `Mantenimiento de motobombas y tableros eléctricos en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion:
      'Mantenimiento de motobombas centrífugas, periféricas y contra incendio, y equipos de presión. Armado de tableros eléctricos desde cero e instalación para el funcionamiento automático de las bombas.',
    titulo: 'Motobombas y tableros eléctricos',
    entrada:
      'Cuando la bomba falla, el edificio se queda sin agua. Mantenemos los equipos de bombeo y armamos los tableros que los controlan, para que las bombas enciendan, se apaguen y se turnen solas, sin que nadie tenga que estar pendiente.',
    secciones: [
      {
        tipo: 'lista',
        titulo: 'Equipos que atendemos',
        items: [
          'Motobombas centrífugas',
          'Motobombas periféricas',
          'Equipos de presión para edificios y conjuntos residenciales',
          'Motobombas de la red contra incendio',
          'Tableros eléctricos de control y fuerza',
        ],
      },
      {
        tipo: 'lista',
        titulo: 'Mantenimiento de motobombas',
        intro: 'Preventivo y correctivo. En cada visita revisamos:',
        items: [
          'Voltaje y consumo de corriente del motor',
          'Rodamientos, sello mecánico, ruidos y vibraciones',
          'Presiones de arranque y parada del equipo de presión',
          'Funcionamiento del control de nivel',
          'Conexiones eléctricas, ajuste de bornes y protecciones',
          'Funcionamiento automático y alternancia entre bombas',
        ],
      },
      {
        tipo: 'partes',
        titulo: 'Tableros eléctricos armados desde cero',
        intro:
          'Diseñamos y armamos el tablero según la potencia y el número de bombas, y lo instalamos completo en sitio:',
        items: [
          { titulo: 'Arranque y protección', texto: 'contactores, relés térmicos y breakers que protegen el motor.' },
          { titulo: 'Control de nivel', texto: 'flotadores o electroniveles que encienden y apagan la bomba sola.' },
          { titulo: 'Alternancia de bombas', texto: 'dos bombas que trabajan por turnos, y una respalda a la otra si falla.' },
          { titulo: 'Variador de frecuencia', texto: 'presión constante y menor consumo de energía.' },
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Instalación para funcionamiento automático',
        parrafos: [
          `Conexiones eléctricas, montaje del tablero, instalación del control de nivel, pruebas de funcionamiento automático y puesta en marcha. Al terminar entregamos la orden de trabajo firmada. La instalación y las reparaciones tienen ${GARANTIA_MANO_OBRA}.`,
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Para empresas',
        parrafos: [
          'Trabajamos en subestaciones eléctricas, zonas francas y centros comerciales, donde la seguridad y la documentación no son opcionales. También atendemos el mantenimiento eléctrico de sedes, bodegas y locales comerciales.',
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Cobertura',
        parrafos: [`Área metropolitana de ${CONTACTO.municipio}. Proyectos en el resto de ${CONTACTO.departamento} según su alcance.`],
      },
    ],
    preguntas: [
      {
        pregunta: '¿Cada cuánto se hace mantenimiento a una motobomba?',
        respuesta: 'Depende de las horas de trabajo del equipo. En la visita técnica revisamos el estado y te recomendamos la frecuencia.',
      },
      {
        pregunta: '¿Pueden automatizar una bomba que hoy se enciende a mano?',
        respuesta: 'Sí. Armamos el tablero con control de nivel para que la bomba encienda y se apague sola.',
      },
      {
        pregunta: '¿Atienden bombas de cualquier marca?',
        respuesta: 'Sí, instaladas por nosotros o por otros.',
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Solicitar mantenimiento de motobombas',
        origen: 'servicio_motobombas_y_tableros_electricos_cta',
      },
      {
        tipo: 'whatsapp',
        texto: 'Cotizar un tablero eléctrico',
        mensaje: 'Hola, quiero cotizar un tablero eléctrico para mis motobombas.',
        origen: 'servicio_motobombas_y_tableros_electricos_tablero',
      },
      { tipo: 'formulario', texto: 'Propuesta para mi empresa', asunto: 'Cotización de proyecto' },
    ],
    mensajeWhatsapp: 'Hola, quiero solicitar mantenimiento para mis motobombas.',
    origen: 'servicio_motobombas_y_tableros_electricos',
    palabrasClave: ['bomba', 'presión', 'agua', 'tablero', 'eléctrico', 'tanque', 'equipo de presión'],
  },
]

export const SLUGS_SERVICIOS = SERVICIOS.map((servicio) => servicio.slug)

// Los slugs de servicio se guardan en projects.services y service_photos.service_slug; la base
// no los restringe, así que se validan aquí antes de escribir
export function esSlugServicio(slug: unknown): slug is string {
  return typeof slug === 'string' && SLUGS_SERVICIOS.includes(slug)
}

export function getServicio(slug: string): Servicio | undefined {
  return SERVICIOS.find((servicio) => servicio.slug === slug)
}

// Lo que necesitan el menú y el footer, sin el contenido de cada página (el Navbar es de cliente)
export type ServicioMenu = Pick<Servicio, 'slug' | 'nombreCorto'>
export const SERVICIOS_MENU: ServicioMenu[] = SERVICIOS.map(({ slug, nombreCorto }) => ({ slug, nombreCorto }))

// /contacto?asunto=...#formulario preselecciona el asunto del formulario
export function hrefFormularioContacto(asunto: string): string {
  return `/contacto?asunto=${encodeURIComponent(asunto)}#formulario`
}
