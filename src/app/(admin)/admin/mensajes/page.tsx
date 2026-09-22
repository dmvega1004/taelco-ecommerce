import Link from 'next/link'
import type { Metadata } from 'next'
import { Inbox } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatFecha } from '@/lib/utils'
import { ESTADOS_MENSAJE, estadoInfo } from '@/lib/admin-contacto'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect'
import type { ContactMessage } from '@/types/admin'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Mensajes | Panel TAELCO',
}

const POR_PAGINA = 25

type Props = {
  searchParams: Promise<{ estado?: string; pagina?: string }>
}

export default async function MensajesPage({ searchParams }: Props) {
  const { estado, pagina: paginaParam } = await searchParams
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA
  const hasta = desde + POR_PAGINA - 1

  const admin = getSupabaseAdmin()
  let query = admin
    .from('contact_messages')
    .select('id, name, subject, created_at, status', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(desde, hasta)

  if (estado) query = query.eq('status', estado)

  const { data, count, error } = await query.returns<Pick<ContactMessage, 'id' | 'name' | 'subject' | 'created_at' | 'status'>[]>()

  if (error) console.error('[Supabase]', 'admin mensajes.select', error)

  const mensajes = data ?? []

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-taelco-carbon">Mensajes</h1>
        <p className="mt-1 text-sm text-slate-500">Consultas recibidas por el formulario de contacto.</p>
        <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} mensajes en total</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="flex items-center gap-3" method="get">
          <AutoSubmitSelect
            name="estado"
            defaultValue={estado ?? ''}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          >
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS_MENSAJE).map(([valor, info]) => (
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
          <Link href="/admin/mensajes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-taelco-azul hover:text-taelco-azul-hover">
            Filtrando por &quot;{estadoInfo(ESTADOS_MENSAJE, estado).label}&quot; · Quitar filtro ×
          </Link>
        )}
      </div>

      {mensajes.length === 0 ? (
        <EmptyState icon={Inbox} title="No hay mensajes que coincidan" description="Los mensajes del formulario de contacto aparecerán aquí." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Asunto</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mensajes.map((mensaje) => {
                  const estadoMensaje = estadoInfo(ESTADOS_MENSAJE, mensaje.status)
                  return (
                    <tr key={mensaje.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link href={`/admin/mensajes/${mensaje.id}`} className="font-semibold text-taelco-azul hover:text-taelco-azul-hover">
                          {mensaje.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{mensaje.subject ?? '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{formatFecha(mensaje.created_at)}</td>
                      <td className="px-4 py-3">
                        <Badge color={estadoMensaje.color}>{estadoMensaje.label}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/mensajes" params={{ estado }} />
          </div>
        </div>
      )}
    </div>
  )
}
