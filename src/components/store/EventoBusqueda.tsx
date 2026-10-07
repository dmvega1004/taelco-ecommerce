'use client'

import { useEffect } from 'react'
import { track } from '@/lib/analytics'

// Evento GA4 `search` al abrir /busqueda (desde el desplegable, el hero o un enlace directo)
export default function EventoBusqueda({ termino }: { termino: string }) {
  useEffect(() => {
    if (termino) track('search', { search_term: termino })
  }, [termino])

  return null
}
