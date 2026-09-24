import { useSyncExternalStore } from 'react'
import { EVENTO_CONSENTIMIENTO, leerConsentimiento, type Consentimiento } from '@/lib/analytics'

function subscribe(alCambiar: () => void) {
  window.addEventListener(EVENTO_CONSENTIMIENTO, alCambiar)
  // Una elección hecha en otra pestaña también cuenta
  window.addEventListener('storage', alCambiar)
  return () => {
    window.removeEventListener(EVENTO_CONSENTIMIENTO, alCambiar)
    window.removeEventListener('storage', alCambiar)
  }
}

// Elección de cookies del visitante. En el servidor y antes de hidratar vale undefined
// (desconocida), para no mostrar el aviso ni cargar GA hasta leer la preferencia guardada.
export function useConsentimiento(): Consentimiento | null | undefined {
  return useSyncExternalStore(subscribe, leerConsentimiento, () => undefined)
}
