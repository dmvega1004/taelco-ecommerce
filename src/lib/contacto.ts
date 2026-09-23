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
  municipio: MUNICIPIO,
  departamento: DEPARTAMENTO,
  ciudad: `${MUNICIPIO}, ${DEPARTAMENTO}`,
  pais: 'Colombia',
  paisCodigo: 'CO',
  areaServida: ['Bucaramanga', 'Floridablanca', 'Piedecuesta', 'Girón'],
  // Días en inglés porque son los valores de schema.org/DayOfWeek
  horario: [
    { dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '08:00', cierra: '18:00' },
    { dias: ['Saturday'], abre: '08:00', cierra: '12:00' },
  ],
  especialidades: [
    'Automatización de portones',
    'Control de acceso biométrico',
    'Torniquetes',
    'Barreras vehiculares',
  ],
}

export function whatsappUrl(mensaje?: string): string {
  if (!mensaje) return CONTACTO.whatsapp
  return `${CONTACTO.whatsapp}?text=${encodeURIComponent(mensaje)}`
}
