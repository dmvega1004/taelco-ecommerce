import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Definimos qué datos guardaremos en cada ítem del carrito
export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
}

// Definimos las acciones que nuestro carrito podrá hacer
interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  getTotalItems: () => number; // <--- Agrega esto
  updateQuantity: (id: string, quantity: number) => void;
}

// Creamos la tienda (store) con persistencia local
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
      updateQuantity: (id, quantity) => set((state) => ({
  items: state.items.map((i) =>
    i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i
  ),
})),
      
      addItem: (item) => set((state) => {
        // Verificamos si el producto ya está en el carrito
        const existingItem = state.items.find((i) => i.id === item.id);
        if (existingItem) {
          // Si existe, le sumamos 1 a la cantidad
          return {
            items: state.items.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          };
        }
        // Si no existe, lo agregamos con cantidad 1
        return { items: [...state.items, { ...item, quantity: 1 }] };
      }),
      
      removeItem: (id) => set((state) => ({
        items: state.items.filter((i) => i.id !== id)
      })),
      
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'taelco-cart-storage', // Nombre que tendrá en el LocalStorage
    }
  )
);