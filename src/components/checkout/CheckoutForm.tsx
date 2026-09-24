'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Info, Loader2, Lock, Package, TriangleAlert, Wrench } from 'lucide-react'
import { useCartStore, type CartItem } from '@/lib/store'
import { useHasMounted } from '@/hooks/useHasMounted'
import { useFormTimestamp } from '@/hooks/useFormTimestamp'
import HoneypotField from '@/components/ui/HoneypotField'
import { formatCOP } from '@/lib/utils'
import { whatsappUrl } from '@/lib/contacto'
import { track } from '@/lib/analytics'
import { crearOrden } from '@/app/(storefront)/checkout/actions'
import {
  DEPARTAMENTOS,
  ERROR_ANTISPAM,
  FORMULARIO_VACIO,
  TIPOS_DOCUMENTO,
  esAreaCobertura,
  validarCampo,
  validarCheckout,
  type CheckoutErrors,
  type CheckoutFormData,
} from '@/lib/checkout'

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
  campo: keyof CheckoutFormData
  label: string
  error?: string
  opcional?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={`checkout-${campo}`} className={ETIQUETA}>
        {label}
        {opcional && <span className="font-normal text-slate-400"> (opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`checkout-${campo}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

// Solo datos del producto: nada del cliente
function itemsAnalitica(items: CartItem[]) {
  return items.map((item) => ({
    item_id: item.productId,
    item_name: item.name,
    item_variant: item.variantName,
    price: item.price,
    quantity: item.quantity,
  }))
}

export default function CheckoutForm() {
  const router = useRouter()
  const items = useCartStore((state) => state.items)
  const montado = useHasMounted()

  const [datos, setDatos] = useState<CheckoutFormData>(FORMULARIO_VACIO)
  const [errores, setErrores] = useState<CheckoutErrors>({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)
  const alertaRef = useRef<HTMLDivElement>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const marcaTiempo = useFormTimestamp()
  const inicioRegistrado = useRef(false)

  // Sin productos no hay nada que pagar
  useEffect(() => {
    if (montado && items.length === 0 && !enviando) router.replace('/carrito')
  }, [montado, items.length, enviando, router])

  // begin_checkout una sola vez por visita a la página, cuando el carrito ya se leyó
  useEffect(() => {
    if (!montado || items.length === 0 || inicioRegistrado.current) return
    inicioRegistrado.current = true
    track('begin_checkout', {
      currency: 'COP',
      value: items.reduce((acc, item) => acc + item.price * item.quantity, 0),
      items: itemsAnalitica(items),
    })
  }, [montado, items])

  useEffect(() => {
    if (errorServidor) alertaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [errorServidor])

  if (!montado || items.length === 0) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-taelco-azul" />
      </div>
    )
  }

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const enCobertura = esAreaCobertura(datos.departamento, datos.ciudad)

  const actualizar = (campo: keyof CheckoutFormData) => (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const siguiente = { ...datos, [campo]: e.target.value } as CheckoutFormData
    setDatos(siguiente)

    // Si el campo ya mostraba un error, se reevalúa mientras el cliente lo corrige
    if (errores[campo]) {
      setErrores((previos) => ({ ...previos, [campo]: validarCampo(campo, siguiente) }))
    }
  }

  const validarAlSalir = (campo: keyof CheckoutFormData) => () => {
    if (datos[campo].trim() === '') return
    setErrores((previos) => ({ ...previos, [campo]: validarCampo(campo, datos) }))
  }

  const propsCampo = (campo: keyof CheckoutFormData) => ({
    id: `checkout-${campo}`,
    name: campo,
    value: datos[campo],
    onChange: actualizar(campo),
    onBlur: validarAlSalir(campo),
    'aria-invalid': Boolean(errores[campo]),
    'aria-describedby': errores[campo] ? `checkout-${campo}-error` : undefined,
    className: claseInput(Boolean(errores[campo])),
  })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (enviando) return

    const erroresActuales = validarCheckout(datos)
    setErrores(erroresActuales)
    setErrorServidor('')

    const primerError = (Object.keys(erroresActuales) as (keyof CheckoutFormData)[])[0]
    if (primerError) {
      document.getElementById(`checkout-${primerError}`)?.focus()
      return
    }

    setEnviando(true)

    try {
      // Solo se envían ids y cantidades: el precio lo recalcula el servidor
      const resultado = await crearOrden(
        datos,
        items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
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

      // Valor calculado por el servidor, no el del carrito
      track('purchase', {
        transaction_id: resultado.orderNumber,
        currency: 'COP',
        value: resultado.subtotal,
        items: itemsAnalitica(items),
      })

      // El carrito se vacía en la página de confirmación
      router.push(
        `/checkout/confirmacion/${encodeURIComponent(resultado.orderNumber)}?t=${encodeURIComponent(resultado.token)}`
      )
    } catch (error) {
      console.error('[Checkout]', 'crearOrden falló desde el cliente', error)
      setErrorServidor(
        'No pudimos enviar tu pedido. Revisa tu conexión e inténtalo de nuevo o escríbenos por WhatsApp.'
      )
      setEnviando(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/* ── COLUMNA IZQUIERDA: Formulario ── */}
      <form id="checkout-form" onSubmit={handleSubmit} noValidate className="lg:col-span-2 flex flex-col gap-6">
        <HoneypotField ref={honeypotRef} />

        {errorServidor && (
          <div
            ref={alertaRef}
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <TriangleAlert size={20} className="mt-0.5 flex-shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">No pudimos crear tu pedido</p>
              <p className="mt-0.5">{errorServidor}</p>
              {errorServidor === ERROR_ANTISPAM ? (
                <a
                  href={whatsappUrl('Hola, intenté hacer un pedido en la tienda y no pude completarlo.')}
                  data-origen="checkout_error"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold underline hover:text-red-900"
                >
                  Escribir por WhatsApp
                </a>
              ) : (
                <Link href="/carrito" className="mt-2 inline-block font-semibold underline hover:text-red-900">
                  Volver al carrito
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Datos de facturación */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h2 className="text-lg font-bold text-taelco-carbon mb-6 pb-4 border-b border-slate-100">
            Datos de facturación
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Campo campo="tipoDocumento" label="Tipo de documento" error={errores.tipoDocumento}>
              <select {...propsCampo('tipoDocumento')} autoComplete="off">
                <option value="">Selecciona…</option>
                {TIPOS_DOCUMENTO.map((tipo) => (
                  <option key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo campo="numeroDocumento" label="Número de documento" error={errores.numeroDocumento}>
              <input {...propsCampo('numeroDocumento')} type="text" autoComplete="off" placeholder="Ej: 1098765432" />
            </Campo>

            <div className="sm:col-span-2">
              <Campo campo="nombre" label="Nombre completo o razón social" error={errores.nombre}>
                <input {...propsCampo('nombre')} type="text" autoComplete="name" placeholder="Ej: Carlos Ramírez" />
              </Campo>
            </div>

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
          </div>
        </section>

        {/* Datos de envío */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h2 className="text-lg font-bold text-taelco-carbon mb-6 pb-4 border-b border-slate-100">
            Datos de envío
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Campo campo="departamento" label="Departamento" error={errores.departamento}>
              <select {...propsCampo('departamento')} autoComplete="address-level1">
                <option value="">Selecciona…</option>
                {DEPARTAMENTOS.map((departamento) => (
                  <option key={departamento} value={departamento}>
                    {departamento}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo campo="ciudad" label="Ciudad" error={errores.ciudad}>
              <input {...propsCampo('ciudad')} type="text" autoComplete="address-level2" placeholder="Ej: Bucaramanga" />
            </Campo>

            {enCobertura && (
              <div
                role="status"
                className="sm:col-span-2 flex items-start gap-3 rounded-xl border border-taelco-cian bg-taelco-cian/15 p-4"
              >
                <Wrench size={20} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                <p className="text-sm font-semibold text-taelco-cian-dark leading-relaxed">
                  Estás en nuestra área de cobertura. Podemos encargarnos de la instalación profesional — te
                  contactamos para cotizarla.
                </p>
              </div>
            )}

            <div className="sm:col-span-2">
              <Campo campo="direccion" label="Dirección" error={errores.direccion}>
                <input
                  {...propsCampo('direccion')}
                  type="text"
                  autoComplete="street-address"
                  placeholder="Ej: Carrera 27 # 45-10, Torre 2, Apto 301"
                />
              </Campo>
            </div>

            <div className="sm:col-span-2">
              <Campo campo="notas" label="Notas para el despacho" error={errores.notas} opcional>
                <textarea
                  {...propsCampo('notas')}
                  rows={3}
                  placeholder="Ej: Entregar en portería, horario de recepción, referencias del lugar…"
                />
              </Campo>
            </div>
          </div>
        </section>
      </form>

      {/* ── COLUMNA DERECHA: Resumen del pedido ── */}
      <aside className="lg:col-span-1">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold text-slate-900 mb-5 pb-4 border-b border-slate-100">
            Resumen del pedido
          </h2>

          <ul className="flex flex-col gap-4 mb-5 pb-5 border-b border-slate-100">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="relative w-16 h-16 flex-shrink-0 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
                  {item.image_url ? (
                    <Image src={item.image_url} alt={item.name} fill sizes="64px" className="object-contain p-1.5" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package size={22} className="text-slate-400" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 leading-snug">{item.name}</p>
                  {item.variantName && <p className="text-xs text-slate-500">{item.variantName}</p>}
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.quantity} × {formatCOP(item.price)}
                  </p>
                </div>
                <p className="text-sm font-bold text-slate-900 flex-shrink-0">{formatCOP(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-medium text-slate-800">{formatCOP(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Info size={14} className="text-taelco-cian-dark flex-shrink-0" />
                Envío
              </span>
              <span className="font-semibold text-taelco-cian-dark">Por cotizar</span>
            </div>
            <p className="-mt-1 text-xs text-slate-500 leading-relaxed">
              El flete se calcula según peso, volumen y destino. Te lo confirmamos antes del despacho.
            </p>

            <div className="pt-4 mt-1 border-t border-slate-200">
              <div className="flex justify-between">
                <span className="font-bold text-slate-900 text-base">Total</span>
                <span className="font-bold text-slate-900 text-xl">{formatCOP(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400 text-right">Valor de los productos. No incluye el envío.</p>
            </div>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={enviando}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover disabled:opacity-70 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors text-base shadow-md shadow-blue-200"
          >
            {enviando ? <Loader2 size={20} className="animate-spin" /> : <Lock size={20} />}
            {enviando ? 'Creando tu pedido…' : 'Confirmar pedido'}
          </button>

          <p className="mt-3 text-center text-xs text-slate-500 leading-relaxed">
            Tu pedido quedará pendiente de pago. Te contactaremos para coordinar el pago y el flete.
          </p>

          <p className="mt-2 text-center text-xs text-slate-400 leading-relaxed">
            Al confirmar tu pedido, tus datos se tratarán conforme a nuestra{' '}
            <Link href="/privacidad" className="font-medium text-slate-500 underline hover:text-taelco-azul">
              política de privacidad
            </Link>
            .
          </p>

          <Link
            href="/carrito"
            className="mt-4 block text-center text-sm font-medium text-slate-500 hover:text-taelco-azul transition-colors"
          >
            Volver al carrito
          </Link>
        </div>
      </aside>
    </div>
  )
}
