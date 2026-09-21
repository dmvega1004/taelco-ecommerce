'use client'

import { useEffect, useState } from 'react'
import { obtenerMarcaTiempo } from '@/app/(storefront)/antispam-actions'

export type MarcaTiempo = { timestamp: number; firma: string }

// Pide al servidor una marca de tiempo firmada apenas el formulario se monta.
// El cliente no puede fabricarla (requiere la service role key), así que sirve
// para medir cuánto tiempo real pasó entre que se mostró el formulario y el envío.
export function useFormTimestamp(): MarcaTiempo | null {
  const [marca, setMarca] = useState<MarcaTiempo | null>(null)

  useEffect(() => {
    let cancelado = false

    obtenerMarcaTiempo().then((resultado) => {
      if (!cancelado) setMarca(resultado)
    })

    return () => {
      cancelado = true
    }
  }, [])

  return marca
}
