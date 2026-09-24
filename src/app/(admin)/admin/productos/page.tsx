import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { Boxes, Pencil, Plus, Search } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatCOP } from '@/lib/utils'
import { CATEGORIAS } from '@/lib/categorias'
import { MARCAS } from '@/lib/marcas'
import { STOCK_BAJO, etiquetaClasificacion, problemasClasificacion, tieneStockBajo } from '@/lib/inventario'
import type { Product } from '@/types/product'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect'
import ProductQuickActions from '@/components/admin/ProductQuickActions'
import StockInlineEditor from '@/components/admin/StockInlineEditor'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Productos | Panel TAELCO',
}

const POR_PAGINA = 25

const SELECT_CLASSES =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20'

type Props = {
  searchParams: Promise<{ q?: string; categoria?: string; marca?: string; estado?: string; stock?: string; pagina?: string }>
}

type FilaProducto = Pick<
  Product,
  | 'id'
  | 'name'
  | 'category'
  | 'subcategory'
  | 'brand'
  | 'price'
  | 'stock'
  | 'image_url'
  | 'is_kit'
  | 'has_variants'
  | 'quote_only'
  | 'active'
  | 'sku'
>

// Quita los caracteres con significado en los filtros de PostgREST (coma, paréntesis, comodines)
function limpiarBusqueda(texto: string): string {
  return texto.replace(/[,()*%\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
}

function precioLista(producto: FilaProducto): string {
  if (producto.quote_only) return 'Cotización'
  if (producto.has_variants) return `Desde ${formatCOP(producto.price)}`
  return formatCOP(producto.price)
}

export default async function ProductosPage({ searchParams }: Props) {
  const { q, categoria, marca, estado, stock, pagina: paginaParam } = await searchParams
  const busqueda = limpiarBusqueda(q ?? '')
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA
  const hasta = desde + POR_PAGINA - 1

  const admin = getSupabaseAdmin()

  // El SKU de un producto con variantes vive en cada variante: se buscan aparte
  let idsPorSkuVariante: string[] = []
  if (busqueda) {
    const { data, error } = await admin
      .from('product_variants')
      .select('product_id')
      .ilike('sku', `%${busqueda}%`)
      .returns<{ product_id: string }[]>()
    if (error) console.error('[Supabase]', 'admin productos product_variants.select sku', error)
    idsPorSkuVariante = [...new Set((data ?? []).map((fila) => fila.product_id))]
  }

  let query = admin
    .from('products')
    .select('id, name, category, subcategory, brand, price, stock, image_url, is_kit, has_variants, quote_only, active, sku', {
      count: 'exact',
    })
    .order('name', { ascending: true })
    .range(desde, hasta)

  if (busqueda) {
    const condiciones = [`name.ilike.%${busqueda}%`, `sku.ilike.%${busqueda}%`]
    if (idsPorSkuVariante.length > 0) condiciones.push(`id.in.(${idsPorSkuVariante.join(',')})`)
    query = query.or(condiciones.join(','))
  }

  const categoriaMenu = CATEGORIAS.find((cat) => cat.slug === categoria)
  if (categoriaMenu?.filtroKit) query = query.eq('is_kit', true)
  else if (categoriaMenu) query = query.in('category', categoriaMenu.dbCategories)

  if (marca) query = query.eq('brand', marca)
  if (estado === 'activo') query = query.eq('active', true)
  if (estado === 'oculto') query = query.eq('active', false)
  if (stock === 'bajo') query = query.eq('quote_only', false).lte('stock', STOCK_BAJO)
  if (stock === 'agotado') query = query.eq('quote_only', false).lte('stock', 0)

  const { data, count, error } = await query.returns<FilaProducto[]>()

  if (error) console.error('[Supabase]', 'admin productos products.select', error)

  const productos = data ?? []
  const hayFiltros = Boolean(busqueda || categoria || marca || estado || stock)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-taelco-carbon">Productos</h1>
          <p className="mt-1 text-sm text-slate-500">Catálogo de la tienda. Un producto oculto no se ve en la tienda, pero sus pedidos se conservan.</p>
          <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} productos{hayFiltros ? ' con estos filtros' : ' en total'}</p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover"
        >
          <Plus size={16} />
          Nuevo producto
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="flex flex-wrap items-center gap-3" method="get" role="search">
          <div className="relative">
            <label htmlFor="buscar-producto" className="sr-only">
              Buscar por nombre o SKU
            </label>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="buscar-producto"
              type="search"
              name="q"
              defaultValue={q ?? ''}
              placeholder="Nombre o SKU"
              className={`${SELECT_CLASSES} w-56 pl-9`}
            />
          </div>
          <AutoSubmitSelect name="categoria" defaultValue={categoria ?? ''} aria-label="Categoría" className={SELECT_CLASSES}>
            <option value="">Todas las categorías</option>
            {CATEGORIAS.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.nombre}
              </option>
            ))}
          </AutoSubmitSelect>
          <AutoSubmitSelect name="marca" defaultValue={marca ?? ''} aria-label="Marca" className={SELECT_CLASSES}>
            <option value="">Todas las marcas</option>
            {MARCAS.map((m) => (
              <option key={m.slug} value={m.dbValue}>
                {m.nombre}
              </option>
            ))}
          </AutoSubmitSelect>
          <AutoSubmitSelect name="estado" defaultValue={estado ?? ''} aria-label="Estado" className={SELECT_CLASSES}>
            <option value="">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="oculto">Ocultos</option>
          </AutoSubmitSelect>
          <AutoSubmitSelect name="stock" defaultValue={stock ?? ''} aria-label="Stock" className={SELECT_CLASSES}>
            <option value="">Todo el stock</option>
            <option value="bajo">Stock bajo (≤ {STOCK_BAJO})</option>
            <option value="agotado">Agotados</option>
          </AutoSubmitSelect>
          <button
            type="submit"
            className="rounded-lg bg-taelco-carbon px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-taelco-carbon-dark"
          >
            Filtrar
          </button>
        </form>
        {hayFiltros && (
          <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-taelco-azul hover:text-taelco-azul-hover">
            Quitar filtros ×
          </Link>
        )}
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          No pudimos cargar los productos. Recarga la página; si sigue fallando, revisa que la migración 13 esté aplicada.
        </div>
      ) : productos.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No hay productos que coincidan"
          description={hayFiltros ? 'Prueba con otros filtros.' : "Crea el primero con el botón 'Nuevo producto'."}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Foto</th>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Clasificación</th>
                  <th className="px-4 py-3">Marca</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productos.map((producto) => {
                  const problemas = problemasClasificacion(producto)
                  const stockBajo = tieneStockBajo(producto)
                  return (
                    <tr key={producto.id} className="align-top transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3">
                        {producto.image_url ? (
                          <div className="relative h-12 w-12 overflow-hidden rounded-md border border-slate-200 bg-white">
                            <Image src={producto.image_url} alt="" fill sizes="48px" className="object-contain" />
                          </div>
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed border-slate-200 text-slate-300">
                            <Boxes size={16} />
                          </div>
                        )}
                      </td>
                      <td className="min-w-64 max-w-sm px-4 py-3">
                        <Link
                          href={`/admin/productos/${producto.id}`}
                          className="inline-flex items-start gap-1.5 font-semibold text-taelco-azul hover:text-taelco-azul-hover"
                        >
                          <Pencil size={13} className="mt-1 flex-shrink-0" />
                          {producto.name}
                        </Link>
                        {producto.sku && <p className="mt-0.5 font-mono text-xs text-slate-400">{producto.sku}</p>}
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {producto.is_kit && <Badge color="cyan">Kit</Badge>}
                          {producto.has_variants && <Badge color="cyan">Variantes</Badge>}
                          {producto.quote_only && <Badge color="cyan">Solo cotización</Badge>}
                          {problemas.length > 0 && (
                            <span title={problemas.join(' · ')}>
                              <Badge color="amber">Revisar clasificación</Badge>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{etiquetaClasificacion(producto)}</td>
                      <td className="px-4 py-3 text-slate-600">{producto.brand || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-800">{precioLista(producto)}</td>
                      <td className="px-4 py-3">
                        {producto.has_variants ? (
                          <span className={stockBajo ? 'font-bold text-red-600' : 'text-slate-700'}>{producto.stock}</span>
                        ) : (
                          <StockInlineEditor id={producto.id} nombre={producto.name} stock={producto.stock} />
                        )}
                        {stockBajo && (
                          <p className="mt-1 text-xs font-semibold text-red-600">{producto.stock <= 0 ? 'Agotado' : 'Stock bajo'}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={producto.active ? 'green' : 'slate'}>{producto.active ? 'Activo' : 'Oculto'}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <ProductQuickActions id={producto.id} nombre={producto.name} active={producto.active} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/productos" params={{ q: busqueda || undefined, categoria, marca, estado, stock }} />
          </div>
        </div>
      )}
    </div>
  )
}
