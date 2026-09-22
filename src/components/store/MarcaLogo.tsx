'use client'

import { useState } from 'react'
import Image from 'next/image'

// Mientras TAELCO no suba los logos reales a /public/marcas/, next/image no
// encuentra el archivo: en vez de un ícono roto, mostramos el nombre como texto.
export default function MarcaLogo({ src, nombre }: { src: string; nombre: string }) {
  const [error, setError] = useState(false)

  if (error) {
    return <span className="text-xl font-black tracking-tight text-taelco-carbon">{nombre}</span>
  }

  return (
    <Image
      src={src}
      alt={`Logo de ${nombre}`}
      fill
      sizes="200px"
      className="object-contain"
      onError={() => setError(true)}
    />
  )
}
