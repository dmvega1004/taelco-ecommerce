'use client'

import { useEffect } from 'react'
import { useCartStore } from '@/lib/store'

// La orden ya quedó registrada: al llegar a la confirmación el carrito se vacía
export default function ClearCartOnMount() {
  const clearCart = useCartStore((state) => state.clearCart)

  useEffect(() => {
    clearCart()
  }, [clearCart])

  return null
}
