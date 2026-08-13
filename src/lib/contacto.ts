export const CONTACTO = {
  telefono: '+57 313 294 5368',
  telefonoRaw: '573132945368',
  whatsapp: 'https://wa.me/573132945368',
  facebook: 'https://www.facebook.com/portoneselectricostaelco/',
  instagram: 'https://www.instagram.com/portoneselectricostaelco',
  // TODO: reemplazar por el correo corporativo definitivo de TAELCO
  correo: 'taelcosystems.sas@gmail.com',
  ciudad: 'Bucaramanga, Santander',
  pais: 'Colombia',
}

export function whatsappUrl(mensaje?: string): string {
  if (!mensaje) return CONTACTO.whatsapp
  return `${CONTACTO.whatsapp}?text=${encodeURIComponent(mensaje)}`
}
