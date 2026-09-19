'use client'

import { useCartStore } from '../../lib/store'
import { ShoppingCart } from 'lucide-react'
import type { Product } from '@/types/product'
import { useCartToast } from '@/hooks/useCartToast'
import CartToast from './CartToast'

// Definimos qué datos recibe el botón
interface AddToCartDetailProps {
  product: Product
}

export default function AddToCartDetail({ product }: AddToCartDetailProps) {
  const addItem = useCartStore((state) => state.addItem)
  const { toastProduct, mostrarToast, cerrarToast } = useCartToast()
  const sinStock = product.stock <= 0

  const handleAddToCart = () => {
    if (sinStock) return

    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      stock: product.stock,
      image_url: product.image_url,
    });

    mostrarToast({
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });
  };

  return (
    <>
      {toastProduct && (
        <CartToast product={toastProduct} onClose={cerrarToast} />
      )}
      <button
        onClick={handleAddToCart}
        disabled={sinStock}
        className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed text-white font-semibold py-4 px-8 rounded-lg transition-colors duration-300 text-lg shadow-lg shadow-blue-600/30"
      >
        <ShoppingCart className="w-6 h-6" />
        {sinStock ? 'Agotado' : 'Añadir al Carrito'}
      </button>
    </>
  )
}
