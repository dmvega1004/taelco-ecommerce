'use client'

import { useCartStore } from '../../lib/store'
import { ShoppingCart } from 'lucide-react'

// Definimos qué datos recibe el botón
interface AddToCartDetailProps {
  product: {
    id: string;
    name: string;
    price: number;
    image_url?: string;
  }
}

export default function AddToCartDetail({ product }: AddToCartDetailProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image_url: product.image_url,
    });
    alert(`¡${product.name} agregado al carrito con éxito!`);
  };

  return (
    <button
      onClick={handleAddToCart}
      className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors duration-300 text-lg shadow-lg shadow-blue-600/30"
    >
      <ShoppingCart className="w-6 h-6" />
      Añadir al Carrito
    </button>
  )
}