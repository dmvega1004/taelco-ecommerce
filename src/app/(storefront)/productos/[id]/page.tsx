import { supabase } from '@/lib/supabase'
import ProductDetail from '@/components/ui/ProductDetail'
import { notFound } from 'next/navigation'
import type { Product, ProductVariant } from '@/types/product'

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // 1. Buscamos el producto en Supabase usando el ID de la URL
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single<Product>()

  // Si hay un error o no existe, mostramos la página de error 404
  if (error || !product) {
    notFound()
  }

  // 2. Si el producto maneja variantes, traemos los modelos activos
  let variants: ProductVariant[] = []

  if (product.has_variants) {
    const { data: variantsData } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', product.id)
      .eq('active', true)
      .order('sort_order', { ascending: true })
      .returns<ProductVariant[]>()

    variants = variantsData ?? []
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductDetail product={product} variants={variants} />
      </div>
    </main>
  )
}
