'use client'

import { useEffect } from 'react'
import { TriangleAlert, RotateCw, MessageCircle } from 'lucide-react'
import { whatsappUrl } from '@/lib/contacto'

const SOPORTE_WHATSAPP_URL = whatsappUrl(
  'Hola, la página de TAELCO me está mostrando un error y necesito ayuda.'
)

// En Next 16 `reset` solo limpia el estado del error sin volver a pedir los datos,
// así que un fallo de servidor (p. ej. Supabase) reaparecería igual. `unstable_retry`
// vuelve a solicitar y renderizar el segmento, que es lo que promete "Reintentar".
export default function StorefrontError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  useEffect(() => {
    // Queda en la consola del navegador; el digest permite cruzarlo con los logs de Vercel
    console.error(error)
  }, [error])

  return (
    <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center px-4 py-20">
      <div className="max-w-xl w-full text-center">
        <div className="w-20 h-20 rounded-full bg-taelco-cian/15 flex items-center justify-center mx-auto mb-8">
          <TriangleAlert size={36} className="text-taelco-cian-dark" />
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon mb-4 leading-tight">
          Algo no salió como esperábamos
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed mb-10">
          Tuvimos un inconveniente al cargar esta página. Suele resolverse en unos segundos; inténtalo
          de nuevo.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors"
          >
            <RotateCw size={18} />
            Reintentar
          </button>
        </div>

        <p className="text-sm text-slate-500">
          ¿Sigue sin funcionar?{' '}
          <a
            href={SOPORTE_WHATSAPP_URL}
            data-origen="pagina_error"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-taelco-azul hover:text-taelco-azul-hover transition-colors"
          >
            <MessageCircle size={14} />
            Escríbenos por WhatsApp
          </a>
        </p>
      </div>
    </div>
  )
}
