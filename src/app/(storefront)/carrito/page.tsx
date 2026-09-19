"use client"

import { useCartStore } from "@/lib/store";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Package } from "lucide-react";
import { formatCOP } from "@/lib/utils";
import { useHasMounted } from "@/hooks/useHasMounted";

export default function CarritoPage() {
  const { items, removeItem, updateQuantity, clearCart, getTotalItems } = useCartStore();
  const isMounted = useHasMounted();

  // Evita el error de hidratación de Next.js
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const envio = subtotal > 500000 ? 0 : 25000;
  const total = subtotal + envio;

  // ─── CARRITO VACÍO ────────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
        <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center mb-6">
          <ShoppingBag size={40} className="text-slate-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Tu carrito está vacío</h2>
        <p className="text-slate-500 mb-8 max-w-sm">
          Aún no has agregado ningún producto. Explora nuestro catálogo de automatización y control de acceso.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#1E88E5] hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
        >
          <ArrowLeft size={18} />
          Ver productos
        </Link>
      </div>
    );
  }

  // ─── CARRITO CON PRODUCTOS ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">

        {/* Encabezado */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Mi Carrito</h1>
            <p className="text-slate-500 mt-1 text-sm">
              {getTotalItems()} {getTotalItems() === 1 ? "producto" : "productos"}
            </p>
          </div>
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors"
          >
            <ArrowLeft size={16} />
            Seguir comprando
          </Link>
        </div>

        {/* Layout de dos columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

          {/* ── COLUMNA IZQUIERDA: Lista de productos ── */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {items.map((item) => {
              const enTope = item.quantity >= item.stock;

              return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex gap-4 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Imagen del producto */}
                <Link
                  href={`/productos/${item.productId}`}
                  className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-lg bg-slate-100 overflow-hidden relative border border-slate-200"
                >
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package size={32} className="text-slate-400" />
                    </div>
                  )}
                </Link>

                {/* Info del producto */}
                <div className="flex flex-col justify-between flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-800 text-sm sm:text-base leading-snug truncate">
                        <Link href={`/productos/${item.productId}`} className="hover:text-blue-600 transition-colors">
                          {item.name}
                        </Link>
                      </h3>
                      {item.variantName && (
                        <p className="text-xs text-slate-500 mt-0.5">{item.variantName}</p>
                      )}
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-mono bg-[#82B2B8]/10 text-[#82B2B8]">
                        SKU: {item.sku ?? item.productId}
                      </span>
                      <p className="text-[#1E88E5] font-bold text-base sm:text-lg mt-1">
                        {formatCOP(item.price)}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors flex-shrink-0 p-1 rounded-lg hover:bg-red-50"
                      aria-label="Eliminar producto"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {/* Control de cantidad + subtotal por ítem */}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm transition-all text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
                          aria-label="Reducir cantidad"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center font-bold text-slate-800 text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={enTope}
                          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm transition-all text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:shadow-none"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      {enTope && (
                        <p className="text-xs font-medium text-taelco-cian-dark">Máximo disponible</p>
                      )}
                    </div>
                    <p className="text-slate-600 text-sm font-medium">
                      Subtotal:{" "}
                      <span className="text-slate-900 font-bold">
                        {formatCOP(item.price * item.quantity)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
              );
            })}

            {/* Botón vaciar carrito */}
            <button
              onClick={clearCart}
              className="self-start mt-1 text-sm text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1.5"
            >
              <Trash2 size={14} />
              Vaciar carrito
            </button>
          </div>

          {/* ── COLUMNA DERECHA: Resumen de compra ── */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sticky top-28">
              <h2 className="text-lg font-bold text-slate-900 mb-5 pb-4 border-b border-slate-100">
                Resumen del pedido
              </h2>

              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({getTotalItems()} productos)</span>
                  <span className="font-medium text-slate-800">{formatCOP(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Envío estimado</span>
                  <span className={`font-medium ${envio === 0 ? "text-green-600" : "text-slate-800"}`}>
                    {envio === 0 ? "¡Gratis!" : formatCOP(envio)}
                  </span>
                </div>

                {/* Barra de progreso de envío gratis */}
                {envio > 0 && (
                  <div className="mt-1 bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <p className="text-xs text-slate-500 mb-2">
                      Agrega{" "}
                      <span className="font-semibold text-slate-700">
                        {formatCOP(500000 - subtotal)}
                      </span>{" "}
                      más y obtén envío gratis
                    </p>
                    <div className="w-full bg-slate-200 rounded-full h-1.5">
                      <div
                        className="bg-[#1E88E5] h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((subtotal / 500000) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Total */}
                <div className="flex justify-between pt-4 mt-1 border-t border-slate-200">
                  <span className="font-bold text-slate-900 text-base">Total</span>
                  <span className="font-bold text-slate-900 text-xl">{formatCOP(total)}</span>
                </div>
              </div>

              {/* Indicador de tiempo de entrega */}
              <div className="mt-5 flex items-center gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2.5 border border-slate-100">
                <Package size={16} className="text-[#82B2B8] flex-shrink-0" />
                <span>Entrega estimada: <strong className="text-slate-800">3–5 días hábiles</strong></span>
              </div>

              {/* Botón principal */}
              <Link
                href="/checkout"
                className="mt-3 w-full inline-flex items-center justify-center gap-2 bg-[#1E88E5] hover:bg-blue-700 active:bg-blue-800 text-white font-bold py-4 rounded-xl transition-colors text-base shadow-md shadow-blue-200"
              >
                <ShoppingBag size={20} />
                Proceder al Pago
              </Link>

              {/* Botón secundario B2B */}
              <button className="mt-3 w-full inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-[#82B2B8] hover:bg-[#82B2B8]/5 hover:text-[#82B2B8] text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm">
                Solicitar Cotización Empresarial
              </button>

              {/* Nota de seguridad */}
              <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                <span>🔒</span> Pago 100% seguro y encriptado
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}