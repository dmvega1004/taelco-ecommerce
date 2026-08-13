'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

export default function HeroSearch() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const termino = query.trim()
    if (termino.length === 0) return
    router.push(`/busqueda?q=${encodeURIComponent(termino)}`)
  }

  return (
    <div className="relative z-20 max-w-4xl mx-auto px-4 -mt-12 md:-mt-16">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-2xl flex items-center gap-2 p-2.5 md:p-3"
      >
        <Search size={22} className="text-taelco-cian-dark shrink-0 ml-2.5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="¿Buscas un equipo en específico? Ej: Motor corredizo, Torniquete, Panel ZKTeco..."
          className="flex-1 min-w-0 outline-none text-slate-800 placeholder:text-slate-400 py-2.5"
        />
        <button
          type="submit"
          className="shrink-0 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-5 md:px-6 py-3 rounded-xl transition-colors text-sm"
        >
          Buscar
        </button>
      </form>
    </div>
  )
}
