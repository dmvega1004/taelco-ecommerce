'use client'

import Image, { type StaticImageData } from 'next/image'
import { useCallback, useState } from 'react'
import Lightbox from './Lightbox'

export type FotoCampo = { src: StaticImageData; alt: string }

// Rejilla tipo masonry: cada foto conserva su relación de aspecto (las importaciones
// estáticas traen ancho y alto), así conviven fotos verticales y horizontales.
export default function FieldGallery({ fotos }: { fotos: FotoCampo[] }) {
  const [indiceAbierto, setIndiceAbierto] = useState<number | null>(null)
  const cerrar = useCallback(() => setIndiceAbierto(null), [])

  return (
    <>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {fotos.map((foto, indice) => (
          <button
            key={foto.src.src}
            type="button"
            onClick={() => setIndiceAbierto(indice)}
            aria-label={`Ampliar foto: ${foto.alt}`}
            className="block w-full overflow-hidden rounded-xl border border-slate-200 [break-inside:avoid]"
          >
            <Image
              src={foto.src}
              alt={foto.alt}
              placeholder="blur"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="h-auto w-full transition-transform duration-300 hover:scale-105"
            />
          </button>
        ))}
      </div>

      {indiceAbierto !== null && (
        <Lightbox
          fotos={fotos.map((foto) => ({ src: foto.src.src, alt: foto.alt }))}
          indice={indiceAbierto}
          onCambiarIndice={setIndiceAbierto}
          onCerrar={cerrar}
          etiqueta="Visor de fotos en campo"
        />
      )}
    </>
  )
}
