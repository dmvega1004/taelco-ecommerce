'use client'

import { useState, useTransition } from 'react'
import type { ChangeEvent } from 'react'
import { Loader2 } from 'lucide-react'

export type EstadoOption = { value: string; label: string }
export type EstadoActionResult = { ok: boolean; error?: string }

type Props = {
  id: string
  value: string
  options: EstadoOption[]
  action: (id: string, nuevoValor: string) => Promise<EstadoActionResult>
  // Plantilla con "{label}" como marcador de posición, no una función: las páginas de
  // detalle son Server Components y no pueden pasar funciones a un Client Component.
  confirmTemplate: string
}

// Select reutilizable para cambiar order.status, order.shipping_status,
// quote_requests.status y contact_messages.status. Pide confirmación antes de aplicar
// el cambio, como pide la Tarea 4 del panel.
export default function StatusSelect({ id, value, options, action, confirmTemplate }: Props) {
  const [actual, setActual] = useState(value)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleChange(evento: ChangeEvent<HTMLSelectElement>) {
    const nuevoValor = evento.target.value
    const opcion = options.find((o) => o.value === nuevoValor)
    if (!opcion || nuevoValor === actual) return

    if (!window.confirm(confirmTemplate.replace('{label}', opcion.label))) {
      evento.target.value = actual
      return
    }

    setError(null)
    startTransition(async () => {
      const resultado = await action(id, nuevoValor)
      if (resultado.ok) {
        setActual(nuevoValor)
      } else {
        evento.target.value = actual
        setError(resultado.error ?? 'No se pudo actualizar el estado.')
      }
    })
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <select
          value={actual}
          onChange={handleChange}
          disabled={pending}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20 disabled:opacity-60"
        >
          {options.map((opcion) => (
            <option key={opcion.value} value={opcion.value}>
              {opcion.label}
            </option>
          ))}
        </select>
        {pending && <Loader2 size={14} className="animate-spin text-slate-400" />}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
