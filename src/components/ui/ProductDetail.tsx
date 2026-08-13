'use client'

import { useMemo, useState } from 'react'
import { ShieldCheck, Truck } from 'lucide-react'
import ProductGallery from './ProductGallery'
import ProductTabs from './ProductTabs'
import VariantSelector from './VariantSelector'
import AddToCartDetail from './AddToCartDetail'
import QuoteRequestBlock from './QuoteRequestBlock'
import { formatCOP } from '@/lib/utils'
import type { Product, ProductVariant } from '@/types/product'

type ProductDetailProps = {
  product: Product
  variants: ProductVariant[]
}

export default function ProductDetail({ product, variants }: ProductDetailProps) {
  const primeraDisponible = useMemo(
    () => variants.find((v) => v.stock > 0) ?? variants[0] ?? null,
    [variants]
  )
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(primeraDisponible)

  const baseImages = useMemo(
    () =>
      [product.image_url, ...(product.gallery_urls || [])].filter(
        (url): url is string => Boolean(url)
      ),
    [product.image_url, product.gallery_urls]
  )

  const images = useMemo(() => {
    if (selectedVariant?.image_url) {
      return [
        selectedVariant.image_url,
        ...baseImages.filter((url) => url !== selectedVariant.image_url),
      ]
    }
    return baseImages
  }, [selectedVariant, baseImages])

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 items-start">

        {/* Columna Izquierda: Galería de Imágenes Interactiva */}
        {/* La key fuerza a reiniciar el carrusel/índice al cambiar de modelo */}
        <ProductGallery images={images} key={selectedVariant?.id ?? 'base'} />

        {/* Columna Derecha: Información de Venta */}
        <div className="flex flex-col justify-center h-full">
          <div className="mb-2">
            <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              {product.category || 'Motorización'}
            </span>
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
            {product.name}
          </h1>

          {product.short_description && (
            <p className="text-lg text-slate-600 mb-4 leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Barra de Confianza Rápida */}
          <div className="flex flex-col gap-3 mb-8 bg-slate-50 p-4 rounded-lg border border-slate-100">
            <div className="flex items-center text-slate-600 gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <span className="font-medium">Garantía directa de fábrica</span>
            </div>
            <div className="flex items-center text-slate-600 gap-3">
              <Truck className="w-5 h-5 text-blue-600" />
              <span className="font-medium">Envío a nivel nacional</span>
            </div>
          </div>

          {product.quote_only ? (
            <QuoteRequestBlock product={product} />
          ) : product.has_variants ? (
            <VariantSelector
              product={product}
              variants={variants}
              selectedVariant={selectedVariant}
              onSelectVariant={setSelectedVariant}
            />
          ) : (
            <>
              <p className="text-3xl font-bold text-blue-600 mb-6">
                {formatCOP(product.price)}
              </p>
              <div className="mt-auto">
                <AddToCartDetail product={product} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bloque inferior: pestañas de contenido técnico */}
      <ProductTabs product={product} selectedVariant={selectedVariant} />
    </>
  )
}
