'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Copy, Eye, EyeOff, Loader2, Pencil } from 'lucide-react'
import { alternarActivoProducto, duplicarProducto } from '@/app/(admin)/admin/productos/actions'

const BOTON = 'rounded-lg p-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-taelco-cian disabled:opacity-50'

export default function ProductQuickActions({ id, nombre, active }: { id: string; nombre: string; active: boolean }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function toggleActivo() {
    const mensaje = active
      ? `¿Ocultar "${nombre}"? Dejará de verse en la tienda; los pedidos anteriores no cambian.`
      : `¿Activar "${nombre}"? Se verá en la tienda de inmediato.`
    if (!window.confirm(mensaje)) return
    setError(null)
    startTransition(async () => {
      const resultado = await alternarActivoProducto(id, !active)
      if (!resultado.ok) setError(resultado.error)
    })
  }

  function duplicar() {
    if (!window.confirm(`¿Duplicar "${nombre}"? Se creará una copia oculta, con sus modelos y sin SKU.`)) return
    setError(null)
    startTransition(async () => {
      const resultado = await duplicarProducto(id)
      if (!resultado.ok) {
        setError(resultado.error)
        return
      }
      router.push(`/admin/productos/${resultado.id}`)
    })
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        {pending && <Loader2 size={14} className="animate-spin text-slate-400" aria-label="Procesando" />}
        <Link
          href={`/admin/productos/${id}`}
          title="Editar"
          aria-label={`Editar ${nombre}`}
          className={`${BOTON} text-slate-500 hover:bg-taelco-cian/15 hover:text-taelco-cian-dark`}
        >
          <Pencil size={16} />
        </Link>
        <button
          type="button"
          onClick={duplicar}
          disabled={pending}
          title="Duplicar"
          aria-label={`Duplicar ${nombre}`}
          className={`${BOTON} text-slate-500 hover:bg-taelco-cian/15 hover:text-taelco-cian-dark`}
        >
          <Copy size={16} />
        </button>
        <button
          type="button"
          onClick={toggleActivo}
          disabled={pending}
          title={active ? 'Ocultar' : 'Activar'}
          aria-label={`${active ? 'Ocultar' : 'Activar'} ${nombre}`}
          className={`${BOTON} ${active ? 'text-green-600 hover:bg-green-50' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
        >
          {active ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>
      {error && (
        <p role="alert" className="max-w-56 text-right text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
