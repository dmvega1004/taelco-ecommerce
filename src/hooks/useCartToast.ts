"use client";

import { useCallback, useEffect, useState } from "react";
import type { Product } from "@/types/product";

type ToastProduct = Pick<Product, "name" | "price" | "image_url">;

const TOAST_DURATION_MS = 3200;

export function useCartToast() {
  const [toastProduct, setToastProduct] = useState<ToastProduct | null>(null);

  const mostrarToast = useCallback((product: ToastProduct) => {
    setToastProduct(product);
  }, []);

  const cerrarToast = useCallback(() => {
    setToastProduct(null);
  }, []);

  useEffect(() => {
    if (!toastProduct) return;

    const timeoutId = setTimeout(() => {
      setToastProduct(null);
    }, TOAST_DURATION_MS);

    return () => clearTimeout(timeoutId);
  }, [toastProduct]);

  return { toastProduct, mostrarToast, cerrarToast };
}
