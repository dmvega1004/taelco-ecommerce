"use client";

import { ShoppingCart, CheckCircle2, X } from 'lucide-react';
import { useCartStore } from '@/lib/store';
import { useState, useCallback } from 'react';
import Link from 'next/link';

type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  is_kit: boolean;
  image_url?: string;
};

// --- Toast Component ---
type ToastProps = {
  product: Pick<Product, 'name' | 'price' | 'image_url'>;
  onClose: () => void;
};

function CartToast({ product, onClose }: ToastProps) {
  return (
    <div
      className="
        fixed bottom-6 right-6 z-50
        flex items-center gap-4
        bg-slate-900 text-white
        rounded-xl shadow-2xl
        px-4 py-3 pr-3
        min-w-[280px] max-w-[340px]
        animate-slide-in
        border border-slate-700
      "
      role="status"
      aria-live="polite"
    >
      {/* Product thumbnail or icon */}
      <div className="flex-shrink-0 bg-slate-800 rounded-lg w-12 h-12 flex items-center justify-center overflow-hidden border border-slate-700">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-contain"
          />
        ) : (
          <ShoppingCart size={20} className="text-blue-400" />
        )}
      </div>

      {/* Text content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <CheckCircle2 size={14} className="text-blue-400 flex-shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
            Añadido al carrito
          </span>
        </div>
        <p className="text-sm font-semibold text-white leading-tight truncate">
          {product.name}
        </p>
        <p className="text-xs text-slate-400 mt-0.5 font-medium">
          ${product.price.toLocaleString('es-CO')}
        </p>
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className="flex-shrink-0 p-1.5 rounded-lg hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
        aria-label="Cerrar notificación"
      >
        <X size={16} />
      </button>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] rounded-b-xl bg-slate-700 overflow-hidden">
        <div className="h-full bg-blue-500 animate-shrink-bar" />
      </div>
    </div>
  );
}

// --- ProductCard Component ---
export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [showToast, setShowToast] = useState(false);

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image_url: product.image_url,
    });

    // Show toast and auto-dismiss after 3s
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3200);
  }, [addItem, product]);

  return (
    <>
      {/* Toast notification */}
      {showToast && (
        <CartToast
          product={product}
          onClose={() => setShowToast(false)}
        />
      )}

      {/* Card */}
      <Link href={`/productos/${product.id}`} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col">
        <div className="aspect-square bg-slate-100 p-6 flex items-center justify-center relative">
          {product.is_kit && (
            <span className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] font-black uppercase px-2 py-1 rounded">
              Kit Completo
            </span>
          )}
          <div className="text-slate-300 font-medium text-center">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="max-w-full h-auto object-contain"
              />
            ) : (
              "[ Foto del producto ]"
            )}
          </div>
        </div>

        <div className="p-5 flex flex-col flex-grow">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            {product.category}
          </span>
          <h3 className="text-lg font-bold text-slate-800 mb-2 leading-tight group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>

          <div className="mt-auto pt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl font-black text-slate-900">
                ${product.price.toLocaleString('es-CO')}
              </p>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="w-full mt-4 bg-slate-900 hover:bg-blue-600 text-white font-bold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
          >
            <ShoppingCart size={18} />
            Añadir al Carrito
          </button>
        </div>
      </Link>
    </>
  );
}
