'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { getSubcategoriaPorDbValue } from '@/lib/categorias'
import {
  paresAObjeto,
  validarProducto,
  type ErroresProducto,
  type ProductoInput,
  type VarianteInput,
} from '@/lib/producto-form'
import type { Product, ProductDocument, ProductVariant } from '@/types/product'

type ActionResult = { ok: true } | { ok: false; error: string }
type DuplicarResult = { ok: true; id: string } | { ok: false; error: string }
// Con id y error a la vez: el producto quedó creado pero algo posterior falló; el formulario
// pasa a editar ese producto para no crear un duplicado al reintentar.
export type GuardarProductoResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: ErroresProducto; id?: string }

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


// ── Guardar producto (formulario) ──

const texto = (valor: unknown, max = 20000): string => (typeof valor === 'string' ? valor.trim().slice(0, max) : '')
const numeroONulo = (valor: unknown): number | null => (typeof valor === 'number' && Number.isFinite(valor) ? valor : null)
const booleano = (valor: unknown): boolean => valor === true

// El cliente puede enviar cualquier cosa: se reconstruye el objeto con tipos seguros antes de validar
function normalizarInput(raw: ProductoInput): ProductoInput {
  const variantes: VarianteInput[] = (Array.isArray(raw?.variants) ? raw.variants : []).slice(0, 50).map((v) => ({
    id: typeof v?.id === 'string' && REGEX_UUID.test(v.id) ? v.id : undefined,
    name: texto(v?.name, 200),
    sku: texto(v?.sku, 80),
    price: numeroONulo(v?.price),
    stock: numeroONulo(v?.stock),
    image_url: texto(v?.image_url, 1000) || null,
    sort_order: numeroONulo(v?.sort_order),
    active: booleano(v?.active),
    specifications: (Array.isArray(v?.specifications) ? v.specifications : []).slice(0, 60).map((par) => ({
      clave: texto(par?.clave, 120),
      valor: texto(par?.valor, 500),
    })),
  }))

  const documentos: ProductDocument[] = (Array.isArray(raw?.documents) ? raw.documents : []).slice(0, 30).map((d) => ({
    nombre: texto(d?.nombre, 200),
    tipo: texto(d?.tipo, 60),
    url: texto(d?.url, 1000),
    ...(texto(d?.peso, 30) ? { peso: texto(d?.peso, 30) } : {}),
    ...(numeroONulo(d?.paginas) !== null ? { paginas: numeroONulo(d?.paginas)! } : {}),
  }))

  return {
    name: texto(raw?.name, 300),
    short_description: texto(raw?.short_description, 1000),
    description: texto(raw?.description),
    subcategory: texto(raw?.subcategory, 200),
    brand: texto(raw?.brand, 100),
    is_kit: booleano(raw?.is_kit),
    quote_only: booleano(raw?.quote_only),
    has_variants: booleano(raw?.has_variants),
    price: numeroONulo(raw?.price),
    stock: numeroONulo(raw?.stock),
    sku: texto(raw?.sku, 80),
    variants: variantes,
    image_url: texto(raw?.image_url, 1000) || null,
    gallery_urls: (Array.isArray(raw?.gallery_urls) ? raw.gallery_urls : []).slice(0, 30).map((url) => texto(url, 1000)),
    specifications: texto(raw?.specifications),
    features: texto(raw?.features),
    includes: texto(raw?.includes),
    technologies: texto(raw?.technologies),
    documents: documentos,
    active: booleano(raw?.active),
  }
}

function filaVariante(variante: VarianteInput, indice: number) {
  return {
    name: variante.name,
    sku: variante.sku || null,
    price: variante.price ?? 0,
    stock: variante.stock ?? 0,
    image_url: variante.image_url,
    specifications: paresAObjeto(variante.specifications),
    sort_order: variante.sort_order ?? indice,
    active: variante.active,
  }
}

