import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { track } from '@/lib/analytics'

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
  stock: number;       // unidades disponibles de esta línea (de la variante si aplica); tope de la cantidad
  image_url?: string;
}

// Forma de los ítems guardados por versiones anteriores del carrito (sin productId/variante/stock)
type PersistedItem = Omit<CartItem, 'productId' | 'stock'> & {
  productId?: string;
  stock?: number;
}

// Stock asignado a ítems guardados antes de que el carrito conociera el stock.
// Es alto a propósito: no debe recortar carritos existentes; se corrige al volver a agregar el producto.
const DEFAULT_STOCK = 999;

// Un ítem siempre puede tener al menos 1 unidad, aunque el stock reportado sea 0
const limiteDe = (stock: number) => Math.max(1, stock);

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
          i.id === id
            ? { ...i, quantity: Math.min(Math.max(1, quantity), limiteDe(i.stock)) }
            : i
        ),
      })),

      addItem: (item) => {
        track('add_to_cart', {
          currency: 'COP',
          value: item.price,
          items: [{
            item_id: item.productId,
            item_name: item.name,
            item_variant: item.variantName,
            price: item.price,
            quantity: 1,
          }],
        });
        set((state) => {
          // Verificamos si esta línea (producto o variante puntual) ya está en el carrito
          const existingItem = state.items.find((i) => i.id === item.id);
          if (existingItem) {
            // Si existe, sumamos 1 sin superar el stock. Se adopta el stock recién recibido
            // porque viene de la ficha del producto y es más fresco que el guardado.
            return {
              items: state.items.map((i) =>
                i.id === item.id
                  ? { ...i, stock: item.stock, quantity: Math.min(i.quantity + 1, limiteDe(item.stock)) }
                  : i
              ),
            };
          }
          // Si no existe, lo agregamos con cantidad 1
          return { items: [...state.items, { ...item, quantity: 1 }] };
        });
      },

      removeItem: (id) => set((state) => ({
        items: state.items.filter((i) => i.id !== id)
      })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'taelco-cart-storage', // Nombre que tendrá en el LocalStorage
      version: 3,
      // v2: los carritos anteriores a las variantes no tienen `productId`; sin él,
      //     sus enlaces a /productos/[id] quedarían rotos.
      // v3: los carritos anteriores a la validación de stock no tienen `stock`.
      migrate: (persistedState, version) => {
        const state = persistedState as { items?: PersistedItem[] } | undefined;
        let items = state?.items ?? [];

        if (version < 2) {
          items = items.map((item) => ({ ...item, productId: item.productId ?? item.id }));
        }

        if (version < 3) {
          items = items.map((item) => ({ ...item, stock: item.stock ?? DEFAULT_STOCK }));
        }

        return { ...state, items } as CartState;
      },
    }
  )
);
