'use client'

import { GA_ID, abrirAvisoCookies } from '@/lib/analytics'

// Vuelve a mostrar el aviso de cookies para cambiar la elección
export default function CookieSettingsLink({ className }: { className?: string }) {
  if (!GA_ID) return null

  return (
    <button type="button" onClick={abrirAvisoCookies} className={className}>
      Configurar cookies
    </button>
  )
}
