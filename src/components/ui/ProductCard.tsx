"use client";

import { MessageCircle, Settings2, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/lib/store';
import { useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatCOP } from '@/lib/utils';
import { whatsappUrl } from '@/lib/contacto';
import type { Product } from '@/types/product';
import { useCartToast } from '@/hooks/useCartToast';
import CartToast from './CartToast';

// --- ProductCard Component ---
export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const { toastProduct, mostrarToast, cerrarToast } = useCartToast();

  // Igual que en ProductDetail, quote_only tiene prioridad sobre has_variants
  const tieneVariantes = product.has_variants && !product.quote_only;

  const handleAddToCart = useCallback(() => {
    // Un producto con variantes nunca se agrega desde la tarjeta: hay que elegir modelo en la ficha
    if (product.has_variants) return;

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
  }, [addItem, product, mostrarToast]);

  const cotizacionWhatsappUrl = whatsappUrl(
    `Hola, quiero solicitar una cotización para: ${product.name}`
  );

  return (
    <>
      {/* Toast notification */}
      {toastProduct && (
        <CartToast
          product={toastProduct}
          onClose={cerrarToast}
        />
      )}

      {/* Card */}
      <article className="relative bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col">
        <Link href={`/productos/${product.id}`} className="flex flex-col flex-grow">
          <div className="aspect-square bg-slate-100 flex items-center justify-center relative">
            {product.is_kit && (
              <span className="absolute top-3 left-3 z-10 bg-taelco-azul text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-md">
                Kit Completo
              </span>
            )}
            {product.quote_only && (
              <span className="absolute top-3 right-3 z-10 bg-taelco-cian text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-md">
                Cotización
              </span>
            )}
            {tieneVariantes && (
              <span className="absolute top-3 right-3 z-10 bg-taelco-cian text-white text-[10px] font-black uppercase px-2 py-1 rounded shadow-md">
                Varios modelos
              </span>
            )}
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-contain p-6"
              />
            ) : (
              <div className="text-slate-300 font-medium text-center p-6">
                [ Foto del producto ]
              </div>
            )}
          </div>

          <div className="p-5 pb-0 flex flex-col flex-grow">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              {product.category}
            </span>
            <h3 className="text-lg font-bold text-slate-800 mb-2 leading-tight group-hover:text-blue-600 transition-colors">
              {product.name}
            </h3>

            <div className="mt-auto pt-4 flex items-end justify-between">
              <div>
                {product.quote_only ? (
                  <p className="text-2xl font-black text-taelco-carbon">
                    Bajo cotización
                  </p>
                ) : (
                  <>
                    {tieneVariantes && (
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Desde
                      </span>
                    )}
                    <p className="text-2xl font-black text-slate-900">
                      {formatCOP(product.price)}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </Link>

        <div className="px-5 pb-5 pt-4">
          {product.quote_only ? (
            <a
              href={cotizacionWhatsappUrl}
              data-origen="tarjeta_producto"
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 w-full bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle size={18} />
              Solicitar cotización
            </a>
          ) : tieneVariantes ? (
            // Hermano del <Link> de arriba (no hijo), así que no hay enlaces anidados
            <Link
              href={`/productos/${product.id}`}
              className="relative z-10 w-full bg-slate-900 hover:bg-blue-600 text-white font-bold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
            >
              <Settings2 size={18} />
              Elegir modelo
            </Link>
          ) : (
            <button
              onClick={handleAddToCart}
              className="relative z-10 w-full bg-slate-900 hover:bg-blue-600 text-white font-bold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
            >
              <ShoppingCart size={18} />
              Añadir al Carrito
            </button>
          )}
        </div>
      </article>
    </>
  );
}
