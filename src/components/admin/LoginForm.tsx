'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Loader2, Mail, TriangleAlert } from 'lucide-react'
import { createSupabaseBrowserClient } from '@/lib/supabase-browser'

type Estado = 'inicial' | 'enviando' | 'enviado' | 'error'

export default function LoginForm({ errorInicial }: { errorInicial?: string }) {
  const [email, setEmail] = useState('')
  const [estado, setEstado] = useState<Estado>('inicial')
  const [error, setError] = useState<string | undefined>(errorInicial)

  async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(undefined)

    const correo = email.trim().toLowerCase()
    if (!correo) {
      setError('Ingresa tu correo electrónico.')
      return
    }

    setEstado('enviando')

    try {
      const supabase = createSupabaseBrowserClient()
      const { error: errorEnvio } = await supabase.auth.signInWithOtp({
        email: correo,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (errorEnvio) {
        console.error('[Supabase]', 'signInWithOtp', errorEnvio)
        setEstado('error')
        setError('No pudimos enviar el enlace. Intenta de nuevo en unos minutos.')
        return
      }

      setEstado('enviado')
    } catch (errorInesperado) {
      console.error('[Login]', 'handleSubmit', errorInesperado)
      setEstado('error')
      setError('No pudimos enviar el enlace. Intenta de nuevo en unos minutos.')
    }
  }

  if (estado === 'enviado') {
    return (
      <div className="rounded-xl border border-taelco-cian bg-taelco-cian/10 p-5 text-center">
        <p className="font-semibold text-taelco-carbon">Te enviamos un enlace a tu correo.</p>
        <p className="mt-1 text-sm text-slate-600">Revisa también la carpeta de spam.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <TriangleAlert size={16} className="mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Correo electrónico
        </label>
        <div className="relative">
          <Mail size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            placeholder="tu@correo.com"
            className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={estado === 'enviando'}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-taelco-azul px-5 py-3 font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:cursor-not-allowed disabled:opacity-70"
      >
        {estado === 'enviando' && <Loader2 size={18} className="animate-spin" />}
        Enviar enlace de acceso
      </button>
    </form>
  )
}
