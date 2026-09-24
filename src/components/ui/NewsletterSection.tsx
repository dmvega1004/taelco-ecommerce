'use client'

import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle, Loader2 } from 'lucide-react'
import { suscribirNewsletter } from '@/app/(storefront)/newsletter-actions'
import { useFormTimestamp } from '@/hooks/useFormTimestamp'
import HoneypotField from '@/components/ui/HoneypotField'
import { track } from '@/lib/analytics'

type Estado = 'idle' | 'enviando' | 'exito' | 'error'

export default function NewsletterSection() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [estado, setEstado] = useState<Estado>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const honeypotRef = useRef<HTMLInputElement>(null)
  const marcaTiempo = useFormTimestamp()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setEstado('enviando')
    setErrorMsg('')

    const resultado = await suscribirNewsletter(
      { nombre, email, ciudad },
      {
        honeypot: honeypotRef.current?.value ?? '',
        timestamp: marcaTiempo?.timestamp,
        firma: marcaTiempo?.firma,
      }
    )

    if (!resultado.ok) {
      setErrorMsg(resultado.error)
      setEstado('error')
      return
    }

    track('newsletter_signup')
    setEstado('exito')
  }

  return (
    <section className="w-full grid grid-cols-1 lg:grid-cols-2">
      <div className="bg-taelco-azul px-6 py-20 md:px-12 md:py-24 flex items-center">
        <div className="max-w-md mx-auto w-full">
          <h2 className="text-3xl font-extrabold text-white mb-3">
            Recibe fichas técnicas y novedades
          </h2>
          <p className="text-blue-100 mb-8">
            Nuevos equipos, guías de compatibilidad y promociones para instaladores. Sin spam.
          </p>

          {estado === 'exito' ? (
            <div className="bg-white/10 border border-white/20 rounded-xl p-6 flex flex-col items-center text-center gap-3">
              <CheckCircle size={40} className="text-white" />
              <p className="text-white font-semibold">
                ¡Listo! Ya estás suscrito a las novedades de TAELCO.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <HoneypotField ref={honeypotRef} />

              <div>
                <label className="block text-sm font-semibold text-white mb-1.5" htmlFor="newsletter-nombre">
                  Nombre y apellido
                </label>
                <input
                  id="newsletter-nombre"
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full rounded-lg bg-blue-50 border border-white/50 shadow-sm px-4 py3 text-slate-800 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-white focus:border-white"
                  placeholder="Ej: Carlos Ramírez"       // nombre

                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white mb-1.5" htmlFor="newsletter-email">
                  Correo electrónico
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-blue-50 border border-white/50 shadow-sm px-4 py3 text-slate-800 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-white focus:border-white"
                  placeholder="tucorreo@empresa.com"     // correo

                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white mb-1.5" htmlFor="newsletter-ciudad">
                  Ciudad
                </label>
                <input
                  id="newsletter-ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="w-full rounded-lg bg-blue-50 border border-white/50 shadow-sm px-4 py3 text-slate-800 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-white focus:border-white"
                  placeholder="Bucaramanga"              // ciudad
                />
              </div>

              {estado === 'error' && (
                <p className="text-sm font-semibold text-white bg-red-600/30 border border-red-300/40 rounded-lg px-4 py-2.5">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={estado === 'enviando'}
                className="mt-2 inline-flex items-center justify-center gap-2 bg-taelco-carbon hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-lg transition-colors"
              >
                {estado === 'enviando' && <Loader2 size={18} className="animate-spin" />}
                Suscribirme
              </button>

              <p className="text-xs text-blue-100/80 leading-relaxed">
                Al suscribirte autorizas a TAELCO a tratar tus datos para el envío de información
                comercial y técnica, conforme a nuestra{' '}
                <Link href="/privacidad" className="underline hover:text-white">
                  política de privacidad
                </Link>
                . Puedes darte de baja en cualquier momento.
              </p>
            </form>
          )}
        </div>
      </div>

      <div className="relative h-64 lg:h-auto">
        <Image
          src="/hero/control_de_acceso.jpg"
          alt="Sistema de control de acceso TAELCO"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    </section>
  )
}
