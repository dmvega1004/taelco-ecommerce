import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Definimos qué datos guardaremos en cada ítem del carrito
export type CartItem = {
  id: string;          // identificador único de la línea: variantId si existe, si no productId
  productId: string;   // siempre el UUID del producto, para enlazar a /productos/[id]
  variantId?: string;
  variantName?: string;
  sku?: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
}

// Forma de los ítems guardados por versiones anteriores del carrito (sin productId/variante)
type CartItemV1 = {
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
        // Verificamos si esta línea (producto o variante puntual) ya está en el carrito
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
      version: 2,
      // Los carritos guardados antes de soportar variantes no tienen `productId`.
      // Sin esta migración, sus enlaces a /productos/[id] quedarían rotos.
      migrate: (persistedState, version) => {
        const state = persistedState as { items?: CartItemV1[] } | undefined;

        if (version < 2) {
          return {
            ...state,
            items: (state?.items ?? []).map((item) => ({
              ...item,
              productId: item.id,
            })),
          } as CartState;
        }

        return persistedState as CartState;
      },
    }
  )
);
