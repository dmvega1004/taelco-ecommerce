'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search, X, MessageCircle, ImageOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatCOP } from '@/lib/utils'
import { whatsappUrl } from '@/lib/contacto'
import type { Product } from '@/types/product'

const BUSQUEDAS_FRECUENTES = ['Motores corredizos', 'Biometría', 'Torniquetes', 'Barreras vehiculares']

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

function sanitizarTermino(termino: string): string {
  return termino.replace(/[,()%_]/g, ' ').trim()
}

type SearchBarProps = {
  isOpen: boolean
  onClose: () => void
}

export default function SearchBar({ isOpen, onClose }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)

  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const requestIdRef = useRef(0)
  const router = useRouter()

  const terminoLimpio = query.trim()

  const fetchResults = useCallback(async (termino: string) => {
    const requestId = ++requestIdRef.current
    const seguro = sanitizarTermino(termino)
    const patron = `%${seguro}%`

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .or(
        `name.ilike.${patron},short_description.ilike.${patron},brand.ilike.${patron},subcategory.ilike.${patron}`
      )
      .limit(8)
      .returns<Product[]>()

    if (error) console.error('[Supabase]', `SearchBar products.select q="${termino}"`, error)

    if (requestId !== requestIdRef.current) return

    setLoading(false)
    setResults(!error && data ? data : [])
    setSelectedIndex(-1)
  }, [])

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value)
    if (value.trim().length < 2) {
      setResults([])
      setLoading(false)
      setSelectedIndex(-1)
    } else {
      setLoading(true)
    }
  }, [])

  const closePanel = useCallback(() => {
    setQuery('')
    setResults([])
    setLoading(false)
    setSelectedIndex(-1)
    onClose()
  }, [onClose])

  // Búsqueda en vivo con debounce de 300ms a partir del segundo carácter
  useEffect(() => {
    if (terminoLimpio.length < 2) return

    const timeout = setTimeout(() => {
      void fetchResults(terminoLimpio)
    }, 300)

    return () => clearTimeout(timeout)
  }, [terminoLimpio, fetchResults])

  // Autofoco al abrirse
  useEffect(() => {
    if (!isOpen) return
    const focusTimeout = setTimeout(() => inputRef.current?.focus(), 0)
    return () => clearTimeout(focusTimeout)
  }, [isOpen])

  // Cierre con clic fuera del panel
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closePanel()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, closePanel])

  // Bloquea el scroll de fondo mientras el panel a pantalla completa está abierto (móvil)
  useEffect(() => {
    if (!isOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [isOpen])

  const irAResultado = useCallback(
    (product: Product) => {
      closePanel()
      router.push(`/productos/${product.id}`)
    },
    [closePanel, router]
  )

  const irATodosLosResultados = useCallback(() => {
    if (terminoLimpio.length < 2) return
    closePanel()
    router.push(`/busqueda?q=${encodeURIComponent(terminoLimpio)}`)
  }, [closePanel, router, terminoLimpio])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      closePanel()
      return
    }

    if (e.key === 'Tab') {
      const panel = panelRef.current
      if (!panel) return
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
      return
    }

    if (results.length > 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      setSelectedIndex((prev) => {
        if (e.key === 'ArrowDown') return Math.min(prev + 1, results.length - 1)
        return Math.max(prev - 1, 0)
      })
      return
    }

    if (e.key === 'Enter') {
      if (selectedIndex >= 0 && results[selectedIndex]) {
        e.preventDefault()
        irAResultado(results[selectedIndex])
      } else if (terminoLimpio.length >= 2) {
        e.preventDefault()
        irATodosLosResultados()
      }
    }
  }

  if (!isOpen) return null

  const mostrarSugerencias = terminoLimpio.length < 2
  const mostrarVerTodos = !loading && results.length === 8

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Buscar productos"
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[60] bg-white overflow-y-auto px-4 py-6 sm:absolute sm:inset-auto sm:inset-x-0 sm:top-full sm:z-50 sm:shadow-xl sm:border-t sm:border-slate-100 sm:max-h-[70vh] sm:px-8"
    >
    <div className="max-w-2xl mx-auto w-full flex flex-col">
      {/* Input de búsqueda */}
      <div className="relative flex items-center">
        <Search size={20} className="absolute left-4 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="¿Buscas un equipo en específico? Ej: Motor corredizo, Torniquete, Panel ZKTeco..."
          className="w-full bg-slate-100 focus:bg-white border border-transparent focus:border-taelco-azul rounded-lg pl-12 pr-4 py-3.5 text-slate-800 placeholder:text-slate-400 outline-none transition-colors"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results-list"
          aria-activedescendant={selectedIndex >= 0 ? `search-result-${selectedIndex}` : undefined}
        />
        <button
          onClick={closePanel}
          aria-label="Cerrar búsqueda"
          className="ml-3 shrink-0 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      {/* Sugerencias frecuentes */}
      {mostrarSugerencias && (
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Búsquedas frecuentes
          </p>
          <div className="flex flex-wrap gap-2">
            {BUSQUEDAS_FRECUENTES.map((sugerencia) => (
              <button
                key={sugerencia}
                onClick={() => handleQueryChange(sugerencia)}
                className="bg-taelco-cian/15 text-taelco-cian-dark text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-taelco-cian/25 transition-colors"
              >
                {sugerencia}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cargando */}
      {!mostrarSugerencias && loading && (
        <ul className="mt-5 flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-14 h-14 rounded-lg bg-slate-200 shrink-0" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-3.5 w-2/3 bg-slate-200 rounded" />
                <div className="h-3 w-1/3 bg-slate-200 rounded" />
              </div>
              <div className="h-4 w-16 bg-slate-200 rounded" />
            </li>
          ))}
        </ul>
      )}

      {/* Resultados */}
      {!mostrarSugerencias && !loading && results.length > 0 && (
        <ul id="search-results-list" role="listbox" className="mt-5 flex flex-col gap-1">
          {results.map((product, index) => (
            <li key={product.id} role="option" aria-selected={index === selectedIndex}>
              <Link
                id={`search-result-${index}`}
                href={`/productos/${product.id}`}
                onClick={closePanel}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                  index === selectedIndex ? 'bg-slate-100' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-14 h-14 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      width={56}
                      height={56}
                      className="object-contain p-1"
                    />
                  ) : (
                    <ImageOff size={18} className="text-slate-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{product.name}</p>
                  {product.subcategory && (
                    <p className="text-xs text-slate-500 truncate">{product.subcategory}</p>
                  )}
                </div>
                {product.quote_only ? (
                  <p className="text-sm font-bold text-taelco-carbon shrink-0">Bajo cotización</p>
                ) : (
                  <p className="text-sm font-bold text-slate-900 shrink-0">{formatCOP(product.price)}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {mostrarVerTodos && (
        <button
          onClick={irATodosLosResultados}
          className="mt-3 text-center text-sm font-bold text-taelco-azul hover:text-taelco-azul-hover transition-colors py-2"
        >
          Ver todos los resultados →
        </button>
      )}

      {/* Sin resultados */}
      {!mostrarSugerencias && !loading && results.length === 0 && terminoLimpio.length >= 2 && (
        <div className="mt-8 text-center">
          <p className="text-slate-600 mb-4">
            No encontramos equipos para «{terminoLimpio}»
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/tienda"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              Ver catálogo completo
            </Link>
            <a
              href={whatsappUrl('¿No encuentras lo que buscas? Escríbenos')}
              data-origen="buscador_sin_resultados"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              <MessageCircle size={16} />
              ¿No encuentras lo que buscas? Escríbenos
            </a>
          </div>
        </div>
      )}
    </div>
    </div>
  )
}
