'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { GA_ID, esRutaSinAnalitica, track } from '@/lib/analytics'
import { useConsentimiento } from '@/hooks/useConsentimiento'

// Consent Mode v2: todo arranca en "denied" y solo analytics_storage pasa a "granted" porque el aviso
// pide autorización únicamente para analítica. El script se inyecta después de que el visitante acepta.
function scriptInicial(gaId: string): string {
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied'
});
gtag('consent', 'update', { analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaId)});
`
}

// Enlaces que se registran con un clic, estén en componentes de servidor o de cliente.
// El parámetro "origen" sale del data-origen más cercano al enlace.
function registrarClic(evento: MouseEvent): void {
  const enlace = (evento.target as Element | null)?.closest?.('a[href]')
  if (!(enlace instanceof HTMLAnchorElement)) return

  const origen = enlace.closest<HTMLElement>('[data-origen]')?.dataset.origen ?? 'sin_origen'

  if (enlace.protocol === 'tel:') {
    track('phone_click', { origen })
    return
  }

  const host = enlace.hostname.replace(/^www\./, '')
  if (host === 'wa.me' || host === 'api.whatsapp.com') {
    track('whatsapp_click', { origen })
  }
}

export default function GoogleAnalytics() {
  const ruta = usePathname()
  const consentimiento = useConsentimiento()

  // Si el visitante navega del sitio al panel sin recargar, GA ya cargado deja de enviar datos
  useEffect(() => {
    if (!GA_ID) return
    ;(window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = esRutaSinAnalitica(ruta)
  }, [ruta])

  useEffect(() => {
    if (!GA_ID) return
    document.addEventListener('click', registrarClic, true)
    return () => document.removeEventListener('click', registrarClic, true)
  }, [])

  if (!GA_ID || consentimiento !== 'aceptado' || esRutaSinAnalitica(ruta)) return null

  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {scriptInicial(GA_ID)}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
    </>
  )
}
