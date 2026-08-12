'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'

export default function ProductGallery({ images }: { images: string[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Cambia la imagen cada 4 segundos automáticamente
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
    }, 4000)
    return () => clearInterval(interval)
  }, [images.length])

  if (!images || images.length === 0) return <div className="bg-slate-100 aspect-square rounded-xl animate-pulse" />

  return (
    <>
      <div className="flex flex-col gap-4">
        {/* Imagen Principal */}
        <div 
          className="relative aspect-square overflow-hidden rounded-xl bg-white border border-slate-200 cursor-zoom-in group shadow-sm" 
          onClick={() => setIsModalOpen(true)}
        >
          <Image
            src={images[currentIndex]}
            alt="Producto TAELCO"
            fill
            sizes="(max-width: 1024px) 90vw, 45vw"
            className="object-contain p-6 transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* Miniaturas */}
        <div className="flex gap-4 overflow-x-auto pb-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`relative h-20 w-20 flex-shrink-0 rounded-lg border-2 bg-white transition-all ${idx === currentIndex ? 'border-blue-600' : 'border-slate-200 opacity-70 hover:opacity-100'}`}
            >
              <Image
                src={img}
                alt={`Miniatura ${idx + 1}`}
                fill
                sizes="80px"
                className="object-contain p-2"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Modal Pantalla Completa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/95 p-4 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
          <div className="relative w-full max-w-4xl h-[85vh]">
            <Image
              src={images[currentIndex]}
              alt="Zoom"
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
          <button className="absolute top-6 right-6 text-white text-xl font-bold bg-slate-800 p-2 rounded-full hover:bg-blue-600 transition-colors">Cerrar ✕</button>
        </div>
      )}
    </>
  )
}