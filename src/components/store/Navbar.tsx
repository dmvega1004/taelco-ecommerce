"use client"

import Link from "next/link";
import { ShoppingCart, User, Search, Menu, Phone } from "lucide-react";
import { useState, useEffect } from "react";
import Image from "next/image";
import { useCartStore } from "@/lib/store"; // Importamos el cerebro
import { CATEGORIAS } from "@/lib/categorias";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Estado para evitar el error de hidratación de Next.js
  const [isMounted, setIsMounted] = useState(false);
  
  // Extraemos la cantidad total del carrito
  const totalItems = useCartStore((state) => state.getTotalItems());

  // Confirmamos que el componente ya cargó en el navegador
  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
      {/* Top Bar Oscura - Estilo Industrial/Corporativo */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 md:px-8 flex justify-between items-center">
        <p className="hidden md:block font-medium tracking-wide">
          Ingeniería Premium y Respaldo Local en Automatización
        </p>
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <a href="#" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Phone size={14} className="text-blue-500" />
            <span className="font-semibold">Soporte Técnico: (+57)313 294 5368</span>
          </a>
        </div>
      </div>

      {/* Menú Principal Blanco */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
        
        {/* Logo TAELCO */}
        <Link href="/" className="flex items-center">
        <Image 
        src="/logo-taelco.png" 
        alt="TAELCO Logo"
        width={160} 
        height={50}
        className="w-auto h-auto object-contain" priority/>
        </Link>

       {/* Navegación de Escritorio (Desktop) */}
        <nav className="hidden md:flex gap-8 items-center font-semibold text-sm text-slate-600">
          {CATEGORIAS.map((categoria) => (
            <Link
              key={categoria.slug}
              href={`/categoria/${categoria.slug}`}
              className="hover:text-blue-600 transition-colors"
            >
              {categoria.nombre.toUpperCase()}
            </Link>
          ))}
          <Link href="/tienda" className="hover:text-blue-600 transition-colors">TIENDA</Link>
          <Link href="/servicios" className="hover:text-blue-600 transition-colors">SERVICIO TÉCNICO</Link>
        </nav>

        {/* Íconos de la Derecha (Carrito, Usuario, Buscador) */}
        <div className="flex items-center gap-5 text-slate-700">
          <button className="hover:text-blue-600 transition-colors hidden sm:block">
            <Search size={22} />
          </button>
          <Link href="/login" className="hover:text-blue-600 transition-colors hidden sm:block">
            <User size={22} />
          </Link>
          
          {/* Botón del Carrito con su indicador numérico dinámico */}
          <Link href="/carrito" className="flex items-center gap-1 hover:text-blue-600 transition-colors relative">
            <ShoppingCart size={24} />
            {isMounted && totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Botón de Menú para Celulares (Hamburguesa) */}
          <button
            className="md:hidden ml-2 text-slate-900 hover:text-blue-600"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu size={28} />
          </button>
        </div>
      </div>

      {/* Menú Desplegable para Celulares */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-slate-50 border-t border-slate-200 px-4 py-4 flex flex-col gap-4 text-slate-700 font-semibold text-sm">
          {CATEGORIAS.map((categoria) => (
            <Link
              key={categoria.slug}
              href={`/categoria/${categoria.slug}`}
              className="hover:text-blue-600 transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {categoria.nombre.toUpperCase()}
            </Link>
          ))}
          <Link href="/tienda" className="hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>TIENDA</Link>
          <Link href="/servicios" className="hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>SERVICIO TÉCNICO</Link>
        </div>
      )}
    </header>
  );
}