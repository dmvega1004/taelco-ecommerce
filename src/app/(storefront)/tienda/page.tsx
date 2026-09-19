import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/ui/ProductCard'
import type { Metadata } from 'next'
import type { Product } from '@/types/product'

export const metadata: Metadata = {
  title: 'Catálogo Completo | TAELCO',
  description: 'Explora todo el catálogo de motorización, control de acceso y biometría de TAELCO.',
}

// Regenera la página en segundo plano cada 5 minutos para reflejar productos nuevos
export const revalidate = 300

export default async function TiendaPage() {
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .returns<Product[]>()

  if (error) console.error('[Supabase]', 'tienda products.select', error)

  const total = products?.length ?? 0

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Encabezado de sección */}
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl font-extrabold text-taelco-carbon mb-4 leading-tight">
            Catálogo Completo
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            {total} {total === 1 ? 'producto disponible' : 'productos disponibles'} en toda nuestra línea de automatización y seguridad electrónica.
          </p>
        </div>

        {/* Grid de productos */}
        {!error && products && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
