import { getSubcategoriaPorDbValue } from '@/lib/categorias'
import { MARCAS } from '@/lib/marcas'
import type { Product } from '@/types/product'

// Un producto con esta cantidad o menos cuenta como "stock bajo" (incluye los agotados).
// Los productos solo cotización no entran en las alertas: no se venden desde el inventario.
export const STOCK_BAJO = 2

export function tieneStockBajo(product: Pick<Product, 'stock' | 'quote_only'>): boolean {
  return !product.quote_only && product.stock <= STOCK_BAJO
}

export function marcaReconocida(brand: string | null | undefined): boolean {
  return Boolean(brand) && MARCAS.some((marca) => marca.dbValue === brand)
}

// Motivos por los que un producto no aparece donde debería en la tienda: una marca que no está en
// MARCAS no sale en /marcas y una subcategoría que no está en CATEGORIAS no sale en su categoría.
export function problemasClasificacion(
  product: Pick<Product, 'brand' | 'category' | 'subcategory' | 'is_kit'>
): string[] {
  const problemas: string[] = []
  if (!marcaReconocida(product.brand)) {
    problemas.push(product.brand ? `Marca "${product.brand}" no reconocida` : 'Sin marca')
  }
  const ubicacion = getSubcategoriaPorDbValue(product.subcategory)
  if (!ubicacion) {
    // Un kit sin subcategoría sigue visible en Kits
    if (product.subcategory || !product.is_kit) {
      problemas.push(product.subcategory ? `Subcategoría "${product.subcategory}" no existe` : 'Sin subcategoría')
    }
  } else if (ubicacion.subcategoria.dbCategory !== product.category) {
    problemas.push(`La categoría "${product.category}" no corresponde a la subcategoría`)
  }
  return problemas
}

// "Motores › Motores para Portones Corredizos"; si no se reconoce, los valores guardados tal cual
export function etiquetaClasificacion(product: Pick<Product, 'category' | 'subcategory'>): string {
  const ubicacion = getSubcategoriaPorDbValue(product.subcategory)
  if (ubicacion) return `${ubicacion.categoria.nombre} › ${ubicacion.subcategoria.nombre}`
  return [product.category, product.subcategory].filter(Boolean).join(' › ') || '—'
}

