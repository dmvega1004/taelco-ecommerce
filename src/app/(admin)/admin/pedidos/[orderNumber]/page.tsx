import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, MapPin, Wrench } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatCOP, formatFechaHora } from '@/lib/utils'
import { ESTADOS_ENVIO, ESTADOS_PEDIDO } from '@/lib/admin-contacto'
import StatusSelect from '@/components/admin/StatusSelect'
import NotesEditor from '@/components/admin/NotesEditor'
import ShippingCostForm from '@/components/admin/ShippingCostForm'
import ContactActions from '@/components/admin/ContactActions'
import { actualizarCostoEnvio, actualizarEstadoEnvio, actualizarEstadoPedido, actualizarNotasPedido } from '../actions'
import type { Customer, Order, OrderItem } from '@/types/order'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ orderNumber: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderNumber } = await params
  return { title: `Pedido ${orderNumber} | Panel TAELCO` }
}

const OPCIONES_ESTADO = Object.entries(ESTADOS_PEDIDO)
  .filter(([valor]) => valor !== 'pending')
  .map(([value, info]) => ({ value, label: info.label }))

const OPCIONES_ENVIO = Object.entries(ESTADOS_ENVIO).map(([value, info]) => ({ value, label: info.label }))

export default async function PedidoDetallePage({ params }: Props) {
  const { orderNumber } = await params
  const admin = getSupabaseAdmin()

  const { data: orden, error: errorOrden } = await admin
    .from('orders')
    .select('*')
    .eq('order_number', orderNumber)
    .maybeSingle<Order>()

  if (errorOrden) {
    console.error('[Supabase]', `admin pedido ${orderNumber} orders.select`, errorOrden)
    throw new Error('No se pudo consultar el pedido')
  }

  if (!orden) notFound()

  const [{ data: items, error: errorItems }, clienteResult] = await Promise.all([
    admin.from('order_items').select('*').eq('order_id', orden.id).returns<OrderItem[]>(),
    orden.customer_id
      ? admin.from('customers').select('*').eq('id', orden.customer_id).maybeSingle<Customer>()
      : Promise.resolve({ data: null, error: null }),
  ])

  if (errorItems) console.error('[Supabase]', `admin pedido ${orderNumber} order_items.select`, errorItems)
  if (clienteResult.error) console.error('[Supabase]', `admin pedido ${orderNumber} customers.select`, clienteResult.error)

  const cliente = clienteResult.data
  const lineas = items ?? []
  const subtotal = orden.subtotal ?? lineas.reduce((acc, item) => acc + item.price_at_purchase * item.quantity, 0)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/pedidos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a pedidos
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-mono text-2xl font-bold text-taelco-carbon">{orden.order_number}</h1>
          <p className="text-sm text-slate-500">{formatFechaHora(orden.created_at)}</p>
        </div>
      </div>

      <ContactActions
        nombre={cliente?.full_name ?? 'cliente'}
        telefono={cliente?.phone}
        correo={cliente?.email}
        contexto="pedido"
        numeroPedido={orden.order_number}
      />

      {orden.is_local_delivery && (
        <div className="flex items-start gap-3 rounded-xl border border-taelco-cian bg-taelco-cian/15 p-4">
          <Wrench size={20} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
          <p className="text-sm font-semibold text-taelco-cian-dark leading-relaxed">
            Entrega en área metropolitana: candidato a instalación profesional.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Productos */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Productos</h2>
            <ul className="flex flex-col gap-3">
              {lineas.map((item) => (
                <li key={item.id} className="flex justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{item.product_name ?? 'Producto'}</p>
                    {item.variant_name && <p className="text-xs text-slate-500">{item.variant_name}</p>}
                    {item.sku && <p className="font-mono text-xs text-slate-400">SKU: {item.sku}</p>}
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.quantity} × {formatCOP(item.price_at_purchase)}
                    </p>
                  </div>
                  <p className="flex-shrink-0 text-sm font-bold text-slate-900">{formatCOP(item.price_at_purchase * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-1.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800">{formatCOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Envío</span>
                <span className="font-semibold text-slate-800">{orden.shipping_cost == null ? 'Por cotizar' : formatCOP(orden.shipping_cost)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5">
                <span className="font-bold text-slate-900">Total</span>
                <span className="font-bold text-slate-900">{formatCOP(orden.total_amount)}</span>
              </div>
            </div>
          </section>

          {/* Cliente y dirección */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">
              <MapPin size={18} className="text-taelco-cian-dark" />
              Cliente y dirección de envío
            </h2>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Nombre / razón social</dt>
                <dd className="mt-0.5 text-slate-800">{cliente?.full_name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Documento</dt>
                <dd className="mt-0.5 text-slate-800">
                  {cliente?.document_type ?? ''} {cliente?.document_id ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Correo</dt>
                <dd className="mt-0.5 text-slate-800">{cliente?.email ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Teléfono</dt>
                <dd className="mt-0.5 text-slate-800">{cliente?.phone ?? '—'}</dd>
              </div>
              <div className="sm:col-span-2">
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
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Notas del cliente</dt>
                  <dd className="mt-0.5 whitespace-pre-line text-slate-800">{orden.customer_notes}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* Notas internas */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Notas internas</h2>
            <NotesEditor id={orden.id} value={orden.internal_notes ?? ''} action={actualizarNotasPedido} />
          </section>
        </div>

        {/* Panel de gestión */}
        <div className="flex flex-col gap-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-taelco-carbon">Estado del pedido</h2>
            <div className="flex flex-col gap-4">
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">Pago</p>
                <StatusSelect
                  id={orden.id}
                  value={orden.status ?? 'pendiente_pago'}
                  options={OPCIONES_ESTADO}
                  action={actualizarEstadoPedido}
                  confirmTemplate='¿Cambiar el estado de pago a "{label}"?'
                />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">Envío</p>
                <StatusSelect
                  id={orden.id}
                  value={orden.shipping_status}
                  options={OPCIONES_ENVIO}
                  action={actualizarEstadoEnvio}
                  confirmTemplate='¿Cambiar el estado de envío a "{label}"?'
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-taelco-carbon">Flete</h2>
            <ShippingCostForm id={orden.id} value={orden.shipping_cost} action={actualizarCostoEnvio} />
          </section>
        </div>
      </div>
    </div>
  )
}
