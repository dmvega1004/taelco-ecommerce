'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { Expand } from 'lucide-react'
import Lightbox from '@/components/ui/Lightbox'
import type { FotoGaleria } from '@/lib/galeria'

type Foto = FotoGaleria & { alt: string }

const VISIBLES_INICIAL = 12

// Fotos de trabajos del servicio (módulo Galería del panel). Muestra 12 y el resto con "Ver más";
// el visor muestra la descripción y, si la foto tiene proyecto, el enlace al proyecto completo.
export default function GaleriaTrabajos({ fotos, nombreServicio }: { fotos: Foto[]; nombreServicio: string }) {
  const [verTodas, setVerTodas] = useState(false)
  const [indiceAbierto, setIndiceAbierto] = useState<number | null>(null)
  const cerrar = useCallback(() => setIndiceAbierto(null), [])

  const visibles = verTodas ? fotos : fotos.slice(0, VISIBLES_INICIAL)

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {visibles.map((foto, indice) => (
          <li key={foto.id}>
            <button
              type="button"
              onClick={() => setIndiceAbierto(indice)}
              aria-label={`Ampliar foto: ${foto.caption || foto.alt}`}
              className="group relative block aspect-square w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian"
            >
              <Image
                src={foto.image_url}
                alt={foto.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute bottom-2 right-2 rounded-full bg-black/60 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand size={16} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {!verTodas && fotos.length > VISIBLES_INICIAL && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setVerTodas(true)}
            className="inline-flex items-center justify-center rounded-lg border-2 border-slate-200 bg-white px-6 py-3 text-sm font-bold text-taelco-carbon transition-colors hover:border-taelco-cian hover:text-taelco-cian-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian"
          >
            Ver más ({fotos.length - VISIBLES_INICIAL})
          </button>
        </div>
      )}

      {indiceAbierto !== null && (
        <Lightbox
          fotos={visibles.map((foto) => ({
            src: foto.image_url,
            alt: foto.alt,
            descripcion: foto.caption ?? undefined,
            enlace: foto.proyecto ? { href: `/proyectos/${foto.proyecto.slug}`, texto: 'Ver el proyecto completo' } : undefined,
          }))}
          indice={indiceAbierto}
          onCambiarIndice={setIndiceAbierto}
          onCerrar={cerrar}
          etiqueta={`Galería de trabajos: ${nombreServicio}`}
        />
      )}
    </>
  )
}
