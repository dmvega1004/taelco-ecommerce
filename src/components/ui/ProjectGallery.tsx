'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

// Se usa <img> nativo (no next/image) a propósito: la galería mezcla fotos
// verticales y horizontales en un layout tipo masonry, y necesitamos que cada
// una conserve su relación de aspecto real en vez de forzar un recorte fijo.
export default function ProjectGallery({ images, alt }: { images: string[]; alt: string }) {
  const [indiceAbierto, setIndiceAbierto] = useState<number | null>(null)

  const cerrar = useCallback(() => setIndiceAbierto(null), [])
  const anterior = useCallback(() => setIndiceAbierto((i) => (i === null ? null : (i - 1 + images.length) % images.length)), [images.length])
  const siguiente = useCallback(() => setIndiceAbierto((i) => (i === null ? null : (i + 1) % images.length)), [images.length])

  useEffect(() => {
    if (indiceAbierto === null) return

    function handleKeyDown(evento: KeyboardEvent) {
      if (evento.key === 'Escape') cerrar()
      if (evento.key === 'ArrowLeft') anterior()
      if (evento.key === 'ArrowRight') siguiente()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [indiceAbierto, cerrar, anterior, siguiente])

  if (images.length === 0) return null

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {images.map((url, indice) => (
          <button
            key={url}
            type="button"
            onClick={() => setIndiceAbierto(indice)}
            className="block w-full overflow-hidden rounded-xl border border-slate-200 [break-inside:avoid]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`${alt} — foto ${indice + 1}`}
              loading="lazy"
              className="h-auto w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </button>
        ))}
      </div>

      {indiceAbierto !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotos del proyecto"
          onClick={cerrar}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={cerrar}
            aria-label="Cerrar visor"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
          >
            <X size={24} />
          </button>

          {images.length > 1 && (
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
            src={images[indiceAbierto]}
            alt={`${alt} — foto ${indiceAbierto + 1}`}
            onClick={(evento) => evento.stopPropagation()}
            className="max-h-full max-w-full object-contain"
          />

          {images.length > 1 && (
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
      )}
    </>
  )
}
