'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search, X, MessageCircle, ImageOff, FolderKanban } from 'lucide-react'
import { formatCOP } from '@/lib/utils'
import { whatsappUrl } from '@/lib/contacto'
import { track } from '@/lib/analytics'
import { buscar, mensajeSinResultados, normalizar, MIN_CARACTERES, type ResultadosBusqueda } from '@/lib/busqueda'

const BUSQUEDAS_FRECUENTES = ['Mantenimiento', 'Reparación de portones', 'Motores corredizos', 'Control de acceso', 'Motobombas']

// Máximo por sección en el desplegable; el resto se ve en /busqueda
const LIMITES = { servicios: 3, productos: 5, proyectos: 2 }

const SIN_RESULTADOS: ResultadosBusqueda = { termino: '', servicios: [], productos: [], proyectos: [] }

// Lista plana de los resultados de las tres secciones, para navegar con el teclado entre todas
function enlacesResultados(resultados: ResultadosBusqueda): string[] {
  return [
    ...resultados.servicios.map((servicio) => `/servicios/${servicio.slug}`),
    ...resultados.productos.map((product) => `/productos/${product.id}`),
    ...resultados.proyectos.map((proyecto) => `/proyectos/${proyecto.slug}`),
  ]
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

type SearchBarProps = {
  isOpen: boolean
  onClose: () => void
}

export default function SearchBar({ isOpen, onClose }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ResultadosBusqueda>(SIN_RESULTADOS)
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)

  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const requestIdRef = useRef(0)
  const router = useRouter()

  const terminoLimpio = query.trim()
  const enlaces = enlacesResultados(results)
  const totalResultados = enlaces.length

  const fetchResults = useCallback(async (termino: string) => {
    const requestId = ++requestIdRef.current
    const resultados = await buscar(termino, LIMITES)

    // Una respuesta lenta de una búsqueda anterior no pisa la actual
    if (requestId !== requestIdRef.current) return

    setLoading(false)
    setResults(resultados)
    setSelectedIndex(-1)
  }, [])

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value)
    if (value.trim().length < MIN_CARACTERES) {
      setResults(SIN_RESULTADOS)
      setLoading(false)
      setSelectedIndex(-1)
    } else {
      setLoading(true)
    }
  }, [])

  const closePanel = useCallback(() => {
    setQuery('')
    setResults(SIN_RESULTADOS)
    setLoading(false)
    setSelectedIndex(-1)
    onClose()
  }, [onClose])

  // Búsqueda en vivo con debounce de 300ms a partir del segundo carácter
  useEffect(() => {
    if (terminoLimpio.length < MIN_CARACTERES) return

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

  // Evento GA4 `search` al elegir un resultado del desplegable; si se va a /busqueda, lo envía esa página
  const registrarBusqueda = useCallback(() => {
    track('search', { search_term: normalizar(terminoLimpio) })
  }, [terminoLimpio])

  const elegirResultado = useCallback(() => {
    registrarBusqueda()
    closePanel()
  }, [registrarBusqueda, closePanel])

  const irAResultado = useCallback(
    (href: string) => {
      elegirResultado()
      router.push(href)
    },
    [elegirResultado, router]
  )

  const irATodosLosResultados = useCallback(() => {
    if (terminoLimpio.length < MIN_CARACTERES) return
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

    if (totalResultados > 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      setSelectedIndex((prev) => {
        if (e.key === 'ArrowDown') return Math.min(prev + 1, totalResultados - 1)
        return Math.max(prev - 1, 0)
      })
      return
    }

    if (e.key === 'Enter') {
      if (selectedIndex >= 0 && enlaces[selectedIndex]) {
        e.preventDefault()
        irAResultado(enlaces[selectedIndex])
      } else if (terminoLimpio.length >= MIN_CARACTERES) {
        e.preventDefault()
        irATodosLosResultados()
      }
    }
  }

  if (!isOpen) return null

  const mostrarSugerencias = terminoLimpio.length < MIN_CARACTERES
  const mostrarResultados = !mostrarSugerencias && !loading && totalResultados > 0

  // Índices de inicio de cada sección dentro de la lista plana
  const inicioProductos = results.servicios.length
  const inicioProyectos = inicioProductos + results.productos.length

  const claseOpcion = (index: number) =>
    `flex items-center gap-3 p-2 rounded-lg transition-colors ${index === selectedIndex ? 'bg-slate-100' : 'hover:bg-slate-50'}`

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Buscar en TAELCO"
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
          placeholder="Busca un servicio o equipo. Ej: Mantenimiento, Motor corredizo, Torniquete..."
          className="w-full bg-slate-100 focus:bg-white border border-transparent focus:border-taelco-azul rounded-lg pl-12 pr-4 py-3.5 text-slate-800 placeholder:text-slate-400 outline-none transition-colors"
          role="combobox"
          aria-expanded={mostrarResultados}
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

      {/* Resultados por sección: Servicios, Equipos y Proyectos */}
      {mostrarResultados && (
        <div id="search-results-list" role="listbox" aria-label="Resultados de búsqueda" className="mt-5 flex flex-col gap-4">
          {results.servicios.length > 0 && (
            <ul role="group" aria-labelledby="search-grupo-servicios" className="flex flex-col gap-1">
              <li role="presentation" id="search-grupo-servicios" className="px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Servicios
              </li>
              {results.servicios.map((servicio, i) => {
                const { icono: Icono } = servicio
                return (
                  <li key={servicio.slug} role="option" aria-selected={i === selectedIndex}>
                    <Link
                      id={`search-result-${i}`}
                      href={`/servicios/${servicio.slug}`}
                      onClick={elegirResultado}
                      onMouseEnter={() => setSelectedIndex(i)}
                      className={claseOpcion(i)}
                    >
                      <span className="w-14 h-14 rounded-lg bg-taelco-cian/15 flex items-center justify-center shrink-0">
                        <Icono size={22} aria-hidden="true" className="text-taelco-cian-dark" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{servicio.nombre}</p>
                        <p className="text-xs text-slate-500 truncate">{servicio.resumen}</p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}

          {results.productos.length > 0 && (
            <ul role="group" aria-labelledby="search-grupo-equipos" className="flex flex-col gap-1">
              <li role="presentation" id="search-grupo-equipos" className="px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Equipos
              </li>
              {results.productos.map((product, i) => {
                const index = inicioProductos + i
                return (
                  <li key={product.id} role="option" aria-selected={index === selectedIndex}>
                    <Link
                      id={`search-result-${index}`}
                      href={`/productos/${product.id}`}
                      onClick={elegirResultado}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={claseOpcion(index)}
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
                )
              })}
            </ul>
          )}

          {results.proyectos.length > 0 && (
            <ul role="group" aria-labelledby="search-grupo-proyectos" className="flex flex-col gap-1">
              <li role="presentation" id="search-grupo-proyectos" className="px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Proyectos
              </li>
              {results.proyectos.map((proyecto, i) => {
                const index = inicioProyectos + i
                return (
                  <li key={proyecto.id} role="option" aria-selected={index === selectedIndex}>
                    <Link
                      id={`search-result-${index}`}
                      href={`/proyectos/${proyecto.slug}`}
                      onClick={elegirResultado}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={claseOpcion(index)}
                    >
                      <div className="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                        {proyecto.cover_url ? (
                          <Image
                            src={proyecto.cover_url}
                            alt={proyecto.title}
                            width={56}
                            height={56}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <FolderKanban size={18} className="text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{proyecto.title}</p>
                        {proyecto.city && <p className="text-xs text-slate-500 truncate">{proyecto.city}</p>}
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {mostrarResultados && (
        <button
          onClick={irATodosLosResultados}
          className="mt-3 text-center text-sm font-bold text-taelco-azul hover:text-taelco-azul-hover transition-colors py-2"
        >
          Ver todos los resultados →
        </button>
      )}

      {/* Sin resultados */}
      {!mostrarSugerencias && !loading && totalResultados === 0 && (
        <div className="mt-8 text-center">
          <p className="text-slate-600 mb-4">
            No encontramos servicios ni equipos para «{terminoLimpio}»
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
            <Link
              href="/servicios"
              onClick={closePanel}
              className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              Ver servicios
            </Link>
            <Link
              href="/tienda"
              onClick={closePanel}
              className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              Ver catálogo completo
            </Link>
            <a
              href={whatsappUrl(mensajeSinResultados(terminoLimpio))}
              data-origen="buscador_sin_resultados"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-taelco-azul hover:text-taelco-azul text-slate-700 font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              <MessageCircle size={16} />
              Escríbenos por WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
    </div>
  )
}
