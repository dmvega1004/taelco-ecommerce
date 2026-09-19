'use client'

import { useCallback } from 'react'
import { ShoppingCart, CheckCircle2, XCircle } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import { useCartToast } from '@/hooks/useCartToast'
import CartToast from './CartToast'
import { formatCOP } from '@/lib/utils'
import type { Product, ProductVariant } from '@/types/product'

type VariantSelectorProps = {
  product: Product
  variants: ProductVariant[]
  selectedVariant: ProductVariant | null
  onSelectVariant: (variant: ProductVariant) => void
}

export default function VariantSelector({
  product,
  variants,
  selectedVariant,
  onSelectVariant,
}: VariantSelectorProps) {
  const addItem = useCartStore((state) => state.addItem)
  const { toastProduct, mostrarToast, cerrarToast } = useCartToast()

  const sinStock = !selectedVariant || selectedVariant.stock <= 0

  const handleAddToCart = useCallback(() => {
    if (!selectedVariant || selectedVariant.stock <= 0) return

    const imagen = selectedVariant.image_url || product.image_url
    const nombreCompuesto = `${product.name} — ${selectedVariant.name}`

    addItem({
      id: selectedVariant.id,
      productId: product.id,
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      sku: selectedVariant.sku,
      name: product.name,
      price: selectedVariant.price,
      quantity: 1,
      stock: selectedVariant.stock,
      image_url: imagen,
    });

    mostrarToast({
      name: nombreCompuesto,
      price: selectedVariant.price,
      image_url: imagen,
    });
  }, [addItem, product, selectedVariant, mostrarToast]);

  return (
    <div className="mb-6">
      {toastProduct && (
        <CartToast product={toastProduct} onClose={cerrarToast} />
      )}

      <p className="text-sm font-bold text-slate-700 mb-3">Elige el modelo</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {variants.map((variant) => {
          const isSelected = selectedVariant?.id === variant.id
          const agotado = variant.stock <= 0

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelectVariant(variant)}
              className={`text-left rounded-xl border-2 p-4 transition-colors ${
                isSelected
                  ? 'border-taelco-azul bg-taelco-azul/5'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              } ${agotado ? 'opacity-60' : ''}`}
            >
              <p className="font-bold text-slate-900 text-sm mb-1 leading-snug">
                {variant.name}
              </p>
              <p className="font-mono text-[11px] text-slate-500 mb-2">
                {variant.sku}
              </p>
              <p className="font-bold text-taelco-azul text-sm">
                {formatCOP(variant.price)}
              </p>
            </button>
          )
        })}
      </div>

      {selectedVariant && (
        <>
          <p className="text-3xl font-bold text-blue-600 mb-2">
            {formatCOP(selectedVariant.price)}
          </p>
          <p className="font-mono text-xs text-slate-400 mb-3">
            SKU: {selectedVariant.sku}
          </p>

          <div className="mb-6">
            {selectedVariant.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-600">
                <CheckCircle2 size={16} />
                En stock ({selectedVariant.stock} unidades)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600">
                <XCircle size={16} />
                Agotado
              </span>
            )}
          </div>
        </>
      )}

      <button
        onClick={handleAddToCart}
        disabled={sinStock}
        className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed text-white font-semibold py-4 px-8 rounded-lg transition-colors duration-300 text-lg shadow-lg shadow-blue-600/30"
      >
        <ShoppingCart className="w-6 h-6" />
        {sinStock ? 'Agotado' : 'Añadir al Carrito'}
      </button>
    </div>
  )
}
