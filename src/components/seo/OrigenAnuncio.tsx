'use client'

import { useEffect } from 'react'
import { CONTACTO, whatsappUrl } from '@/lib/contacto'
import { registrarOrigenAnuncio, vieneDeAnuncio } from '@/lib/origenAnuncio'

// Si la visita llegó desde Google Ads, los enlaces de WhatsApp llevan la referencia al final del
// mensaje. Se reescribe el enlace justo antes de abrirlo porque se generan en el servidor.
function marcarEnlaceWhatsapp(evento: MouseEvent): void {
  const enlace = (evento.target as Element | null)?.closest?.('a[href]')
  if (!(enlace instanceof HTMLAnchorElement) || !vieneDeAnuncio()) return

  const url = new URL(enlace.href)
  // Solo los enlaces al WhatsApp de TAELCO
  if (`${url.origin}${url.pathname}` !== CONTACTO.whatsapp) return

  const mensaje = url.searchParams.get('text') ?? undefined
  enlace.href = whatsappUrl(mensaje, true)
}

export default function OrigenAnuncio() {
  useEffect(() => {
    registrarOrigenAnuncio()
    // auxclick cubre el clic con la rueda (abrir en otra pestaña)
    document.addEventListener('click', marcarEnlaceWhatsapp, true)
    document.addEventListener('auxclick', marcarEnlaceWhatsapp, true)
    return () => {
      document.removeEventListener('click', marcarEnlaceWhatsapp, true)
      document.removeEventListener('auxclick', marcarEnlaceWhatsapp, true)
    }
  }, [])

  return null
}
