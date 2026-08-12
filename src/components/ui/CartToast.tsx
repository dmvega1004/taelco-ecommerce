"use client";

import { ShoppingCart, CheckCircle2, X } from "lucide-react";
import Image from "next/image";
import { formatCOP } from "@/lib/utils";
import type { Product } from "@/types/product";

type CartToastProps = {
  product: Pick<Product, "name" | "price" | "image_url">;
  onClose: () => void;
};

export default function CartToast({ product, onClose }: CartToastProps) {
  return (
    <div
      className="
        fixed bottom-24 sm:bottom-28 right-6 z-50
        flex items-center gap-4
        bg-slate-900 text-white
        rounded-xl shadow-2xl
        px-4 py-3 pr-3
        w-[calc(100vw-3rem)] sm:w-auto sm:min-w-[280px] sm:max-w-[340px]
        animate-slide-in
        border border-slate-700
      "
      role="status"
      aria-live="polite"
    >
      {/* Product thumbnail or icon */}
      <div className="flex-shrink-0 bg-slate-800 rounded-lg w-12 h-12 flex items-center justify-center overflow-hidden border border-slate-700">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            width={48}
            height={48}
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
          {formatCOP(product.price)}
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
