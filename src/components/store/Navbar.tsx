"use client"

import Link from "next/link";
import { ShoppingCart, Search, Menu, Phone, ChevronDown } from "lucide-react";
import { useRef, useState } from "react";
import Image from "next/image";
import { useCartStore } from "@/lib/store"; // Importamos el cerebro
import { CATEGORIAS, type CategoriaDef } from "@/lib/categorias";
import { useHasMounted } from "@/hooks/useHasMounted";
import SearchBar from "./SearchBar";
import { FacebookIcon, InstagramIcon } from "@/components/icons/SocialIcons";
import { CONTACTO, whatsappUrl } from "@/lib/contacto";

const DROPDOWN_CLOSE_DELAY_MS = 200;

function CategoriaNavItem({ categoria }: { categoria: CategoriaDef }) {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tieneSubcategorias = categoria.subcategorias.length > 0;

  const abrir = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setIsOpen(true);
  };

  // Zona de tolerancia: retrasa el cierre para que el mouse pueda
  // desplazarse desde el enlace hasta el panel sin que se cierre de golpe.
  const cerrarConTolerancia = () => {
    closeTimeoutRef.current = setTimeout(() => setIsOpen(false), DROPDOWN_CLOSE_DELAY_MS);
  };

  const cerrarPorFoco = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsOpen(false);
    }
  };

  if (!tieneSubcategorias) {
    return (
      <Link href={`/categoria/${categoria.slug}`} className="hover:text-blue-600 transition-colors">
        {categoria.nombre.toUpperCase()}
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={abrir}
      onMouseLeave={cerrarConTolerancia}
      onFocus={abrir}
      onBlur={cerrarPorFoco}
    >
      <Link
        href={`/categoria/${categoria.slug}`}
        className="flex items-center gap-1 hover:text-blue-600 transition-colors"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {categoria.nombre.toUpperCase()}
        <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </Link>

      {/* Panel desplegable de subcategorías */}
      <div
        className={`absolute left-0 top-full w-72 pt-3 transition-all duration-200 ${
          isOpen
            ? "opacity-100 translate-y-0 visible pointer-events-auto"
            : "opacity-0 -translate-y-1 invisible pointer-events-none"
        }`}
      >
        <div className="bg-white rounded-xl shadow-xl border border-slate-100 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-2">
            {categoria.nombre}
          </p>
          <ul className="flex flex-col">
            {categoria.subcategorias.map((sub) => (
              <li key={sub.slug}>
                <Link
                  href={`/categoria/${categoria.slug}/${sub.slug}`}
                  className="block px-2 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-taelco-cian/10 hover:text-taelco-azul transition-colors"
                >
                  {sub.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={`/categoria/${categoria.slug}`}
            className="block mt-1 px-2 pt-3 border-t border-slate-100 text-sm font-bold text-taelco-azul hover:text-taelco-azul-hover transition-colors"
          >
            Ver toda la línea →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Confirmamos que el componente ya cargó en el navegador (evita error de hidratación)
  const isMounted = useHasMounted();

  // Extraemos la cantidad total del carrito
  const totalItems = useCartStore((state) => state.getTotalItems());

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
      {/* Top Bar Oscura - Estilo Industrial/Corporativo */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 md:px-8 flex justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-3 font-semibold tracking-wide">
            <Link href="/nosotros" className="hover:text-white transition-colors">
              Nosotros
            </Link>
            <span className="text-slate-600">·</span>
            <Link href="/marcas" className="hover:text-white transition-colors">
              Marcas
            </Link>
            <span className="text-slate-600">·</span>
            <Link href="/contacto" className="hover:text-white transition-colors">
              Contacto
            </Link>
          </nav>
          <p className="hidden lg:block font-medium tracking-wide text-slate-400">
            Ingeniería Premium y Respaldo Local en Automatización
          </p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-3">
            <a
              href={CONTACTO.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de TAELCO"
              className="hover:text-white transition-colors"
            >
              <FacebookIcon size={16} />
            </a>
            <a
              href={CONTACTO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de TAELCO"
              className="hover:text-white transition-colors"
            >
              <InstagramIcon size={16} />
            </a>
          </div>
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <Phone size={14} className="text-blue-500" />
            <span className="font-semibold">Soporte Técnico: {CONTACTO.telefono}</span>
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
        <nav className="hidden lg:flex gap-5 xl:gap-6 items-center font-bold text-sm text-slate-600 whitespace-nowrap">
          {CATEGORIAS.map((categoria) => (
            <CategoriaNavItem key={categoria.slug} categoria={categoria} />
          ))}
          <Link href="/tienda" className="hover:text-blue-600 transition-colors">TIENDA</Link>
          <Link href="/servicios" className="hover:text-blue-600 transition-colors">SERVICIO TÉCNICO</Link>
        </nav>

        {/* Íconos de la Derecha (Carrito, Usuario, Buscador) */}
        <div className="flex items-center gap-5 text-slate-700">
          <button
            onClick={() => setIsSearchOpen(true)}
            aria-label="Buscar productos"
            className="hover:text-blue-600 transition-colors"
          >
            <Search size={22} />
          </button>
          {/* Ícono de usuario deshabilitado: se restaurará cuando exista autenticación (Fase 3 — Portal de Aliados B2B) */}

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
            className="lg:hidden ml-2 text-slate-900 hover:text-blue-600"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu size={28} />
          </button>
        </div>
      </div>

      {/* Panel de búsqueda */}
      <SearchBar isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Menú Desplegable para Celulares */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-slate-50 border-t border-slate-200 px-4 py-2 flex flex-col text-slate-700 font-semibold text-sm">
          {CATEGORIAS.map((categoria) => (
            <div key={categoria.slug} className="py-2 border-b border-slate-200">
              <Link
                href={`/categoria/${categoria.slug}`}
                className="block hover:text-blue-600 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {categoria.nombre.toUpperCase()}
              </Link>
              {categoria.subcategorias.length > 0 && (
                <ul className="mt-2 flex flex-col gap-2.5 pl-3 border-l-2 border-slate-200">
                  {categoria.subcategorias.map((sub) => (
                    <li key={sub.slug}>
                      <Link
                        href={`/categoria/${categoria.slug}/${sub.slug}`}
                        className="block text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {sub.nombre}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <Link href="/tienda" className="py-3 border-b border-slate-200 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>TIENDA</Link>
          <Link href="/servicios" className="py-3 border-b border-slate-200 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>SERVICIO TÉCNICO</Link>

          {/* Institucional: en escritorio vive en la barra superior oscura */}
          <div className="pt-3 flex flex-col gap-2.5">
            <Link href="/nosotros" className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
              Nosotros
            </Link>
            <Link href="/marcas" className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
              Marcas
            </Link>
            <Link href="/contacto" className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
              Contacto
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
