import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { CircleCheck, Clock, Info, MapPin, MessageCircle, Wrench } from 'lucide-react'
import ClearCartOnMount from '@/components/checkout/ClearCartOnMount'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { verificarPedido } from '@/lib/order-token'
import { whatsappUrl } from '@/lib/contacto'
import { formatCOP } from '@/lib/utils'
import type { Customer, Order, OrderItem } from '@/types/order'

// Datos personales de un cliente: nunca se cachean ni se indexan
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Pedido recibido | TAELCO',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ orderNumber: string }>
  searchParams: Promise<{ t?: string | string[] }>
}

const ESTADOS: Record<string, string> = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pagado',
  despachado: 'Despachado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export default async function ConfirmacionPage({ params, searchParams }: Props) {
  const { orderNumber } = await params
  const { t } = await searchParams

  // El enlace solo funciona con la firma que generó el servidor al crear el pedido
  if (!verificarPedido(orderNumber, typeof t === 'string' ? t : undefined)) {
    notFound()
  }

  const admin = getSupabaseAdmin()

  const { data: orden, error: errorOrden } = await admin
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber)
    .maybeSingle<Order>()

  // Un fallo de base de datos no es "pedido inexistente": lo dejamos subir al error.tsx
  if (errorOrden) {
    console.error('[Supabase]', `confirmacion orders.select ${orderNumber}`, errorOrden)
    throw new Error('No se pudo consultar el pedido')
  }

  if (!orden) {
    notFound()
  }

  const { data: items, error: errorItems } = await admin
    .from('order_items')
    .select('*')
    .eq('order_id', orden.id)
    .returns<OrderItem[]>()

  if (errorItems) {
    console.error('[Supabase]', `confirmacion order_items.select ${orderNumber}`, errorItems)
    throw new Error('No se pudo consultar el detalle del pedido')
  }

  let cliente: Pick<Customer, 'full_name'> | null = null

  if (orden.customer_id) {
    const { data, error: errorCliente } = await admin
      .from('customers')
      .select('full_name')
      .eq('id', orden.customer_id)
      .maybeSingle<Pick<Customer, 'full_name'>>()

    if (errorCliente) console.error('[Supabase]', `confirmacion customers.select ${orderNumber}`, errorCliente)
    cliente = data
  }

  const lineas = items ?? []
  const estado = ESTADOS[orden.status ?? ''] ?? orden.status ?? 'En proceso'
  const subtotal = orden.subtotal ?? orden.total_amount
  const pendientePago = orden.status === 'pendiente_pago'
  const contactoWhatsappUrl = whatsappUrl(
    `Hola, acabo de hacer el pedido ${orden.order_number ?? orderNumber} en TAELCO y quiero coordinar el pago y el envío.`
  )

  return (
    <main className="min-h-screen bg-slate-50 py-12">
      <ClearCartOnMount />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
        {/* Encabezado */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-taelco-cian/15 flex items-center justify-center mx-auto mb-5">
            <CircleCheck size={32} className="text-taelco-cian-dark" />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon mb-2">¡Recibimos tu pedido!</h1>
          <p className="text-slate-600">Ya registramos tu solicitud. Guarda tu número de pedido.</p>
        </div>

        {/* Número de pedido */}
        <div className="bg-taelco-carbon rounded-2xl px-6 py-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-taelco-cian mb-2">Número de pedido</p>
          <p className="font-mono text-3xl md:text-4xl font-bold text-white tracking-wide">{orden.order_number ?? orderNumber}</p>
          <span className="inline-block mt-4 bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">
            {estado}
          </span>
        </div>

        {/* Aviso de pago pendiente */}
        {pendientePago && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex items-start gap-3 flex-1">
              <Clock size={22} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
              <div>
                <h2 className="font-bold text-slate-900 mb-1">Tu pedido está pendiente de pago</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  TAELCO se comunicará contigo para coordinar el pago y el flete. Si prefieres, escríbenos y lo
                  agilizamos.
                </p>
              </div>
            </div>
            <a
              href={contactoWhatsappUrl}
              data-origen="confirmacion_pedido"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold px-6 py-3 rounded-lg transition-colors flex-shrink-0"
            >
              <MessageCircle size={18} />
              Escribir por WhatsApp
            </a>
          </div>
        )}

        {/* Productos */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h2 className="text-lg font-bold text-taelco-carbon mb-6 pb-4 border-b border-slate-100">
            Resumen de productos
          </h2>

          <ul className="flex flex-col gap-4 mb-6 pb-6 border-b border-slate-100">
            {lineas.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 text-sm sm:text-base leading-snug">{item.product_name ?? 'Producto'}</p>
                  {item.variant_name && <p className="text-xs text-slate-500 mt-0.5">{item.variant_name}</p>}
                  {item.sku && <p className="text-xs font-mono text-slate-400 mt-0.5">SKU: {item.sku}</p>}
                  <p className="text-xs text-slate-500 mt-1">
                    {item.quantity} × {formatCOP(item.price_at_purchase)}
                  </p>
                </div>
                <p className="font-bold text-slate-900 text-sm sm:text-base flex-shrink-0">
                  {formatCOP(item.price_at_purchase * item.quantity)}
                </p>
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
              <span className="font-semibold text-taelco-cian-dark">
                {orden.shipping_cost == null ? 'Por cotizar' : formatCOP(orden.shipping_cost)}
              </span>
            </div>
            {orden.shipping_cost == null && (
              <p className="-mt-1 text-xs text-slate-500 leading-relaxed">
                El envío se cotiza aparte según peso, volumen y destino. Te lo confirmamos antes del despacho.
              </p>
            )}

            <div className="pt-4 mt-1 border-t border-slate-200">
              <div className="flex justify-between">
                <span className="font-bold text-slate-900 text-base">Total</span>
                <span className="font-bold text-slate-900 text-xl">{formatCOP(orden.total_amount)}</span>
              </div>
              {orden.shipping_cost == null && (
                <p className="mt-1 text-xs text-slate-400 text-right">Valor de los productos. No incluye el envío.</p>
              )}
            </div>
          </div>
        </section>

        {/* Datos de envío */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <h2 className="text-lg font-bold text-taelco-carbon mb-6 pb-4 border-b border-slate-100 flex items-center gap-2">
            <MapPin size={18} className="text-taelco-cian-dark" />
            Datos de envío
          </h2>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            {cliente?.full_name && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Recibe</dt>
                <dd className="mt-0.5 text-slate-800">{cliente.full_name}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Dirección</dt>
              <dd className="mt-0.5 text-slate-800">{orden.shipping_address}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Ciudad</dt>
              <dd className="mt-0.5 text-slate-800">{orden.shipping_city}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Departamento</dt>
              <dd className="mt-0.5 text-slate-800">{orden.shipping_department}</dd>
            </div>
            {orden.customer_notes && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Notas para el despacho</dt>
                <dd className="mt-0.5 text-slate-800 whitespace-pre-line">{orden.customer_notes}</dd>
              </div>
            )}
          </dl>

          {orden.is_local_delivery && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-taelco-cian bg-taelco-cian/15 p-4">
              <Wrench size={20} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
              <p className="text-sm font-semibold text-taelco-cian-dark leading-relaxed">
                Estás en nuestra área de cobertura. Podemos encargarnos de la instalación profesional — te
                contactamos para cotizarla.
              </p>
            </div>
          )}
        </section>

        <div className="text-center">
          <Link href="/tienda" className="text-taelco-azul font-bold hover:text-taelco-azul-hover transition-colors">
            Seguir explorando el catálogo →
          </Link>
        </div>
      </div>
    </main>
  )
}
