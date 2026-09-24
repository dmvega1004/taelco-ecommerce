'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import type { Product, ProductVariant } from '@/types/product'

type ActionResult = { ok: true } | { ok: false; error: string }
type DuplicarResult = { ok: true; id: string } | { ok: false; error: string }

const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// La tienda cachea las páginas hasta 5 minutos: se invalida todo el sitio para que un cambio de
// precio, stock o visibilidad se vea de inmediato, y además las rutas del panel.
function revalidarProductos(id?: string) {
  revalidatePath('/', 'layout')
  revalidatePath('/admin')
  revalidatePath('/admin/productos')
  if (id) revalidatePath(`/admin/productos/${id}`)
}

export async function alternarActivoProducto(id: string, activo: boolean): Promise<ActionResult> {
  await requireAdminSession()
  if (!REGEX_UUID.test(id) || typeof activo !== 'boolean') return { ok: false, error: 'Solicitud no válida.' }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('products').update({ active: activo }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'productos actions.alternarActivoProducto', error)
    return { ok: false, error: activo ? 'No pudimos activar el producto. Intenta de nuevo.' : 'No pudimos ocultar el producto. Intenta de nuevo.' }
  }

  revalidarProductos(id)
  return { ok: true }
}

// Stock en línea desde la lista: solo productos sin variantes (con variantes, el stock del producto
// es la suma de sus modelos y se edita en el formulario).
export async function actualizarStockProducto(id: string, stock: number): Promise<ActionResult> {
  await requireAdminSession()
  if (!REGEX_UUID.test(id)) return { ok: false, error: 'Solicitud no válida.' }
  if (!Number.isInteger(stock) || stock < 0) return { ok: false, error: 'El stock debe ser un número entero de 0 o más.' }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('products')
    .update({ stock })
    .eq('id', id)
    .eq('has_variants', false)
    .select('id')

  if (error) {
    console.error('[Supabase]', 'productos actions.actualizarStockProducto', error)
    return { ok: false, error: 'No pudimos guardar el stock. Intenta de nuevo.' }
  }
  if (!data || data.length === 0) {
    return { ok: false, error: 'Este producto tiene varios modelos: edita el stock de cada uno en su ficha.' }
  }

  revalidarProductos(id)
  return { ok: true }
}

// Copia oculta del producto y de sus variantes, sin SKU (un SKU identifica una sola referencia).
export async function duplicarProducto(id: string): Promise<DuplicarResult> {
  await requireAdminSession()
  if (!REGEX_UUID.test(id)) return { ok: false, error: 'Solicitud no válida.' }

  const admin = getSupabaseAdmin()
  const { data: original, error: errorProducto } = await admin.from('products').select('*').eq('id', id).maybeSingle<Product>()

  if (errorProducto) {
    console.error('[Supabase]', 'productos actions.duplicarProducto products.select', errorProducto)
    return { ok: false, error: 'No pudimos duplicar el producto. Intenta de nuevo.' }
  }
  if (!original) return { ok: false, error: 'El producto ya no existe.' }

  const { data: variantes, error: errorVariantes } = await admin
    .from('product_variants')
    .select('*')
    .eq('product_id', id)
    .order('sort_order', { ascending: true })
    .returns<ProductVariant[]>()

  if (errorVariantes) {
    console.error('[Supabase]', 'productos actions.duplicarProducto product_variants.select', errorVariantes)
    return { ok: false, error: 'No pudimos duplicar el producto. Intenta de nuevo.' }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, created_at: _creado, updated_at: _editado, ...campos } = original
  const { data: copia, error: errorCopia } = await admin
    .from('products')
    .insert({ ...campos, name: `${original.name} (copia)`, sku: null, active: false })
    .select('id')
    .single<{ id: string }>()

  if (errorCopia || !copia) {
    console.error('[Supabase]', 'productos actions.duplicarProducto products.insert', errorCopia)
    return { ok: false, error: 'No pudimos duplicar el producto. Intenta de nuevo.' }
  }

  if (variantes && variantes.length > 0) {
    const filas = variantes.map((variante) => ({
      product_id: copia.id,
      name: variante.name,
      sku: null,
      price: variante.price,
      stock: variante.stock,
      image_url: variante.image_url ?? null,
      specifications: variante.specifications ?? {},
      sort_order: variante.sort_order,
      active: variante.active,
    }))
    const { error: errorFilas } = await admin.from('product_variants').insert(filas)

    if (errorFilas) {
      console.error('[Supabase]', 'productos actions.duplicarProducto product_variants.insert', errorFilas)
      revalidarProductos()
      return {
        ok: false,
        error: `Se creó la copia oculta "${original.name} (copia)", pero sin sus modelos. Ábrela desde la lista y agrégalos antes de activarla.`,
      }
    }
  }

  revalidarProductos()
  return { ok: true, id: copia.id }
}
