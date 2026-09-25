'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import Link from 'next/link'
import { CheckCircle, Loader2, Send, TriangleAlert } from 'lucide-react'
import { crearMensajeContacto } from '@/app/(storefront)/contacto/actions'
import { useFormTimestamp } from '@/hooks/useFormTimestamp'
import HoneypotField from '@/components/ui/HoneypotField'
import { track } from '@/lib/analytics'
import { EVENTO_ASUNTO_CONTACTO } from '@/components/contacto/BotonAsunto'
import {
  ASUNTOS,
  FORMULARIO_CONTACTO_VACIO,
  validarCampoContacto,
  validarContacto,
  type ContactErrors,
  type ContactFormData,
} from '@/lib/contact-message'

const ETIQUETA = 'block text-sm font-semibold text-slate-700 mb-1.5'

function claseInput(hayError: boolean): string {
  return `w-full rounded-lg border bg-white px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none transition focus:ring-2 ${
    hayError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 focus:border-taelco-azul focus:ring-taelco-azul/20'
  }`
}

function Campo({
  campo,
  label,
  error,
  opcional,
  children,
}: {
  campo: keyof ContactFormData
  label: string
  error?: string
  opcional?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={`contacto-${campo}`} className={ETIQUETA}>
        {label}
        {opcional && <span className="font-normal text-slate-400"> (opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`contacto-${campo}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ContactForm() {
  const [datos, setDatos] = useState<ContactFormData>(FORMULARIO_CONTACTO_VACIO)
  const [errores, setErrores] = useState<ContactErrors>({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const honeypotRef = useRef<HTMLInputElement>(null)
  const marcaTiempo = useFormTimestamp()

  // Las tarjetas de la página piden un asunto, y otras páginas lo envían en la URL
  // (/contacto?asunto=...#formulario): se preselecciona si es una opción válida
  useEffect(() => {
    const preseleccionar = (asunto: string | null) => {
      if (!asunto || !(ASUNTOS as readonly string[]).includes(asunto)) return
      setDatos((previos) => ({ ...previos, asunto }))
      setErrores((previos) => ({ ...previos, asunto: undefined }))
    }
    const alPedirAsunto = (e: Event) => preseleccionar((e as CustomEvent<string>).detail)

    // La página es estática: el parámetro se lee en el navegador, después de hidratar
    const desdeUrl = new URLSearchParams(window.location.search).get('asunto')
    const temporizador = window.setTimeout(() => preseleccionar(desdeUrl), 0)

    window.addEventListener(EVENTO_ASUNTO_CONTACTO, alPedirAsunto)
    return () => {
      window.clearTimeout(temporizador)
      window.removeEventListener(EVENTO_ASUNTO_CONTACTO, alPedirAsunto)
    }
  }, [])

  const actualizar = (campo: keyof ContactFormData) => (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const siguiente = { ...datos, [campo]: e.target.value }
    setDatos(siguiente)

    // Si el campo ya mostraba un error, se reevalúa mientras el cliente lo corrige
    if (errores[campo]) {
      setErrores((previos) => ({ ...previos, [campo]: validarCampoContacto(campo, siguiente) }))
    }
  }

  const validarAlSalir = (campo: keyof ContactFormData) => () => {
    if (datos[campo].trim() === '') return
    setErrores((previos) => ({ ...previos, [campo]: validarCampoContacto(campo, datos) }))
  }

  const propsCampo = (campo: keyof ContactFormData) => ({
    id: `contacto-${campo}`,
    name: campo,
    value: datos[campo],
    onChange: actualizar(campo),
    onBlur: validarAlSalir(campo),
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `contacto-${campo}-error` : undefined,
    className: claseInput(Boolean(errores[campo])),
  })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (enviando) return

    const erroresActuales = validarContacto(datos)
    setErrores(erroresActuales)
    setErrorServidor('')

    const primerError = (Object.keys(erroresActuales) as (keyof ContactFormData)[])[0]
    if (primerError) {
      document.getElementById(`contacto-${primerError}`)?.focus()
      return
    }

    setEnviando(true)

    try {
      const resultado = await crearMensajeContacto(datos, {
        honeypot: honeypotRef.current?.value ?? '',
        timestamp: marcaTiempo?.timestamp,
        firma: marcaTiempo?.firma,
      })

      if (!resultado.ok) {
        setErrorServidor(resultado.error)
        if (resultado.fieldErrors) setErrores(resultado.fieldErrors)
        setEnviando(false)
        return
      }

      track('generate_lead', { tipo: 'contacto' })
      setEnviado(true)
      setEnviando(false)
    } catch (error) {
      console.error('[Contacto]', 'crearMensajeContacto falló desde el cliente', error)
      setErrorServidor(
        'No pudimos enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo o escríbenos por WhatsApp.'
      )
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <CheckCircle size={48} className="text-taelco-cian-dark" />
        <p className="text-lg font-bold text-slate-900">¡Mensaje enviado!</p>
        <p className="max-w-sm text-sm text-slate-500 leading-relaxed">
          Recibimos tu mensaje. Te contactamos en menos de 24 horas hábiles.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      {errorServidor && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <TriangleAlert size={20} className="mt-0.5 flex-shrink-0 text-red-600" />
          <p>{errorServidor}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <HoneypotField ref={honeypotRef} />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Campo campo="nombre" label="Nombre" error={errores.nombre}>
            <input {...propsCampo('nombre')} type="text" autoComplete="name" placeholder="Ej: Carlos Ramírez" />
          </Campo>

          <Campo campo="email" label="Correo electrónico" error={errores.email}>
            <input {...propsCampo('email')} type="email" autoComplete="email" inputMode="email" placeholder="tucorreo@empresa.com" />
          </Campo>

          <Campo campo="telefono" label="Teléfono" error={errores.telefono} opcional>
            <input {...propsCampo('telefono')} type="tel" autoComplete="tel" inputMode="tel" placeholder="Ej: 313 294 5368" />
          </Campo>

          <Campo campo="asunto" label="Asunto" error={errores.asunto}>
            <select {...propsCampo('asunto')}>
              <option value="">Selecciona…</option>
              {ASUNTOS.map((asunto) => (
                <option key={asunto} value={asunto}>
                  {asunto}
                </option>
              ))}
            </select>
          </Campo>

          <div className="sm:col-span-2">
            <Campo campo="mensaje" label="Mensaje" error={errores.mensaje}>
              <textarea {...propsCampo('mensaje')} rows={5} placeholder="Cuéntanos en qué te podemos ayudar…" />
            </Campo>
          </div>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-taelco-azul py-4 text-base font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:px-8"
        >
          {enviando ? <Loader2 size={20} className="animate-spin" /> : <Send size={18} />}
          {enviando ? 'Enviando…' : 'Enviar mensaje'}
        </button>

        <p className="text-xs text-slate-400 leading-relaxed">
          Al enviar este formulario, tus datos se tratarán conforme a nuestra{' '}
          <Link href="/privacidad" className="font-medium text-slate-500 underline hover:text-taelco-azul">
            política de privacidad
          </Link>
          .
        </p>
      </form>
    </div>
  )
}
