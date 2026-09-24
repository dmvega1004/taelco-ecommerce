'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import Link from 'next/link'
import { CheckCircle, Loader2, Package, TriangleAlert, X } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import { formatCOP } from '@/lib/utils'
import { crearCotizacion } from '@/app/(storefront)/carrito/actions'
import { useFormTimestamp } from '@/hooks/useFormTimestamp'
import HoneypotField from '@/components/ui/HoneypotField'
import { track } from '@/lib/analytics'
import {
  DEPARTAMENTOS,
  FORMULARIO_COTIZACION_VACIO,
  validarCampoCotizacion,
  validarCotizacion,
  type QuoteErrors,
  type QuoteFormData,
} from '@/lib/quote-request'

const ETIQUETA = 'block text-sm font-semibold text-slate-700 mb-1.5'
const SELECTOR_FOCUSABLES =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

function claseInput(hayError: boolean): string {
  return `w-full rounded-lg border bg-white px-4 py-2.5 text-slate-800 placeholder:text-slate-400 outline-none transition focus:ring-2 ${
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
  campo: keyof QuoteFormData
  label: string
  error?: string
  opcional?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={`cotizacion-${campo}`} className={ETIQUETA}>
        {label}
        {opcional && <span className="font-normal text-slate-400"> (opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`cotizacion-${campo}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

type Props = {
  open: boolean
  onClose: () => void
}

// Se monta solo mientras el modal está abierto: así cada apertura arranca con un
// componente nuevo (formulario limpio) en vez de tener que resetear estado en un efecto.
export default function QuoteRequestModal({ open, onClose }: Props) {
  if (!open) return null
  return <QuoteRequestDialog onClose={onClose} />
}

function QuoteRequestDialog({ onClose }: { onClose: () => void }) {
  const items = useCartStore((state) => state.items)

  const [datos, setDatos] = useState<QuoteFormData>(FORMULARIO_COTIZACION_VACIO)
  const [errores, setErrores] = useState<QuoteErrors>({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const marcaTiempo = useFormTimestamp()

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  // Foco atrapado dentro del modal, cierre con Escape, bloqueo de scroll y devolución
  // del foco al elemento que abrió el modal.
  useEffect(() => {
    const disparador = document.activeElement as HTMLElement | null

    const nodo = dialogRef.current
    const focosables = () => Array.from(nodo?.querySelectorAll<HTMLElement>(SELECTOR_FOCUSABLES) ?? [])
    focosables()[0]?.focus()

    const overflowPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const manejarTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }

      if (e.key !== 'Tab') return

      const lista = focosables()
      if (lista.length === 0) return

      const primero = lista[0]
      const ultimo = lista[lista.length - 1]

      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primero.focus()
      }
    }

    document.addEventListener('keydown', manejarTeclado)

    return () => {
      document.removeEventListener('keydown', manejarTeclado)
      document.body.style.overflow = overflowPrevio
      disparador?.focus?.()
    }
  }, [])

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)

  const actualizar = (campo: keyof QuoteFormData) => (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const siguiente = { ...datos, [campo]: e.target.value }
    setDatos(siguiente)

    // Si el campo ya mostraba un error, se reevalúa mientras el cliente lo corrige
    if (errores[campo]) {
      setErrores((previos) => ({ ...previos, [campo]: validarCampoCotizacion(campo, siguiente) }))
    }
  }

  const validarAlSalir = (campo: keyof QuoteFormData) => () => {
    if (datos[campo].trim() === '') return
    setErrores((previos) => ({ ...previos, [campo]: validarCampoCotizacion(campo, datos) }))
  }

  const propsCampo = (campo: keyof QuoteFormData) => ({
    id: `cotizacion-${campo}`,
    name: campo,
    value: datos[campo],
    onChange: actualizar(campo),
    onBlur: validarAlSalir(campo),
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `cotizacion-${campo}-error` : undefined,
    className: claseInput(Boolean(errores[campo])),
  })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (enviando) return

    const erroresActuales = validarCotizacion(datos)
    setErrores(erroresActuales)
    setErrorServidor('')

    const primerError = (Object.keys(erroresActuales) as (keyof QuoteFormData)[])[0]
    if (primerError) {
      document.getElementById(`cotizacion-${primerError}`)?.focus()
      return
    }

    setEnviando(true)

    try {
      // El carrito NO se vacía: el cliente puede pedir cotización y además comprar.
      const resultado = await crearCotizacion(
        datos,
        items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          name: item.variantName ? `${item.name} — ${item.variantName}` : item.name,
          sku: item.sku,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        {
          honeypot: honeypotRef.current?.value ?? '',
          timestamp: marcaTiempo?.timestamp,
          firma: marcaTiempo?.firma,
        }
      )

      if (!resultado.ok) {
        setErrorServidor(resultado.error)
        if (resultado.fieldErrors) setErrores(resultado.fieldErrors)
        setEnviando(false)
        return
      }

      track('generate_lead', { tipo: 'cotizacion' })
      setEnviado(true)
      setEnviando(false)
    } catch (error) {
      console.error('[Cotizacion]', 'crearCotizacion falló desde el cliente', error)
      setErrorServidor(
        'No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo o escríbenos por WhatsApp.'
      )
      setEnviando(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="absolute inset-0 bg-slate-900/60" aria-hidden="true" />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cotizacion-titulo"
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-100 bg-white px-6 py-4 sm:px-8">
          <h2 id="cotizacion-titulo" className="text-lg font-bold text-taelco-carbon">
            Solicitar cotización empresarial
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-6 sm:px-8">
          {enviado ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle size={48} className="text-taelco-cian-dark" />
              <p className="text-lg font-bold text-slate-900">¡Solicitud enviada!</p>
              <p className="max-w-sm text-sm text-slate-500 leading-relaxed">
                Recibimos tu solicitud. Te contactamos en menos de 24 horas hábiles.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-taelco-azul px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover"
              >
                Cerrar
              </button>
            </div>
          ) : (
            <>
              {/* Resumen del carrito que se va a cotizar */}
              <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Vas a cotizar {items.length} {items.length === 1 ? 'producto' : 'productos'}
                </p>
                <ul className="flex flex-col gap-2">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-center gap-2 text-slate-600">
                        <Package size={14} className="flex-shrink-0 text-slate-400" />
                        <span className="truncate">
                          {item.name}
                          {item.variantName && <span className="text-slate-400"> — {item.variantName}</span>}
                        </span>
                      </span>
                      <span className="flex-shrink-0 font-medium text-slate-700">× {item.quantity}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-sm">
                  <span className="font-semibold text-slate-700">Total estimado</span>
                  <span className="font-bold text-slate-900">{formatCOP(subtotal)}</span>
                </div>
              </div>

              {errorServidor && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                >
                  <TriangleAlert size={20} className="mt-0.5 flex-shrink-0 text-red-600" />
                  <p>{errorServidor}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <HoneypotField ref={honeypotRef} />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Campo campo="nombreContacto" label="Nombre de contacto" error={errores.nombreContacto}>
                    <input {...propsCampo('nombreContacto')} type="text" autoComplete="name" placeholder="Ej: Laura Gómez" />
                  </Campo>

                  <Campo campo="empresa" label="Empresa o conjunto residencial" error={errores.empresa} opcional>
                    <input {...propsCampo('empresa')} type="text" autoComplete="organization" placeholder="Ej: Conjunto Los Robles" />
                  </Campo>

                  <Campo campo="documento" label="NIT o cédula" error={errores.documento} opcional>
                    <input {...propsCampo('documento')} type="text" autoComplete="off" placeholder="Ej: 900123456-1" />
                  </Campo>

                  <Campo campo="email" label="Correo electrónico" error={errores.email}>
                    <input
                      {...propsCampo('email')}
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      placeholder="tucorreo@empresa.com"
                    />
                  </Campo>

                  <Campo campo="telefono" label="Teléfono" error={errores.telefono}>
                    <input
                      {...propsCampo('telefono')}
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="Ej: 313 294 5368"
                    />
                  </Campo>

                  <Campo campo="departamento" label="Departamento" error={errores.departamento} opcional>
                    <select {...propsCampo('departamento')} autoComplete="address-level1">
                      <option value="">Selecciona…</option>
                      {DEPARTAMENTOS.map((departamento) => (
                        <option key={departamento} value={departamento}>
                          {departamento}
                        </option>
                      ))}
                    </select>
                  </Campo>

                  <Campo campo="ciudad" label="Ciudad" error={errores.ciudad} opcional>
                    <input {...propsCampo('ciudad')} type="text" autoComplete="address-level2" placeholder="Ej: Bucaramanga" />
                  </Campo>

                  <div className="sm:col-span-2">
                    <Campo campo="mensaje" label="Mensaje o requerimiento" error={errores.mensaje} opcional>
                      <textarea
                        {...propsCampo('mensaje')}
                        rows={4}
                        placeholder="Cuéntanos sobre tu proyecto: cantidad de puertas, tipo de acceso, si requieres instalación..."
                      />
                    </Campo>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={enviando}
                  className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-taelco-azul py-3.5 text-base font-bold text-white transition-colors hover:bg-taelco-azul-hover disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {enviando && <Loader2 size={20} className="animate-spin" />}
                  {enviando ? 'Enviando…' : 'Enviar solicitud'}
                </button>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Al enviar esta solicitud, tus datos se tratarán conforme a nuestra{' '}
                  <Link href="/privacidad" className="font-medium text-slate-500 underline hover:text-taelco-azul">
                    política de privacidad
                  </Link>
                  .
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
