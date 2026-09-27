'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Cookie } from 'lucide-react'
import { EVENTO_ABRIR_AVISO, GA_ID, guardarConsentimiento, type Consentimiento } from '@/lib/analytics'
import { useConsentimiento } from '@/hooks/useConsentimiento'

// Mismo estilo para ambos botones: aceptar no debe destacar sobre rechazar
const BOTON =
  'flex-1 sm:flex-none sm:w-28 rounded-lg border border-slate-400 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-taelco-carbon focus:outline-none focus-visible:ring-2 focus-visible:ring-taelco-cian focus-visible:ring-offset-2 focus-visible:ring-offset-taelco-carbon'

// Franja inferior para autorizar las cookies de analítica y publicidad. Deja libre la esquina derecha
// donde flota el botón de WhatsApp.
export default function CookieConsent() {
  const consentimiento = useConsentimiento()
  const [reabierto, setReabierto] = useState(false)
  const avisoRef = useRef<HTMLDivElement>(null)

  // "Configurar cookies" del footer vuelve a mostrar el aviso y lleva el foco a él
  useEffect(() => {
    const abrir = () => setReabierto(true)
    window.addEventListener(EVENTO_ABRIR_AVISO, abrir)
    return () => window.removeEventListener(EVENTO_ABRIR_AVISO, abrir)
  }, [])

  useEffect(() => {
    if (reabierto) avisoRef.current?.focus()
  }, [reabierto])

  // Sin GA configurado no hay cookies de analítica que autorizar
  if (!GA_ID) return null
  // undefined: aún no se ha leído la preferencia guardada (render del servidor e hidratación)
  if (consentimiento === undefined || (consentimiento !== null && !reabierto)) return null

  const elegir = (valor: Consentimiento) => {
    guardarConsentimiento(valor)
    setReabierto(false)
  }

  return (
    <div
      ref={avisoRef}
      role="region"
      aria-label="Aviso de cookies"
      tabIndex={-1}
      className="fixed bottom-4 left-4 right-24 z-40 rounded-xl border border-slate-700 bg-taelco-carbon p-4 text-slate-300 shadow-2xl outline-none sm:bottom-6 sm:left-6 sm:max-w-2xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed">
          <Cookie size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian" aria-hidden="true" />
          <span>
            Usamos cookies de analítica y publicidad para entender cómo se usa el sitio, mejorarlo y medir nuestros anuncios.{' '}
            <Link href="/privacidad#cookies" className="font-semibold text-white underline underline-offset-2 hover:text-taelco-cian">
              Más información
            </Link>
          </span>
        </p>
        <div className="flex gap-2 sm:flex-shrink-0">
          <button
            type="button"
            onClick={() => elegir('rechazado')}
            className={BOTON}
          >
            Rechazar
          </button>
          <button
            type="button"
            onClick={() => elegir('aceptado')}
            className={BOTON}
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  )
}
