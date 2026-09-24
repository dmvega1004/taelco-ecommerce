import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import ProductForm from '@/components/admin/ProductForm'
import Badge from '@/components/admin/Badge'
import type { Product, ProductVariant } from '@/types/product'

export const dynamic = 'force-dynamic'

const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ aviso?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  if (!REGEX_UUID.test(id)) return { title: 'Producto | Panel TAELCO' }
  const admin = getSupabaseAdmin()
  const { data } = await admin.from('products').select('name').eq('id', id).maybeSingle<Pick<Product, 'name'>>()
  return { title: data ? `${data.name} | Panel TAELCO` : 'Producto | Panel TAELCO' }
}

export default async function EditarProductoPage({ params, searchParams }: Props) {
  const { id } = await params
  const { aviso } = await searchParams
  if (!REGEX_UUID.test(id)) notFound()

  const admin = getSupabaseAdmin()
  const [{ data: producto, error }, { data: variantes, error: errorVariantes }] = await Promise.all([
    admin.from('products').select('*').eq('id', id).maybeSingle<Product>(),
    admin
      .from('product_variants')
      .select('*')
      .eq('product_id', id)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })
      .returns<ProductVariant[]>(),
  ])

  if (error || errorVariantes) {
    console.error('[Supabase]', `admin producto ${id} select`, error ?? errorVariantes)
    throw new Error('No se pudo consultar el producto')
  }

  if (!producto) notFound()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a productos
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-taelco-carbon">{producto.name}</h1>
          <Badge color={producto.active ? 'green' : 'slate'}>{producto.active ? 'Activo' : 'Oculto'}</Badge>
        </div>
      </div>

      {aviso && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <TriangleAlert size={16} className="mt-0.5 flex-shrink-0" />
          <span>{aviso}</span>
        </div>
      )}

      {/* key: tras guardar y recargar, el formulario se vuelve a montar con lo que quedó en la base */}
      <ProductForm key={producto.updated_at} product={producto} variants={variantes ?? []} />
    </div>
  )
}
