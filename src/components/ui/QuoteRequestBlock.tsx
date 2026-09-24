'use client'

import { Clock, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { whatsappUrl } from '@/lib/contacto'
import type { Product } from '@/types/product'

type QuoteRequestBlockProps = {
  product: Product
}

export default function QuoteRequestBlock({ product }: QuoteRequestBlockProps) {
  const mensaje = `Hola, quiero solicitar una cotización para: ${product.name}`
  const contactoWhatsappUrl = whatsappUrl(mensaje)

  return (
    <div className="flex flex-col">
      <div className="mb-6">
        <p className="text-3xl font-bold text-taelco-carbon">Precio bajo cotización</p>
        <p className="text-sm text-slate-500 mt-1">
          El valor depende de la configuración, el transporte especializado y las condiciones de instalación.
        </p>
      </div>

      <a
        href={contactoWhatsappUrl}
        data-origen="ficha_producto"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-3 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold py-4 px-8 rounded-lg transition-colors duration-300 text-lg shadow-lg shadow-taelco-azul/30"
      >
        <MessageCircle size={22} />
        Solicitar cotización
      </a>

      <Link
        href="/servicios"
        className="w-full flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold py-3 px-8 rounded-lg transition-colors mt-3"
      >
        Agendar visita técnica
      </Link>

      <div className="flex items-center gap-2 text-slate-500 text-sm mt-4">
        <Clock size={16} />
        <span>Respuesta en menos de 24 horas hábiles.</span>
      </div>
    </div>
  )
}
