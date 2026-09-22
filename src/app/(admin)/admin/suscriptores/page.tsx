import type { Metadata } from 'next'
import { Search, Users } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatFecha } from '@/lib/utils'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import ExportCsvButton from '@/components/admin/ExportCsvButton'
import type { Subscriber } from '@/types/admin'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Suscriptores | Panel TAELCO',
}

const POR_PAGINA = 25
const LIMITE_EXPORTACION = 5000

type Props = {
  searchParams: Promise<{ buscar?: string; pagina?: string }>
}

export default async function SuscriptoresPage({ searchParams }: Props) {
  const { buscar, pagina: paginaParam } = await searchParams
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA
  const hasta = desde + POR_PAGINA - 1

  const admin = getSupabaseAdmin()

  let query = admin
    .from('subscribers')
    .select('id, full_name, email, city, is_local, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })

  const termino = buscar?.replace(/[%,]/g, '').trim()
  if (termino) query = query.or(`full_name.ilike.%${termino}%,email.ilike.%${termino}%`)

  const { data, count, error } = await query.range(desde, hasta).returns<
    Pick<Subscriber, 'id' | 'full_name' | 'email' | 'city' | 'is_local' | 'created_at'>[]
  >()

  if (error) console.error('[Supabase]', 'admin suscriptores.select', error)

  let queryExportacion = admin
    .from('subscribers')
    .select('full_name, email, city, is_local, created_at')
    .order('created_at', { ascending: false })
    .limit(LIMITE_EXPORTACION)

  if (termino) queryExportacion = queryExportacion.or(`full_name.ilike.%${termino}%,email.ilike.%${termino}%`)

  const { data: paraExportar, error: errorExportacion } = await queryExportacion.returns<
    Pick<Subscriber, 'full_name' | 'email' | 'city' | 'is_local' | 'created_at'>[]
  >()

  if (errorExportacion) console.error('[Supabase]', 'admin suscriptores.select (exportación)', errorExportacion)

  const suscriptores = data ?? []
  const filasExportacion = (paraExportar ?? []).map((s) => ({
    nombre: s.full_name,
    correo: s.email,
    ciudad: s.city ?? '',
    area_metropolitana: s.is_local ? 'Sí' : 'No',
    fecha: formatFecha(s.created_at),
  }))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-taelco-carbon">Suscriptores</h1>
        <p className="mt-1 text-sm text-slate-500">Personas registradas en el boletín desde la página de inicio.</p>
        <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} suscriptores en total</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form className="relative w-full sm:max-w-xs" method="get">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="buscar"
            defaultValue={buscar}
            placeholder="Buscar por nombre o correo"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          />
        </form>
        <ExportCsvButton
          filas={filasExportacion}
          encabezados={[
            { clave: 'nombre', titulo: 'Nombre' },
            { clave: 'correo', titulo: 'Correo' },
            { clave: 'ciudad', titulo: 'Ciudad' },
            { clave: 'area_metropolitana', titulo: 'Área metropolitana' },
            { clave: 'fecha', titulo: 'Fecha' },
          ]}
          nombreArchivo="suscriptores-taelco.csv"
        />
      </div>

      {suscriptores.length === 0 ? (
        <EmptyState icon={Users} title="No hay suscriptores que coincidan" description="Las suscripciones del newsletter aparecerán aquí." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Correo</th>
                  <th className="px-4 py-3">Ciudad</th>
                  <th className="px-4 py-3">Área metropolitana</th>
                  <th className="px-4 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suscriptores.map((suscriptor) => (
                  <tr key={suscriptor.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-800">{suscriptor.full_name}</td>
                    <td className="px-4 py-3 text-slate-600">{suscriptor.email}</td>
                    <td className="px-4 py-3 text-slate-600">{suscriptor.city ?? '—'}</td>
                    <td className="px-4 py-3">
                      {suscriptor.is_local ? <Badge color="green">Sí</Badge> : <Badge color="slate">No</Badge>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatFecha(suscriptor.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/suscriptores" params={{ buscar }} />
          </div>
        </div>
      )}
    </div>
  )
}
