import { cache, Fragment } from 'react'
import { supabase } from '@/lib/supabase'
import ProductDetail from '@/components/ui/ProductDetail'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'
import type { Product, ProductVariant } from '@/types/product'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbSchema, productSchema, type MigaDePan } from '@/lib/schema'
import { getUbicacionProducto } from '@/lib/categorias'

// La ficha es donde más importa que precio y stock estén frescos
export const revalidate = 60

type Props = {
  params: Promise<{ id: string }>
}

// Sin generateStaticParams (aunque sea vacío) la ficha se renderiza en cada petición y
// `revalidate` no aplica. Con [] cada ficha se genera en su primera visita y se cachea.
export async function generateStaticParams() {
  return []
}

// cache() evita consultar dos veces el mismo producto (generateMetadata + página).
// Solo activos: un producto oculto desde el panel da 404 aunque se tenga el enlace.
const getProduct = cache(async (id: string): Promise<Product | null> => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('active', true)
    .maybeSingle<Product>()

  if (error) console.error('[Supabase]', `products.select id=${id}`, error)

  return data
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    return {}
  }

  const title = `${product.name} | TAELCO`
  const description =
    product.short_description || product.description?.slice(0, 155) || undefined

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.image_url ? [product.image_url] : undefined,
    },
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;

  // 1. Buscamos el producto en Supabase usando el ID de la URL
  const product = await getProduct(id)

  // Si hay un error o no existe, mostramos la página de error 404
  if (!product) {
    notFound()
  }

  // 2. Si el producto maneja variantes, traemos los modelos activos
  let variants: ProductVariant[] = []

  if (product.has_variants) {
    const { data: variantsData, error: variantsError } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', product.id)
      .eq('active', true)
      .order('sort_order', { ascending: true })
      .returns<ProductVariant[]>()

    if (variantsError) {
      console.error('[Supabase]', `product_variants.select product_id=${product.id}`, variantsError)
    }

    variants = variantsData ?? []
  }

  const ubicacion = getUbicacionProducto(product)
  const migas: MigaDePan[] = [
    { nombre: 'Inicio', ruta: '/' },
    ...(ubicacion ? [{ nombre: ubicacion.categoria.nombre, ruta: `/categoria/${ubicacion.categoria.slug}` }] : []),
    ...(ubicacion?.subcategoria
      ? [{ nombre: ubicacion.subcategoria.nombre, ruta: `/categoria/${ubicacion.categoria.slug}/${ubicacion.subcategoria.slug}` }]
      : []),
    { nombre: product.name, ruta: `/productos/${product.id}` },
  ]

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <JsonLd data={productSchema(product, variants)} />
      <JsonLd data={breadcrumbSchema(migas)} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb: la misma ruta que el BreadcrumbList del JSON-LD */}
        <nav className="flex items-center flex-wrap gap-1.5 text-sm text-slate-500 mb-6" aria-label="Breadcrumb">
          {migas.map((miga, index) => (
            <Fragment key={miga.ruta}>
              {index > 0 && <ChevronRight size={14} className="text-slate-400" />}
              {index < migas.length - 1 ? (
                <Link href={miga.ruta} className="hover:text-taelco-azul transition-colors">
                  {miga.nombre}
                </Link>
              ) : (
                <span className="text-slate-700 font-medium">{miga.nombre}</span>
              )}
            </Fragment>
          ))}
        </nav>

        <ProductDetail product={product} variants={variants} />
      </div>
    </main>
  )
}
