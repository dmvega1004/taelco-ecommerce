// Datos y validación del formulario de producto del panel. La misma función valida en el navegador
// (para mostrar los errores junto a cada campo) y en la Server Action (que no confía en el cliente).

import { getSubcategoriaPorDbValue } from '@/lib/categorias'
import { marcaReconocida } from '@/lib/inventario'
import type { ProductDocument } from '@/types/product'

export const MAX_DESCRIPCION_CORTA = 200

export const TIPOS_DOCUMENTO = ['Ficha técnica', 'Manual', 'Guía rápida', 'Garantía', 'Certificado', 'Otro'] as const

export type EspecificacionPar = { clave: string; valor: string }

export type VarianteInput = {
  id?: string // solo variantes ya guardadas
  name: string
  sku: string
  price: number | null
  stock: number | null
  image_url: string | null
  sort_order: number | null
  active: boolean
  specifications: EspecificacionPar[]
}

export type ProductoInput = {
  name: string
  short_description: string
  description: string
  subcategory: string
  brand: string
  is_kit: boolean
  quote_only: boolean
  has_variants: boolean
  price: number | null
  stock: number | null
  sku: string
  variants: VarianteInput[]
  image_url: string | null
  gallery_urls: string[]
  specifications: string
  features: string
  includes: string
  technologies: string
  documents: ProductDocument[]
  active: boolean
}

// Claves de error: nombre del campo, "variants.{i}.{campo}" o "documents.{i}.{campo}"
export type ErroresProducto = Record<string, string>

const esEntero = (valor: unknown): valor is number => typeof valor === 'number' && Number.isInteger(valor)
const esUrl = (valor: unknown): valor is string => typeof valor === 'string' && /^https:\/\/\S+$/.test(valor)

export function validarProducto(input: ProductoInput): ErroresProducto {
  const errores: ErroresProducto = {}

  if (!input.name?.trim()) errores.name = 'El nombre es obligatorio.'
  else if (input.name.trim().length > 200) errores.name = 'El nombre no puede superar 200 caracteres.'

  if ((input.short_description ?? '').trim().length > MAX_DESCRIPCION_CORTA) {
    errores.short_description = `La descripción corta no puede superar ${MAX_DESCRIPCION_CORTA} caracteres.`
  }

  if (!getSubcategoriaPorDbValue(input.subcategory)) {
    errores.subcategory = input.subcategory
      ? 'Esta subcategoría no existe en el menú de la tienda. Elige una de la lista.'
      : 'Elige la subcategoría.'
  }
  if (!marcaReconocida(input.brand)) {
    errores.brand = input.brand ? 'Esta marca no está en la lista de marcas del sitio. Elige una de la lista.' : 'Elige la marca.'
  }

  // En cotización el precio es opcional (se guarda 0); en venta directa debe ser mayor que 0
  const errorPrecio = (precio: number | null): string | null => {
    if (precio === null) return input.quote_only ? null : 'El precio es obligatorio.'
    if (!esEntero(precio) || precio < 0) return 'El precio debe ser un número entero en pesos, sin puntos ni decimales.'
    if (precio === 0 && !input.quote_only) return 'El precio debe ser mayor que 0.'
    return null
  }
  const errorStock = (stock: number | null): string | null =>
    stock === null || !esEntero(stock) || stock < 0 ? 'El stock debe ser un número entero de 0 o más.' : null

  if (input.has_variants) {
    const variantes = Array.isArray(input.variants) ? input.variants : []
    if (!variantes.some((variante) => variante.active)) {
      errores.variants = 'Agrega al menos un modelo activo, o desmarca "Tiene varios modelos".'
    }

    const skusVistos = new Map<string, number>()
    variantes.forEach((variante, indice) => {
      const clave = (campo: string) => `variants.${indice}.${campo}`
      if (!variante.name?.trim()) errores[clave('name')] = 'El nombre del modelo es obligatorio.'

      const precio = errorPrecio(variante.price)
      if (precio) errores[clave('price')] = precio
      const stock = errorStock(variante.stock)
      if (stock) errores[clave('stock')] = stock
      if (variante.sort_order !== null && !esEntero(variante.sort_order)) errores[clave('sort_order')] = 'El orden debe ser un número entero.'
      if (variante.image_url && !esUrl(variante.image_url)) errores[clave('image_url')] = 'La foto del modelo no es válida.'

      const sku = variante.sku?.trim().toUpperCase()
      if (sku) {
        if (skusVistos.has(sku)) errores[clave('sku')] = `El SKU se repite con el modelo ${skusVistos.get(sku)! + 1}.`
        else skusVistos.set(sku, indice)
      }

      const clavesVistas = new Set<string>()
      ;(variante.specifications ?? []).forEach((par) => {
        const nombre = par.clave?.trim()
        if (!nombre && par.valor?.trim()) errores[clave('specifications')] = 'Cada especificación necesita un nombre.'
        if (nombre && clavesVistas.has(nombre.toLowerCase())) errores[clave('specifications')] = `La especificación "${nombre}" está repetida.`
        if (nombre) clavesVistas.add(nombre.toLowerCase())
      })
    })
  } else {
    const precio = errorPrecio(input.price)
    if (precio) errores.price = precio
    const stock = errorStock(input.stock)
    if (stock) errores.stock = stock
  }

  if (!input.image_url) errores.image_url = 'La imagen principal es obligatoria.'
  else if (!esUrl(input.image_url)) errores.image_url = 'La imagen principal no es válida.'
  if (!Array.isArray(input.gallery_urls) || !input.gallery_urls.every(esUrl)) errores.gallery_urls = 'Hay imágenes de la galería no válidas.'

  ;(Array.isArray(input.documents) ? input.documents : []).forEach((documento, indice) => {
    const clave = (campo: string) => `documents.${indice}.${campo}`
    if (!documento.nombre?.trim()) errores[clave('nombre')] = 'El nombre del documento es obligatorio.'
    if (!documento.tipo?.trim()) errores[clave('tipo')] = 'Elige el tipo de documento.'
    if (!esUrl(documento.url)) errores[clave('nombre')] = 'El archivo del documento no es válido. Vuelve a subirlo.'
    if (documento.paginas !== undefined && (!esEntero(documento.paginas) || documento.paginas <= 0)) {
      errores[clave('paginas')] = 'Las páginas deben ser un número entero mayor que 0.'
    }
  })

  return errores
}

export function paresAObjeto(pares: EspecificacionPar[]): Record<string, string> {
  return Object.fromEntries(
    pares.filter((par) => par.clave.trim()).map((par) => [par.clave.trim(), par.valor.trim()])
  )
}

export function objetoAPares(objeto: Record<string, string> | null | undefined): EspecificacionPar[] {
  return Object.entries(objeto ?? {}).map(([clave, valor]) => ({ clave, valor: String(valor) }))
}
