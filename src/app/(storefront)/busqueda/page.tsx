import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/ui/ProductCard'
import Link from 'next/link'
import { PackageSearch, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import { whatsappUrl } from '@/lib/contacto'
import type { Product } from '@/types/product'

type Props = {
  searchParams: Promise<{ q?: string }>
}

function sanitizarTermino(termino: string): string {
  return termino.replace(/[,()%_]/g, ' ').trim()
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams
  const termino = (q ?? '').trim()

  return {
    title: termino ? `Resultados para "${termino}" | TAELCO` : 'Búsqueda | TAELCO',
  }
}

export default async function BusquedaPage({ searchParams }: Props) {
  const { q } = await searchParams
  const termino = (q ?? '').trim()

  let products: Product[] = []

  if (termino.length >= 2) {
    const patron = `%${sanitizarTermino(termino)}%`
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .or(
        `name.ilike.${patron},short_description.ilike.${patron},brand.ilike.${patron},subcategory.ilike.${patron}`
      )
      .returns<Product[]>()

    if (error) console.error('[Supabase]', `busqueda products.select q="${termino}"`, error)

    products = !error && data ? data : []
  }

  const total = products.length
  const contactoWhatsappUrl = whatsappUrl('¿No encuentras lo que buscas? Escríbenos')

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl font-extrabold text-taelco-carbon mb-4 leading-tight">
            {termino ? <>Resultados para «{termino}»</> : 'Búsqueda'}
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            {total} {total === 1 ? 'equipo encontrado' : 'equipos encontrados'}
          </p>
        </div>

        {total > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center bg-white border border-slate-200 rounded-2xl py-20 px-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-6">
              <PackageSearch size={28} className="text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">
              {termino ? <>No encontramos equipos para «{termino}»</> : 'Escribe un término para buscar'}
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Prueba con otro término o explora el catálogo completo.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/tienda"
                className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Ver catálogo completo
              </Link>
              <a
                href={contactoWhatsappUrl}
                data-origen="busqueda_sin_resultados"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                <MessageCircle size={18} />
                ¿No encuentras lo que buscas? Escríbenos
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