// Primero el producto y luego sus variantes. Supabase no ofrece una transacción desde aquí, así
// que si falla un paso posterior el mensaje dice exactamente qué quedó guardado.
export async function guardarProducto(id: string | null, raw: ProductoInput): Promise<GuardarProductoResult> {
  await requireAdminSession()
  if (id !== null && !REGEX_UUID.test(id)) return { ok: false, error: 'Solicitud no válida.' }

  const input = normalizarInput(raw)
  const fieldErrors = validarProducto(input)
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: 'Revisa los campos marcados.', fieldErrors }
  }

  const admin = getSupabaseAdmin()
  const ubicacion = getSubcategoriaPorDbValue(input.subcategory)!

  // Variantes ya guardadas de este producto: solo esas se pueden actualizar
  let existentes: Pick<ProductVariant, 'id'>[] = []
  if (id) {
    const { data, error } = await admin.from('product_variants').select('id').eq('product_id', id).returns<Pick<ProductVariant, 'id'>[]>()
    if (error) {
      console.error('[Supabase]', 'productos actions.guardarProducto product_variants.select', error)
      return { ok: false, error: 'No pudimos guardar el producto. Intenta de nuevo; no se guardó ningún cambio.' }
    }
    existentes = data ?? []
  }
  const idsExistentes = new Set(existentes.map((variante) => variante.id))
  if (input.variants.some((variante) => variante.id && !idsExistentes.has(variante.id))) {
    return { ok: false, error: 'Uno de los modelos ya no pertenece a este producto. Recarga la página; no se guardó ningún cambio.' }
  }

  // Con variantes, precio y stock del producto salen de los modelos activos
  const activas = input.variants.filter((variante) => variante.active)
  const precio = input.has_variants
    ? Math.min(...activas.map((variante) => variante.price ?? 0))
    : input.price ?? 0
  const stock = input.has_variants ? activas.reduce((total, variante) => total + (variante.stock ?? 0), 0) : input.stock ?? 0

  const filaProducto = {
    name: input.name,
    short_description: input.short_description || null,
    description: input.description,
    category: ubicacion.subcategoria.dbCategory,
    subcategory: ubicacion.subcategoria.dbValue,
    brand: input.brand,
    is_kit: input.is_kit,
    quote_only: input.quote_only,
    has_variants: input.has_variants,
    price: precio,
    stock,
    sku: input.has_variants ? null : input.sku || null,
    image_url: input.image_url,
    gallery_urls: input.gallery_urls,
    specifications: input.specifications || null,
    features: input.features || null,
    includes: input.includes || null,
    technologies: input.technologies || null,
    documents: input.documents,
    active: input.active,
  }

  let productoId = id
  if (id) {
    const { data, error } = await admin.from('products').update(filaProducto).eq('id', id).select('id')
    if (error || !data || data.length === 0) {
      console.error('[Supabase]', 'productos actions.guardarProducto products.update', error)
      return {
        ok: false,
        error: error ? 'No pudimos guardar el producto. Intenta de nuevo; no se guardó ningún cambio.' : 'El producto ya no existe.',
      }
    }
  } else {
    const { data, error } = await admin.from('products').insert(filaProducto).select('id').single<{ id: string }>()
    if (error || !data) {
      console.error('[Supabase]', 'productos actions.guardarProducto products.insert', error)
      return { ok: false, error: 'No pudimos crear el producto. Intenta de nuevo; no se guardó nada.' }
    }
    productoId = data.id
  }

  const errorVariantes = await guardarVariantes(productoId!, input, idsExistentes)
  revalidarProductos(productoId!)

  if (errorVariantes) {
    return {
      ok: false,
      id: productoId!,
      error: `${id ? 'Los datos del producto se guardaron' : 'El producto se creó'}, pero ${errorVariantes} Revisa los modelos y vuelve a guardar.`,
    }
  }

  return { ok: true, id: productoId! }
}

// Devuelve null si todo salió bien, o la parte del mensaje que explica qué no se guardó
async function guardarVariantes(productoId: string, input: ProductoInput, idsExistentes: Set<string>): Promise<string | null> {
  const admin = getSupabaseAdmin()

  // Sin variantes: las guardadas se desactivan (pueden tener pedidos) y las filas nuevas se descartan
  if (!input.has_variants) {
    if (idsExistentes.size === 0) return null
    const { error } = await admin.from('product_variants').update({ active: false }).eq('product_id', productoId)
    if (error) {
      console.error('[Supabase]', 'productos actions.guardarVariantes desactivar', error)
      return 'no pudimos desactivar sus modelos anteriores.'
    }
    return null
  }

  const actualizaciones = input.variants
    .map((variante, indice) => ({ variante, indice }))
    .filter(({ variante }) => variante.id)
  const nuevas = input.variants
    .map((variante, indice) => ({ variante, indice }))
    .filter(({ variante }) => !variante.id)

  const resultados = await Promise.all(
    actualizaciones.map(({ variante, indice }) =>
      admin.from('product_variants').update(filaVariante(variante, indice)).eq('id', variante.id!).eq('product_id', productoId)
    )
  )
  const fallidas = resultados.filter((resultado) => resultado.error)
  fallidas.forEach((resultado) => console.error('[Supabase]', 'productos actions.guardarVariantes update', resultado.error))

  // Una variante guardada nunca se borra: si no llegó en el formulario, se desactiva
  const enviadas = new Set(actualizaciones.map(({ variante }) => variante.id))
  const faltantes = [...idsExistentes].filter((idVariante) => !enviadas.has(idVariante))
  if (faltantes.length > 0) {
    const { error } = await admin.from('product_variants').update({ active: false }).in('id', faltantes)
    if (error) console.error('[Supabase]', 'productos actions.guardarVariantes desactivar faltantes', error)
  }

  let errorNuevas = false
  if (nuevas.length > 0) {
    const { error } = await admin
      .from('product_variants')
      .insert(nuevas.map(({ variante, indice }) => ({ ...filaVariante(variante, indice), product_id: productoId })))
    if (error) {
      console.error('[Supabase]', 'productos actions.guardarVariantes insert', error)
      errorNuevas = true
    }
  }

  if (fallidas.length > 0 && errorNuevas) return 'no pudimos guardar los cambios de los modelos existentes ni los modelos nuevos.'
  if (fallidas.length > 0) return `no pudimos guardar los cambios de ${fallidas.length} modelo(s) existente(s).`
  if (errorNuevas) return 'no pudimos agregar los modelos nuevos.'
  return null
}
