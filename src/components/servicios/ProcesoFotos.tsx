'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { Expand } from 'lucide-react'
import Lightbox from '@/components/ui/Lightbox'
import type { FotoServicio } from '@/lib/servicios'

// Proceso paso a paso como línea de tiempo. Las fotos de todos los pasos se abren en el mismo visor,
// en orden, para recorrer la obra de principio a fin.
export default function ProcesoFotos({ pasos }: { pasos: { titulo: string; fotos: FotoServicio[] }[] }) {
  const [indiceAbierto, setIndiceAbierto] = useState<number | null>(null)
  const cerrar = useCallback(() => setIndiceAbierto(null), [])

  const todas = pasos.flatMap((paso) => paso.fotos)
  let contador = 0

  return (
    <>
      <ol className="relative flex flex-col gap-10 border-l-2 border-taelco-cian/40 pl-8 md:pl-10">
        {pasos.map((paso, indicePaso) => (
          <li key={paso.titulo} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[3.05rem] top-0 flex h-9 w-9 items-center justify-center rounded-full bg-taelco-carbon text-sm font-black text-white ring-4 ring-white md:-left-[3.55rem]"
            >
              {indicePaso + 1}
            </span>
            <h3 className="pt-1.5 text-lg font-bold text-taelco-carbon">
              <span className="sr-only">Paso {indicePaso + 1}: </span>
              {paso.titulo}
            </h3>
            {paso.fotos.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {paso.fotos.map((foto) => {
                  const indiceFoto = contador++
                  return (
                    <button
                      key={foto.src.src}
                      type="button"
                      onClick={() => setIndiceAbierto(indiceFoto)}
                      aria-label={`Ampliar foto: ${foto.alt}`}
                      className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian"
                    >
                      <Image
                        src={foto.src}
                        alt={foto.alt}
                        fill
                        placeholder="blur"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/60 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        <Expand size={16} aria-hidden="true" />
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </li>
        ))}
      </ol>

      {indiceAbierto !== null && (
        <Lightbox
          fotos={todas.map((foto) => ({ src: foto.src.src, alt: foto.alt }))}
          indice={indiceAbierto}
          onCambiarIndice={setIndiceAbierto}
          onCerrar={cerrar}
          etiqueta="Visor de fotos del proceso"
        />
      )}
    </>
  )
}
