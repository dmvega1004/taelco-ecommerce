'use client'

import { useId, useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { actualizarStockProducto } from '@/app/(admin)/admin/productos/actions'

// Stock editable directamente en la lista (solo productos sin variantes)
export default function StockInlineEditor({ id, nombre, stock }: { id: string; nombre: string; stock: number }) {
  const inputId = useId()
  const [valor, setValor] = useState(String(stock))
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [guardado, setGuardado] = useState(false)

  const cambiado = valor.trim() !== String(stock)

  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const numero = Number(valor)
    if (valor.trim() === '' || !Number.isInteger(numero) || numero < 0) {
      setError('Entero de 0 o más')
      return
    }
    setError(null)
    startTransition(async () => {
      const resultado = await actualizarStockProducto(id, numero)
      if (!resultado.ok) {
        setError(resultado.error)
        return
      }
      setGuardado(true)
      setTimeout(() => setGuardado(false), 1500)
    })
  }

  return (
    <form onSubmit={guardar} className="flex flex-col gap-1">
      <div className="flex items-center gap-1">
        <label htmlFor={inputId} className="sr-only">
          Stock de {nombre}
        </label>
        <input
          id={inputId}
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          value={valor}
          onChange={(e) => {
            setValor(e.target.value)
            setError(null)
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
        />
        {(cambiado || pending) && (
          <button
            type="submit"
            disabled={pending}
            aria-label={`Guardar stock de ${nombre}`}
            className="rounded-lg bg-taelco-azul p-1.5 text-white transition-colors hover:bg-taelco-azul-hover disabled:opacity-60"
          >
            {pending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
          </button>
        )}
        {guardado && !cambiado && <span className="text-xs font-semibold text-green-600">Guardado</span>}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </form>
  )
}
