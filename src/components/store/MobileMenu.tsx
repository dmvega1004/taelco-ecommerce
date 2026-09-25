'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronDown, MessageCircle, Phone, X } from 'lucide-react'
import { CATEGORIAS } from '@/lib/categorias'
import type { ServicioMenu } from '@/lib/servicios'
import { CONTACTO, whatsappUrl } from '@/lib/contacto'

const LA_EMPRESA = [
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Proyectos', href: '/proyectos' },
  { label: 'Marcas', href: '/marcas' },
  { label: 'Contacto', href: '/contacto' },
]

const ITEM_CLASSES = 'flex min-h-[48px] w-full items-center py-3 text-lg font-semibold text-slate-800'
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

type EnlaceMenu = { href: string; label: string }

// Grupo desplegable del menú: una categoría con sus subcategorías o los servicios
function AccordionItem({
  id,
  etiqueta,
  enlaces,
  verTodo,
  isOpen,
  onToggle,
  onNavigate,
}: {
  id: string
  etiqueta: string
  enlaces: EnlaceMenu[]
  verTodo: EnlaceMenu
  isOpen: boolean
  onToggle: () => void
  onNavigate: () => void
}) {
  const panelId = `mobile-submenu-${id}`

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className={`${ITEM_CLASSES} justify-between text-left`}
      >
        {etiqueta}
        <ChevronDown size={20} className={`flex-shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <div
        id={panelId}
        className={`grid overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] pb-2 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <ul className="flex min-h-0 flex-col gap-1 border-l-2 border-slate-200 pl-4" hidden={!isOpen}>
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                onClick={onNavigate}
                className="block py-2 text-sm font-medium text-slate-500 transition-colors hover:text-taelco-azul"
              >
                {enlace.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={verTodo.href}
              onClick={onNavigate}
              className="block py-2 text-sm font-bold text-taelco-azul transition-colors hover:text-taelco-azul-hover"
            >
              {verTodo.label}
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default function MobileMenu({ servicios, onClose }: { servicios: ServicioMenu[]; onClose: () => void }) {
  const [acordeonAbierto, setAcordeonAbierto] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Bloquea el scroll del body mientras el panel está montado, y lo restaura al cerrar.
  useEffect(() => {
    const overflowOriginal = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflowOriginal
    }
  }, [])

  // Foco atrapado dentro del panel: Escape cierra, Tab/Shift+Tab ciclan entre sus elementos.
  useEffect(() => {
    closeButtonRef.current?.focus()

    function handleKeyDown(evento: KeyboardEvent) {
      if (evento.key === 'Escape') {
        onClose()
        return
      }

      if (evento.key !== 'Tab' || !panelRef.current) return

      const focosDisponibles = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focosDisponibles.length === 0) return

      const primero = focosDisponibles[0]
      const ultimo = focosDisponibles[focosDisponibles.length - 1]

      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault()
        ultimo.focus()
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault()
        primero.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function toggleAcordeon(slug: string) {
    setAcordeonAbierto((actual) => (actual === slug ? null : slug))
  }

  return (
    <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Menú de navegación" className="fixed inset-0 z-[70] flex flex-col bg-white lg:hidden">
      {/* Encabezado del panel */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-200 px-4 py-4">
        <Image src="/logo-taelco.png" alt="TAELCO" width={120} height={36} className="h-auto w-28" />
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar menú"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
        >
          <X size={26} />
        </button>
      </div>

      {/* Contenido desplazable */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-2">
        <nav className="flex flex-col divide-y divide-slate-100">
          {CATEGORIAS.map((categoria) =>
            categoria.subcategorias.length > 0 ? (
              <AccordionItem
                key={categoria.slug}
                id={categoria.slug}
                etiqueta={categoria.nombre.toUpperCase()}
                enlaces={categoria.subcategorias.map((sub) => ({ href: `/categoria/${categoria.slug}/${sub.slug}`, label: sub.nombre }))}
                verTodo={{ href: `/categoria/${categoria.slug}`, label: 'Ver toda la línea →' }}
                isOpen={acordeonAbierto === categoria.slug}
                onToggle={() => toggleAcordeon(categoria.slug)}
                onNavigate={onClose}
              />
            ) : (
              <Link key={categoria.slug} href={`/categoria/${categoria.slug}`} onClick={onClose} className={ITEM_CLASSES}>
                {categoria.nombre.toUpperCase()}
              </Link>
            )
          )}
          <Link href="/tienda" onClick={onClose} className={ITEM_CLASSES}>
            TIENDA
          </Link>
          <AccordionItem
            id="servicios"
            etiqueta="SERVICIOS"
            enlaces={servicios.map((servicio) => ({ href: `/servicios/${servicio.slug}`, label: servicio.nombreCorto }))}
            verTodo={{ href: '/servicios', label: 'Ver todos los servicios →' }}
            isOpen={acordeonAbierto === 'servicios'}
            onToggle={() => toggleAcordeon('servicios')}
            onNavigate={onClose}
          />
        </nav>

        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">La empresa</p>
          <nav className="flex flex-col divide-y divide-slate-100">
            {LA_EMPRESA.map((item) => (
              <Link key={item.href} href={item.href} onClick={onClose} className={ITEM_CLASSES}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Bloque de contacto, fijo al pie del panel */}
      <div className="flex flex-shrink-0 flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-5">
        <a
          href={whatsappUrl('Hola, quiero más información sobre sus productos y servicios.')}
          data-origen="menu_movil"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="flex items-center justify-center gap-2 rounded-lg bg-taelco-azul px-5 py-3.5 font-bold text-white transition-colors hover:bg-taelco-azul-hover"
        >
          <MessageCircle size={20} />
          Escríbenos por WhatsApp
        </a>
        <a
          href={`tel:+${CONTACTO.telefonoRaw}`}
          data-origen="menu_movil"
          onClick={onClose}
          className="flex items-center justify-center gap-2 py-1 text-base font-bold text-slate-800"
        >
          <Phone size={18} className="text-taelco-azul" />
          {CONTACTO.telefono}
        </a>
      </div>
    </div>
  )
}
