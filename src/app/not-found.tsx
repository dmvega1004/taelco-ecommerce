import Link from 'next/link'
import { Compass, House, Store } from 'lucide-react'
import Navbar from '@/components/store/Navbar'
import { SERVICIOS_MENU } from '@/lib/servicios'
import Footer from '@/components/store/Footer'

// Vive fuera del layout de (storefront), por eso arma su propio marco con Navbar y Footer
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar servicios={SERVICIOS_MENU} />

      <main className="flex-grow flex items-center justify-center px-4 py-20">
        <div className="max-w-xl w-full text-center">
          <div className="w-20 h-20 rounded-full bg-taelco-cian/15 flex items-center justify-center mx-auto mb-8">
            <Compass size={36} className="text-taelco-cian-dark" />
          </div>

          <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
            Error 404
          </span>

          <h1 className="text-4xl md:text-5xl font-extrabold text-taelco-carbon mb-4 leading-tight">
            No encontramos esta <span className="text-taelco-azul">página</span>
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed mb-10">
            El enlace puede estar desactualizado o el equipo ya no está disponible. Vuelve al inicio o
            explora el catálogo para encontrar lo que buscas.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors"
            >
              <House size={18} />
              Ir al inicio
            </Link>
            <Link
              href="/tienda"
              className="inline-flex items-center justify-center gap-2 border-2 border-taelco-carbon text-taelco-carbon hover:bg-taelco-carbon hover:text-white font-bold px-8 py-4 rounded-lg transition-colors"
            >
              <Store size={18} />
              Ver el catálogo
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
