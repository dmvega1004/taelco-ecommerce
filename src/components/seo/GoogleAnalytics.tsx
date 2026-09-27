'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { CONSENTIMIENTO_OTORGADO, GA_ID, desactivarGA, esRutaSinAnalitica, track } from '@/lib/analytics'
import { useConsentimiento } from '@/hooks/useConsentimiento'

// Consent Mode v2: todo arranca en "denied" y pasa a "granted" cuando el visitante acepta la analítica
// y la publicidad (medición de conversiones de Google Ads). El script se inyecta después de que acepta.
// url_passthrough conserva el identificador del anuncio entre páginas y ads_data_redaction lo oculta
// si luego se revoca el consentimiento sin recargar.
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
gtag('consent', 'update', ${JSON.stringify(CONSENTIMIENTO_OTORGADO)});
gtag('set', 'url_passthrough', true);
gtag('set', 'ads_data_redaction', true);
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

  // GA ya cargado deja de enviar datos si el visitante navega al panel sin recargar o retira su
  // consentimiento; se recalcula en cada cambio de ruta para que navegar no lo reactive
  useEffect(() => {
    desactivarGA(esRutaSinAnalitica(ruta) || consentimiento !== 'aceptado')
  }, [ruta, consentimiento])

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
