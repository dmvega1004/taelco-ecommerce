import Link from 'next/link'
import type { Metadata } from 'next'
import { FileText } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatCOP, formatFecha } from '@/lib/utils'
import { ESTADOS_COTIZACION, estadoInfo } from '@/lib/admin-contacto'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect'
import type { QuoteRequest } from '@/types/admin'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Cotizaciones | Panel TAELCO',
}

const POR_PAGINA = 25

type Props = {
  searchParams: Promise<{ estado?: string; pagina?: string }>
}

export default async function CotizacionesPage({ searchParams }: Props) {
  const { estado, pagina: paginaParam } = await searchParams
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA
  const hasta = desde + POR_PAGINA - 1

  const admin = getSupabaseAdmin()
  let query = admin
    .from('quote_requests')
    .select('id, contact_name, company_name, city, estimated_total, created_at, status', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(desde, hasta)

  if (estado) query = query.eq('status', estado)

  const { data, count, error } = await query.returns<
    Pick<QuoteRequest, 'id' | 'contact_name' | 'company_name' | 'city' | 'estimated_total' | 'created_at' | 'status'>[]
  >()

  if (error) console.error('[Supabase]', 'admin cotizaciones.select', error)

  const cotizaciones = data ?? []

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-taelco-carbon">Cotizaciones</h1>
        <p className="mt-1 text-sm text-slate-500">
          Solicitudes de propuesta formal desde el carrito. No son compras: requieren que TAELCO envíe una cotización.
        </p>
        <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} solicitudes en total</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="flex items-center gap-3" method="get">
          <AutoSubmitSelect
            name="estado"
            defaultValue={estado ?? ''}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          >
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS_COTIZACION).map(([valor, info]) => (
              <option key={valor} value={valor}>
                {info.label}
              </option>
            ))}
          </AutoSubmitSelect>
          <button
            type="submit"
            className="rounded-lg bg-taelco-carbon px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-taelco-carbon-dark"
          >
            Filtrar
          </button>
        </form>
        {estado && (
          <Link
            href="/admin/cotizaciones"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-taelco-azul hover:text-taelco-azul-hover"
          >
            Filtrando por &quot;{estadoInfo(ESTADOS_COTIZACION, estado).label}&quot; · Quitar filtro ×
          </Link>
        )}
      </div>

      {cotizaciones.length === 0 ? (
        <EmptyState icon={FileText} title="No hay cotizaciones que coincidan" description="Las solicitudes empresariales nuevas aparecerán aquí." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Empresa</th>
                  <th className="px-4 py-3">Ciudad</th>
                  <th className="px-4 py-3">Total estimado</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cotizaciones.map((cotizacion) => {
                  const estadoCotizacion = estadoInfo(ESTADOS_COTIZACION, cotizacion.status)
                  return (
                    <tr key={cotizacion.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/cotizaciones/${cotizacion.id}`}
                          className="font-semibold text-taelco-azul hover:text-taelco-azul-hover"
                        >
                          {cotizacion.contact_name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{cotizacion.company_name ?? '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{cotizacion.city ?? '—'}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {cotizacion.estimated_total != null ? formatCOP(cotizacion.estimated_total) : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{formatFecha(cotizacion.created_at)}</td>
                      <td className="px-4 py-3">
                        <Badge color={estadoCotizacion.color}>{estadoCotizacion.label}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/cotizaciones" params={{ estado }} />
          </div>
        </div>
      )}
    </div>
  )
}
