'use client'

import { useState, useTransition } from 'react'
import { Loader2, Save } from 'lucide-react'

type Props = {
  id: string
  value: string
  action: (id: string, notas: string) => Promise<{ ok: boolean; error?: string }>
}

export default function NotesEditor({ id, value, action }: Props) {
  const [texto, setTexto] = useState(value)
  const [guardado, setGuardado] = useState(true)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleSave() {
    setError(null)
    startTransition(async () => {
      const resultado = await action(id, texto)
      if (resultado.ok) {
        setGuardado(true)
      } else {
        setError(resultado.error ?? 'No se pudo guardar la nota.')
      }
    })
  }

  return (
    <div>
      <textarea
        value={texto}
        onChange={(evento) => {
          setTexto(evento.target.value)
          setGuardado(false)
        }}
        rows={4}
        placeholder="Notas internas, visibles solo para el equipo TAELCO..."
        className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800 outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={pending || guardado}
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-carbon px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-taelco-carbon-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Guardar nota
        </button>
        {!guardado && !pending && <span className="text-xs text-slate-400">Sin guardar</span>}
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    </div>
  )
}
