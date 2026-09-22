'use client'

import { useTransition } from 'react'
import { Loader2, Star, StarOff, Eye, EyeOff } from 'lucide-react'
import { alternarActivo, alternarDestacado } from '@/app/(admin)/admin/proyectos/actions'

export default function ProjectQuickActions({ id, active, featured }: { id: string; active: boolean; featured: boolean }) {
  const [pending, startTransition] = useTransition()

  function toggleActivo() {
    const mensaje = active ? '¿Desactivar este proyecto? Dejará de verse en el sitio público.' : '¿Activar este proyecto?'
    if (!window.confirm(mensaje)) return
    startTransition(async () => {
      await alternarActivo(id, !active)
    })
  }

  function toggleDestacado() {
    startTransition(async () => {
      await alternarDestacado(id, !featured)
    })
  }

  return (
    <div className="flex items-center gap-1.5">
      {pending && <Loader2 size={14} className="animate-spin text-slate-400" />}
      <button
        type="button"
        onClick={toggleDestacado}
        disabled={pending}
        title={featured ? 'Quitar destacado' : 'Destacar en Nosotros'}
        className={`rounded-lg p-1.5 transition-colors disabled:opacity-50 ${
          featured ? 'text-amber-500 hover:bg-amber-50' : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500'
        }`}
      >
        {featured ? <Star size={16} fill="currentColor" /> : <StarOff size={16} />}
      </button>
      <button
        type="button"
        onClick={toggleActivo}
        disabled={pending}
        title={active ? 'Desactivar' : 'Activar'}
        className={`rounded-lg p-1.5 transition-colors disabled:opacity-50 ${
          active ? 'text-green-600 hover:bg-green-50' : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500'
        }`}
      >
        {active ? <Eye size={16} /> : <EyeOff size={16} />}
      </button>
    </div>
  )
}
