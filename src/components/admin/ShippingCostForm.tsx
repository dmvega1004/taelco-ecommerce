'use client'

import { useState, useTransition } from 'react'
import { Loader2, Save } from 'lucide-react'

type Props = {
  id: string
  value: number | null
  action: (id: string, costo: number) => Promise<{ ok: boolean; error?: string }>
}

export default function ShippingCostForm({ id, value, action }: Props) {
  const [costo, setCosto] = useState(value != null ? String(value) : '')
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [guardado, setGuardado] = useState<string | null>(null)

  function handleSubmit(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const numero = Number(costo)

    if (!Number.isFinite(numero) || numero < 0) {
      setError('Ingresa un valor numérico válido.')
      return
    }

    setError(null)
    startTransition(async () => {
      const resultado = await action(id, numero)
      if (resultado.ok) {
        setGuardado('Costo de envío guardado.')
      } else {
        setError(resultado.error ?? 'No se pudo guardar el costo de envío.')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="shipping-cost" className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
          Costo de envío (COP)
        </label>
        <input
          id="shipping-cost"
          type="number"
          min={0}
          step={1}
          value={costo}
          onChange={(evento) => {
            setCosto(evento.target.value)
            setGuardado(null)
          }}
          placeholder="0"
          className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-taelco-carbon px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-taelco-carbon-dark disabled:opacity-60"
      >
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Guardar flete
      </button>
      {guardado && <span className="text-xs font-semibold text-green-600">{guardado}</span>}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </form>
  )
}
