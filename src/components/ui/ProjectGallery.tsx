'use client'

import { useCallback, useState } from 'react'
import Lightbox from './Lightbox'

// Se usa <img> nativo (no next/image) a propósito: la galería mezcla fotos
// verticales y horizontales en un layout tipo masonry, y necesitamos que cada
// una conserve su relación de aspecto real en vez de forzar un recorte fijo.
export default function ProjectGallery({ images, alt }: { images: string[]; alt: string }) {
  const [indiceAbierto, setIndiceAbierto] = useState<number | null>(null)
  const cerrar = useCallback(() => setIndiceAbierto(null), [])

  if (images.length === 0) return null

  const fotos = images.map((url, indice) => ({ src: url, alt: `${alt} — foto ${indice + 1}` }))

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {fotos.map((foto, indice) => (
          <button
            key={foto.src}
            type="button"
            onClick={() => setIndiceAbierto(indice)}
            className="block w-full overflow-hidden rounded-xl border border-slate-200 [break-inside:avoid]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={foto.src}
              alt={foto.alt}
              loading="lazy"
              className="h-auto w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </button>
        ))}
      </div>

      {indiceAbierto !== null && (
        <Lightbox
          fotos={fotos}
          indice={indiceAbierto}
          onCambiarIndice={setIndiceAbierto}
          onCerrar={cerrar}
          etiqueta="Visor de fotos del proyecto"
        />
      )}
    </>
  )
}
