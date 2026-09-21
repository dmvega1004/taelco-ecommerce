import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, Mail, MessageCircle } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatCOP, formatFechaHora } from '@/lib/utils'
import { ESTADOS_COTIZACION, mailtoLink, waLinkParaTelefono } from '@/lib/admin-contacto'
import StatusSelect from '@/components/admin/StatusSelect'
import NotesEditor from '@/components/admin/NotesEditor'
import { actualizarEstadoCotizacion, actualizarNotasCotizacion } from '../actions'
import type { QuoteRequest } from '@/types/admin'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  return { title: `Cotización ${id} | Panel TAELCO` }
}

const OPCIONES_ESTADO = Object.entries(ESTADOS_COTIZACION).map(([value, info]) => ({ value, label: info.label }))

export default async function CotizacionDetallePage({ params }: Props) {
  const { id } = await params
  const admin = getSupabaseAdmin()

  const { data: cotizacion, error } = await admin.from('quote_requests').select('*').eq('id', id).maybeSingle<QuoteRequest>()

  if (error) {
    console.error('[Supabase]', `admin cotizacion ${id} quote_requests.select`, error)
    throw new Error('No se pudo consultar la cotización')
  }

  if (!cotizacion) notFound()

  const productos = cotizacion.cart_snapshot ?? []
  const mensajeWhatsapp = `Hola ${cotizacion.contact_name}, te escribimos de TAELCO sobre tu solicitud de cotización${cotizacion.company_name ? ` para ${cotizacion.company_name}` : ''}.`
  const asuntoCorreo = `TAELCO — Tu solicitud de cotización`
  const cuerpoCorreo = `Hola ${cotizacion.contact_name},\n\nTe escribimos de TAELCO sobre tu solicitud de cotización${cotizacion.company_name ? ` para ${cotizacion.company_name}` : ''}.\n\n`

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/cotizaciones" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a cotizaciones
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-taelco-carbon">{cotizacion.contact_name}</h1>
          <p className="text-sm text-slate-500">{formatFechaHora(cotizacion.created_at)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <a
          href={waLinkParaTelefono(cotizacion.phone, mensajeWhatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1ebe5b]"
        >
          <MessageCircle size={16} />
          Escribir por WhatsApp
        </a>
        <a
          href={mailtoLink(cotizacion.email, asuntoCorreo, cuerpoCorreo)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-taelco-azul hover:text-taelco-azul"
        >
          <Mail size={16} />
          Enviar correo
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Datos de contacto</h2>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Empresa</dt>
                <dd className="mt-0.5 text-slate-800">{cotizacion.company_name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">NIT / Cédula</dt>
                <dd className="mt-0.5 text-slate-800">{cotizacion.document_id ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Correo</dt>
                <dd className="mt-0.5 text-slate-800">{cotizacion.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Teléfono</dt>
                <dd className="mt-0.5 text-slate-800">{cotizacion.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Ciudad</dt>
                <dd className="mt-0.5 text-slate-800">{cotizacion.city ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Departamento</dt>
                <dd className="mt-0.5 text-slate-800">{cotizacion.department ?? '—'}</dd>
              </div>
            </dl>

            {cotizacion.message && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Mensaje del cliente</p>
                <p className="mt-1 whitespace-pre-line text-sm text-slate-800">{cotizacion.message}</p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Productos solicitados</h2>
            {productos.length === 0 ? (
              <p className="text-sm text-slate-500">No se registró un carrito con esta solicitud.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="py-2 pr-4">Producto</th>
                      <th className="py-2 pr-4">SKU</th>
                      <th className="py-2 pr-4">Cantidad</th>
                      <th className="py-2 pr-4">Precio unitario</th>
                      <th className="py-2">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productos.map((producto, indice) => (
                      <tr key={`${producto.product_id ?? producto.name}-${indice}`}>
                        <td className="py-2.5 pr-4 font-semibold text-slate-800">{producto.name}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">{producto.sku ?? '—'}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{producto.quantity}</td>
                        <td className="py-2.5 pr-4 text-slate-600">{formatCOP(producto.unit_price)}</td>
                        <td className="py-2.5 font-semibold text-slate-800">{formatCOP(producto.unit_price * producto.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {cotizacion.estimated_total != null && (
                  <div className="mt-3 flex justify-end border-t border-slate-100 pt-3 text-sm">
                    <span className="font-bold text-slate-900">Total estimado: {formatCOP(cotizacion.estimated_total)}</span>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 border-b border-slate-100 pb-3 font-bold text-taelco-carbon">Notas internas</h2>
            <NotesEditor id={cotizacion.id} value={cotizacion.internal_notes ?? ''} action={actualizarNotasCotizacion} />
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-taelco-carbon">Estado de la gestión</h2>
            <StatusSelect
              id={cotizacion.id}
              value={cotizacion.status}
              options={OPCIONES_ESTADO}
              action={actualizarEstadoCotizacion}
              confirmMessage={(label) => `¿Cambiar el estado de esta cotización a "${label}"?`}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
