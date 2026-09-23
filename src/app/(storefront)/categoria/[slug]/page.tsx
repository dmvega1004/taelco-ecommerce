import { supabase } from '@/lib/supabase'
import { CATEGORIAS, getCategoriaBySlug } from '@/lib/categorias'
import ProductCard from '@/components/ui/ProductCard'
import { notFound } from 'next/navigation'
import { PackageSearch, ArrowRight, ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import type { Product } from '@/types/product'
import Link from 'next/link'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbSchema } from '@/lib/schema'

type Props = {
  params: Promise<{ slug: string }>
}

// Regenera la página en segundo plano cada 5 minutos para reflejar productos nuevos
export const revalidate = 300

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const categoria = getCategoriaBySlug(slug)

  if (!categoria) {
    return {}
  }

  return {
    title: `${categoria.titulo} | TAELCO`,
    description: categoria.descripcion,
  }
}

export async function generateStaticParams() {
  return CATEGORIAS.map((categoria) => ({ slug: categoria.slug }))
}

export default async function CategoriaPage({ params }: Props) {
  const { slug } = await params
  const categoria = getCategoriaBySlug(slug)

  if (!categoria) {
    notFound()
  }

  let query = supabase.from('products').select('*').eq('active', true)

  query = categoria.filtroKit
    ? query.eq('is_kit', true)
    : query.in('category', categoria.dbCategories)

  const { data: products, error } = await query.returns<Product[]>()

  if (error) console.error('[Supabase]', `categoria/${slug} products.select`, error)

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <JsonLd
        data={breadcrumbSchema([
          { nombre: 'Inicio', ruta: '/' },
          { nombre: categoria.nombre, ruta: `/categoria/${categoria.slug}` },
        ])}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <nav className="flex items-center flex-wrap gap-1.5 text-sm text-slate-500 mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-taelco-azul transition-colors">
            Inicio
          </Link>
          <ChevronRight size={14} className="text-slate-400" />
          <span className="text-slate-700 font-medium">{categoria.nombre}</span>
        </nav>

        {/* Encabezado de sección */}
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl font-extrabold text-taelco-carbon mb-4 leading-tight">
            {categoria.titulo}
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed mb-6">
            {categoria.descripcion}
          </p>

          {categoria.subcategorias.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categoria.subcategorias.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categoria/${categoria.slug}/${sub.slug}`}
                  className="bg-taelco-cian/15 text-taelco-cian-dark text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-taelco-cian/25 transition-colors"
                >
                  {sub.nombre}
                </Link>
              ))}
            </div>
          )}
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
              Estamos ampliando esta línea
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm">
              Pronto encontrarás nuevas referencias en esta categoría. Mientras tanto, explora el resto de nuestro catálogo.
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
