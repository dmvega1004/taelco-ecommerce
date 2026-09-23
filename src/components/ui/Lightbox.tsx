'use client'

import { useCallback, useEffect } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export type FotoVisor = { src: string; alt: string }

type LightboxProps = {
  fotos: FotoVisor[]
  indice: number
  onCambiarIndice: (indice: number) => void
  onCerrar: () => void
  etiqueta?: string
}

// Visor a pantalla completa compartido por las galerías: Escape cierra y las
// flechas del teclado navegan. Usa <img> nativo porque muestra la foto completa,
// sin recorte, con su relación de aspecto real.
export default function Lightbox({ fotos, indice, onCambiarIndice, onCerrar, etiqueta = 'Visor de fotos' }: LightboxProps) {
  const total = fotos.length
  const anterior = useCallback(() => onCambiarIndice((indice - 1 + total) % total), [indice, total, onCambiarIndice])
  const siguiente = useCallback(() => onCambiarIndice((indice + 1) % total), [indice, total, onCambiarIndice])

  useEffect(() => {
    function handleKeyDown(evento: KeyboardEvent) {
      if (evento.key === 'Escape') onCerrar()
      if (evento.key === 'ArrowLeft') anterior()
      if (evento.key === 'ArrowRight') siguiente()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCerrar, anterior, siguiente])

  const foto = fotos[indice]
  if (!foto) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={etiqueta}
      onClick={onCerrar}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
    >
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar visor"
        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
      >
        <X size={24} />
      </button>

      {total > 1 && (
        <button
          type="button"
          onClick={(evento) => {
            evento.stopPropagation()
            anterior()
          }}
          aria-label="Foto anterior"
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20 sm:left-4"
        >
          <ChevronLeft size={28} />
        </button>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={foto.src}
        alt={foto.alt}
        onClick={(evento) => evento.stopPropagation()}
        className="max-h-full max-w-full object-contain"
      />

      {total > 1 && (
        <button
          type="button"
          onClick={(evento) => {
            evento.stopPropagation()
            siguiente()
          }}
          aria-label="Foto siguiente"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20 sm:right-4"
        >
          <ChevronRight size={28} />
        </button>
      )}
    </div>
  )
}
