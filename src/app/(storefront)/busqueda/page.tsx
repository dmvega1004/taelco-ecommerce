import ProductCard from '@/components/ui/ProductCard'
import ProjectCard from '@/components/ui/ProjectCard'
import TarjetaServicio from '@/components/servicios/TarjetaServicio'
import EventoBusqueda from '@/components/store/EventoBusqueda'
import Link from 'next/link'
import { PackageSearch, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { whatsappUrl } from '@/lib/contacto'
import { buscar, mensajeSinResultados, MIN_CARACTERES, type ResultadosBusqueda } from '@/lib/busqueda'

type Props = {
  searchParams: Promise<{ q?: string | string[] }>
}

function leerTermino(q: string | string[] | undefined): string {
  return (Array.isArray(q) ? q[0] ?? '' : q ?? '').trim()
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const termino = leerTermino((await searchParams).q)

  return {
    title: termino ? `Resultados para "${termino}" | TAELCO` : 'Búsqueda | TAELCO',
    // Las páginas de resultados no se indexan, pero sus enlaces sí se siguen
    robots: { index: false, follow: true },
  }
}

function TituloSeccion({ titulo, total }: { titulo: string; total: number }) {
  return (
    <h2 className="mb-6 flex items-baseline gap-3 text-2xl font-bold text-taelco-carbon">
      {titulo}
      <span className="text-base font-semibold text-slate-500">({total})</span>
    </h2>
  )
}

export default async function BusquedaPage({ searchParams }: Props) {
  const termino = leerTermino((await searchParams).q)

  const { termino: terminoNormalizado, servicios, productos, proyectos }: ResultadosBusqueda =
    termino.length >= MIN_CARACTERES
      ? await buscar(termino)
      : { termino: '', servicios: [], productos: [], proyectos: [] }

  const total = servicios.length + productos.length + proyectos.length

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <EventoBusqueda termino={terminoNormalizado} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl font-extrabold text-taelco-carbon mb-4 leading-tight">
            {termino ? <>Resultados para «{termino}»</> : 'Búsqueda'}
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            {total} {total === 1 ? 'resultado encontrado' : 'resultados encontrados'}
          </p>
        </div>

        {total > 0 ? (
          <div className="flex flex-col gap-14">
            {servicios.length > 0 && (
              <section>
                <TituloSeccion titulo="Servicios" total={servicios.length} />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {servicios.map((servicio) => (
                    <TarjetaServicio key={servicio.slug} servicio={servicio} />
                  ))}
                </div>
              </section>
            )}

            {productos.length > 0 && (
              <section>
                <TituloSeccion titulo="Equipos" total={productos.length} />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {productos.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            )}

            {proyectos.length > 0 && (
              <section>
                <TituloSeccion titulo="Proyectos" total={proyectos.length} />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {proyectos.map((proyecto) => (
                    <ProjectCard key={proyecto.id} project={proyecto} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center bg-white border border-slate-200 rounded-2xl py-20 px-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-6">
              <PackageSearch size={28} className="text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              {termino ? <>No encontramos resultados para «{termino}»</> : 'Escribe un término para buscar'}
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Prueba con otro término, revisa nuestros servicios o explora el catálogo completo.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3">
              <Link
                href="/servicios"
                className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Ver servicios
              </Link>
              <Link
                href="/tienda"
                className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Ver catálogo completo
              </Link>
              <a
                href={whatsappUrl(termino ? mensajeSinResultados(termino) : undefined)}
                data-origen="busqueda_sin_resultados"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                <MessageCircle size={18} />
                Escríbenos por WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
