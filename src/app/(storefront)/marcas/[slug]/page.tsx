import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, PackageSearch, ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import { MARCAS, getMarcaBySlug } from '@/lib/marcas'
import MarcaLogo from '@/components/store/MarcaLogo'
import ProductCard from '@/components/ui/ProductCard'
import type { Product } from '@/types/product'

type Props = {
  params: Promise<{ slug: string }>
}

// Regenera en segundo plano cada 5 minutos para reflejar productos nuevos
export const revalidate = 300

export async function generateStaticParams() {
  return MARCAS.map((marca) => ({ slug: marca.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const marca = getMarcaBySlug(slug)

  if (!marca) return {}

  return {
    title: `Productos ${marca.nombre} en Colombia | TAELCO`,
    description: `Catálogo de productos ${marca.nombre} (${marca.pais}) distribuidos por TAELCO en Colombia. ${marca.especialidad}.`,
  }
}

export default async function MarcaPage({ params }: Props) {
  const { slug } = await params
  const marca = getMarcaBySlug(slug)

  if (!marca) notFound()

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('brand', marca.dbValue)
    .eq('active', true)
    .returns<Product[]>()

  if (error) console.error('[Supabase]', `marcas/${slug} products.select`, error)

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="flex items-center flex-wrap gap-1.5 text-sm text-slate-500 mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-taelco-azul transition-colors">
            Inicio
          </Link>
          <ChevronRight size={14} className="text-slate-400" />
          <Link href="/marcas" className="hover:text-taelco-azul transition-colors">
            Marcas
          </Link>
          <ChevronRight size={14} className="text-slate-400" />
          <span className="text-slate-700 font-medium">{marca.nombre}</span>
        </nav>

        {/* Encabezado de marca */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-8">
          <div className="relative w-40 h-24 flex-shrink-0 bg-white flex items-center justify-center">
            <MarcaLogo src={marca.logo} nombre={marca.nombre} />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-extrabold text-taelco-carbon">{marca.nombre}</h1>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{marca.pais}</span>
            </div>
            <p className="text-slate-600 leading-relaxed max-w-2xl">{marca.descripcion}</p>
          </div>
        </div>

        {/* Grid de productos */}
        {!error && products && products.length > 0 ? (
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
              Aún no hay productos {marca.nombre} publicados
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Estamos ampliando este catálogo. Escríbenos y te contamos qué referencias tenemos disponibles.
            </p>
            <Link
              href="/tienda"
              className="inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              Ver catálogo completo
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
