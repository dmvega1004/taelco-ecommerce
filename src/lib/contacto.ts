import { REF_ANUNCIO } from '@/lib/origenAnuncio'

const MUNICIPIO = 'Bucaramanga'
const DEPARTAMENTO = 'Santander'

export const CONTACTO = {
  nombre: 'TAELCO',
  nombreAlterno: 'TAELCO Systems',
  descripcion:
    'Empresa de automatización de accesos, control de acceso y seguridad electrónica en Bucaramanga, Colombia.',
  telefono: '+57 313 294 5368',
  telefonoRaw: '573132945368',
  whatsapp: 'https://wa.me/573132945368',
  facebook: 'https://www.facebook.com/portoneselectricostaelco/',
  instagram: 'https://www.instagram.com/portoneselectricostaelco',
  correo: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'taelcosystems.sas@gmail.com',
  correoVentas: 'ventas@taelcosystems.com',
  municipio: MUNICIPIO,
  departamento: DEPARTAMENTO,
  ciudad: `${MUNICIPIO}, ${DEPARTAMENTO}`,
  pais: 'Colombia',
  paisCodigo: 'CO',
  areaServida: ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta'],
  // Días en inglés porque son los valores de schema.org/DayOfWeek
  horario: [
    { dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '08:00', cierra: '18:00' },
    { dias: ['Saturday'], abre: '08:00', cierra: '12:00' },
  ],
  // Valor en COP de la visita técnica en el área servida; se descuenta si se acepta la cotización
  visitaTecnicaValor: 80000,
  tiempoRespuesta: '24 horas hábiles',
  // Garantía de TAELCO sobre la mano de obra de instalaciones y reparaciones (aparte de la de fábrica)
  garantiaManoObraMeses: 3,
  // Condiciones del contrato de mantenimiento para conjuntos y empresas
  contratoMantenimiento: {
    visitasEmergenciaIncluidas: 2, // sin costo de mano de obra durante la vigencia del contrato
    horasHabilesRespuesta: 12, // plazo máximo para que el técnico llegue al sitio desde el reporte
  },
  formasPago: ['Transferencia bancaria', 'Efectivo'],
  // Enlace "Solicitar opiniones" del perfil de Google; vacío oculta la sección de reseñas
  resenasUrl: 'https://g.page/r/CTURFIYP7ig4EBM/review',
  especialidades: [
    'Automatización de portones',
    'Control de acceso biométrico',
    'Torniquetes',
    'Barreras vehiculares',
  ],
}

// Con refAnuncio agrega REF_ANUNCIO al final del mensaje. Los enlaces se generan en el servidor, donde no
// se sabe si la visita vino de un anuncio, así que OrigenAnuncio lo aplica en el navegador al hacer clic.
export function whatsappUrl(mensaje?: string, refAnuncio = false): string {
  const texto = refAnuncio && !mensaje?.endsWith(REF_ANUNCIO) ? `${mensaje ?? ''}${REF_ANUNCIO}`.trim() : mensaje
  if (!texto) return CONTACTO.whatsapp
  return `${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`
}

const DIAS_ES: Record<string, { singular: string; plural: string }> = {
  Monday: { singular: 'lunes', plural: 'lunes' },
  Tuesday: { singular: 'martes', plural: 'martes' },
  Wednesday: { singular: 'miércoles', plural: 'miércoles' },
  Thursday: { singular: 'jueves', plural: 'jueves' },
  Friday: { singular: 'viernes', plural: 'viernes' },
  Saturday: { singular: 'sábado', plural: 'sábados' },
  Sunday: { singular: 'domingo', plural: 'domingos' },
}

// '08:00' → '8:00 a. m.', '18:00' → '6:00 p. m.', '12:00' → '12:00 m.'
function horaLegible(hora: string): string {
  const [h, m] = hora.split(':').map(Number)
  const minutos = String(m).padStart(2, '0')
  if (h === 12 && m === 0) return '12:00 m.'
  const sufijo = h < 12 ? 'a. m.' : 'p. m.'
  return `${h % 12 === 0 ? 12 : h % 12}:${minutos} ${sufijo}`
}

// Horario de CONTACTO en español, una frase por franja:
// "Lunes a viernes de 8:00 a. m. a 6:00 p. m."
export function horarioLegible(): string[] {
  return CONTACTO.horario.map(({ dias, abre, cierra }) => {
    const primero = DIAS_ES[dias[0]]
    const ultimo = DIAS_ES[dias[dias.length - 1]]
    const texto = dias.length === 1 ? primero.plural : `${primero.singular} a ${ultimo.singular}`
    return `${texto.charAt(0).toUpperCase()}${texto.slice(1)} de ${horaLegible(abre)} a ${horaLegible(cierra)}`
  })
}

const NUMEROS_EN_LETRAS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce']

// 2 → "dos" (femenino: "una visita"). Fuera de 0–12 devuelve la cifra.
export function enLetras(numero: number): string {
  return NUMEROS_EN_LETRAS[numero] ?? String(numero)
}
