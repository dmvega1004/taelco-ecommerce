// Servicios de TAELCO: fuente única para /servicios, /servicios/[slug], el menú, el footer, el
// sitemap y el JSON-LD. Los textos salen de docs/CONTENIDO-SERVICIOS.md, confirmado por TAELCO;
// las cifras del negocio se leen de CONTACTO para no escribirlas a mano.

import type { StaticImageData } from 'next/image'
import type { LucideIcon } from 'lucide-react'
import { Building2, Fingerprint, Hammer, Settings, ShieldCheck, Wrench } from 'lucide-react'
import { CONTACTO } from '@/lib/contacto'
import { MARCAS } from '@/lib/marcas'
import type { Sector, WorkType } from '@/lib/proyectos'

import fotoPortonBatiente from '../../public/servicios/porton-batiente-automatizado.jpg'
import fotoPortonesEdificio from '../../public/servicios/portones-edificio-parqueadero.jpg'
import fotoPanelNegro from '../../public/servicios/porton-corredizo-panel-negro.jpg'
import fotoLamasMadera from '../../public/servicios/porton-corredizo-lamas-madera.jpg'
import fotoProcesoColumnas from '../../public/servicios/proceso-1-columnas.jpg'
import fotoProcesoMontaje from '../../public/servicios/proceso-2-montaje-hoja.jpg'
import fotoProcesoInstalado from '../../public/servicios/proceso-3-porton-instalado.jpg'
import fotoOrnamentalNoche from '../../public/servicios/porton-ornamental-noche.jpg'
// proceso-4-automatizado.jpg aún no está en public/servicios: se usa esta foto de /nosotros
import fotoBrazoElectromecanico from '../../public/nosotros/brazo-electromecanico.jpg'
import fotoServicioTecnico from '../../public/hero/servicio_tecnico_porton_electrico.jpg'
import fotoControlAcceso from '../../public/hero/control_de_acceso.jpg'
import fotoTableroElectrico from '../../public/nosotros/tablero-electrico.jpg'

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
  | { tipo: 'lista'; titulo: string; items: string[] }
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

// Proyectos del portafolio que se muestran como relacionados. Un proyecto cumple si coincide
// con los tipos y sectores indicados, o con alguna marca o palabra clave de sus equipos.
export type FiltroProyectos = {
  tiposTrabajo?: WorkType[]
  sectores?: Sector[]
  marcas?: string[] // slugs de MARCAS, como en projects.brands
  equiposIncluyen?: string[] // palabras buscadas en projects.equipment
}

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
  proyectosRelacionados: FiltroProyectos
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
    proyectosRelacionados: { tiposTrabajo: ['mantenimiento'] },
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
    proyectosRelacionados: { tiposTrabajo: ['reparacion'] },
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
    proyectosRelacionados: { tiposTrabajo: ['instalacion', 'adecuacion'] },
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
            fotos: [{ src: fotoBrazoElectromecanico, alt: 'Motor de brazo electromecánico instalado en la hoja de un portón batiente' }],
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
    proyectosRelacionados: { tiposTrabajo: ['fabricacion'] },
  },
  {
    slug: 'control-de-acceso',
    nombre: 'Control de acceso y seguridad electrónica',
    nombreCorto: 'Control de acceso',
    icono: Fingerprint,
    resumen: 'Biometría, lectores RFID, torniquetes y cámaras.',
    imagen: { src: fotoControlAcceso, alt: 'Torniquetes de control de acceso con validación de tarjeta' },
    metaTitulo: `Instalación de control de acceso biométrico y seguridad electrónica en ${CONTACTO.municipio} | TAELCO`,
    metaDescripcion:
      'Instalación e integración de reconocimiento facial, lectores de huella y RFID, torniquetes y cámaras de seguridad para empresas y conjuntos.',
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
    proyectosRelacionados: {
      marcas: ['zkteco'],
      equiposIncluyen: ['control de acceso', 'biométric', 'biometr', 'cámara', 'camara'],
    },
  },
  {
    slug: 'mantenimiento-electromecanico',
    nombre: 'Mantenimiento electromecánico para empresas',
    nombreCorto: 'Mantenimiento electromecánico',
    icono: Building2,
    resumen: 'Puertas, portones, tableros eléctricos y motobombas en sedes y bodegas.',
    imagen: { src: fotoTableroElectrico, alt: 'Limpieza de un tablero eléctrico durante un mantenimiento' },
    metaTitulo: `Mantenimiento electromecánico para empresas en ${CONTACTO.departamento} | TAELCO`,
    metaDescripcion:
      'Mantenimiento preventivo y correctivo de puertas automáticas, portones, tableros eléctricos y sistemas de motobombas en sedes, bodegas y centros comerciales.',
    titulo: 'Mantenimiento electromecánico para empresas',
    entrada:
      'Trabajamos en subestaciones eléctricas, zonas francas y centros comerciales, donde la seguridad y la documentación no son opcionales. Llevamos esa disciplina a cada sede, bodega o local que atendemos.',
    secciones: [
      {
        tipo: 'lista',
        titulo: 'Qué atendemos',
        items: [
          'Puertas automáticas y portones de sedes y bodegas',
          'Tableros eléctricos',
          'Sistemas de motobombas',
          'Mantenimiento eléctrico y locativo en locales comerciales',
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Cobertura',
        parrafos: [`Área metropolitana de ${CONTACTO.municipio}. Proyectos en el resto de ${CONTACTO.departamento} según su alcance.`],
      },
    ],
    botones: [
      {
        tipo: 'whatsapp',
        texto: 'Solicitar propuesta para mi empresa',
        origen: 'servicio_mantenimiento_electromecanico_cta',
      },
      { tipo: 'formulario', texto: 'Formulario de cotización empresarial', asunto: 'Cotización de proyecto' },
    ],
    mensajeWhatsapp: 'Hola, quiero una propuesta de mantenimiento electromecánico para mi empresa.',
    origen: 'servicio_mantenimiento_electromecanico',
    proyectosRelacionados: { tiposTrabajo: ['mantenimiento'], sectores: ['industria', 'comercio', 'institucion'] },
  },
]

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
