import Link from 'next/link'
import type { Metadata } from 'next'
import { Package, Search } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatCOP, formatFecha } from '@/lib/utils'
import { ESTADOS_ENVIO, ESTADOS_PEDIDO, estadoInfo } from '@/lib/admin-contacto'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Pedidos | Panel TAELCO',
}

const POR_PAGINA = 25

type Props = {
  searchParams: Promise<{ estado?: string; buscar?: string; pagina?: string }>
}

type PedidoFila = {
  id: string
  order_number: string | null
  created_at: string
  status: string | null
  shipping_status: string
  total_amount: number
  shipping_city: string | null
  customers: { full_name: string; city: string | null } | { full_name: string; city: string | null }[] | null
}

export default async function PedidosPage({ searchParams }: Props) {
  const { estado, buscar, pagina: paginaParam } = await searchParams
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA
  const hasta = desde + POR_PAGINA - 1

  const admin = getSupabaseAdmin()
  let query = admin
    .from('orders')
    .select(
      'id, order_number, created_at, status, shipping_status, total_amount, shipping_city, customers!inner(full_name, city)',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(desde, hasta)

  if (estado) query = query.eq('status', estado)

  if (buscar) {
    const termino = buscar.replace(/[%,]/g, '').trim()
    if (termino) query = query.or(`order_number.ilike.%${termino}%,customers.full_name.ilike.%${termino}%`)
  }

  const { data, count, error } = await query

  if (error) console.error('[Supabase]', 'admin pedidos.select', error)

  const pedidos = (data as PedidoFila[] | null) ?? []

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-taelco-carbon">Pedidos</h1>
        <p className="mt-1 text-sm text-slate-500">Clientes que completaron el proceso de compra en la tienda.</p>
        <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} pedidos en total</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="flex flex-col gap-3 sm:flex-row sm:items-center" method="get">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              name="buscar"
              defaultValue={buscar}
              placeholder="Buscar por número o cliente"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
            />
          </div>
          <AutoSubmitSelect
            name="estado"
            defaultValue={estado ?? ''}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          >
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS_PEDIDO)
              .filter(([valor]) => valor !== 'pending')
              .map(([valor, info]) => (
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
            href={buscar ? `/admin/pedidos?buscar=${encodeURIComponent(buscar)}` : '/admin/pedidos'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-taelco-azul hover:text-taelco-azul-hover"
          >
            Filtrando por &quot;{estadoInfo(ESTADOS_PEDIDO, estado).label}&quot; · Quitar filtro ×
          </Link>
        )}
      </div>

      {pedidos.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No hay pedidos que coincidan"
          description="Ajusta los filtros o espera a que lleguen nuevos pedidos."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Número</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Ciudad</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Pago</th>
                  <th className="px-4 py-3">Envío</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pedidos.map((pedido) => {
                  const cliente = Array.isArray(pedido.customers) ? pedido.customers[0] : pedido.customers
                  const estadoPago = estadoInfo(ESTADOS_PEDIDO, pedido.status)
                  const estadoEnvio = estadoInfo(ESTADOS_ENVIO, pedido.shipping_status)
                  return (
                    <tr key={pedido.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/pedidos/${pedido.order_number}`}
                          className="font-mono font-semibold text-taelco-azul hover:text-taelco-azul-hover"
                        >
                          {pedido.order_number}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{formatFecha(pedido.created_at)}</td>
                      <td className="px-4 py-3 text-slate-800">{cliente?.full_name ?? '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{pedido.shipping_city ?? cliente?.city ?? '—'}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{formatCOP(pedido.total_amount)}</td>
                      <td className="px-4 py-3">
                        <Badge color={estadoPago.color}>{estadoPago.label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={estadoEnvio.color}>{estadoEnvio.label}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/pedidos" params={{ estado, buscar }} />
          </div>
        </div>
      )}
    </div>
  )
}
