import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Servicio } from '@/lib/servicios'
import type { ImagenServicio } from '@/lib/galeria'

// Tarjeta que enlaza a la página de un servicio (/servicios y "Otros servicios")
// `imagen`: la portada de la galería si existe; si no, la imagen fija del servicio
export default function TarjetaServicio({
  servicio,
  imagen = servicio.imagen,
  nivelTitulo = 'h3',
}: {
  servicio: Pick<Servicio, 'slug' | 'nombre' | 'resumen' | 'icono' | 'imagen'>
  imagen?: ImagenServicio
  nivelTitulo?: 'h2' | 'h3'
}) {
  const { icono: Icono } = servicio
  const Titulo = nivelTitulo

  return (
    <Link
      href={`/servicios/${servicio.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-taelco-cian hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-taelco-cian"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <Image
          src={imagen.src}
          alt={imagen.alt}
          fill
          placeholder={typeof imagen.src === 'string' ? 'empty' : 'blur'}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-taelco-cian/15">
          <Icono size={22} aria-hidden="true" className="text-taelco-cian-dark" />
        </span>
        <Titulo className="mb-2 text-lg font-bold text-taelco-carbon">{servicio.nombre}</Titulo>
        <p className="mb-5 flex-1 text-sm leading-relaxed text-slate-600">{servicio.resumen}</p>
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-taelco-azul transition-colors group-hover:text-taelco-cian-dark">
          Ver servicio
          <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
