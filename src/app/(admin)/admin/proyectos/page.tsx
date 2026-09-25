import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { FolderKanban, Pencil, Plus } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { formatDateOnly } from '@/lib/utils'
import { TIPOS_TRABAJO, type Project, type WorkType } from '@/lib/proyectos'
import { SERVICIOS, esSlugServicio } from '@/lib/servicios'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect'
import ProjectQuickActions from '@/components/admin/ProjectQuickActions'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Proyectos | Panel TAELCO',
}

const POR_PAGINA = 25

type Props = {
  searchParams: Promise<{ tipo?: string; estado?: string; servicio?: string; pagina?: string }>
}

type FilaProyecto = Pick<Project, 'id' | 'title' | 'work_type' | 'city' | 'completed_at' | 'cover_url' | 'featured' | 'active'>

export default async function ProyectosPage({ searchParams }: Props) {
  const { tipo, estado, servicio, pagina: paginaParam } = await searchParams
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA
  const hasta = desde + POR_PAGINA - 1

  const admin = getSupabaseAdmin()
  let query = admin
    .from('projects')
    .select('id, title, work_type, city, completed_at, cover_url, featured, active', { count: 'exact' })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
    .range(desde, hasta)

  if (tipo) query = query.eq('work_type', tipo)
  if (estado === 'activo') query = query.eq('active', true)
  if (estado === 'inactivo') query = query.eq('active', false)
  if (esSlugServicio(servicio)) query = query.contains('services', [servicio])

  const { data, count, error } = await query.returns<FilaProyecto[]>()

  if (error) console.error('[Supabase]', 'admin proyectos.select', error)

  const proyectos = data ?? []

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-taelco-carbon">Proyectos</h1>
          <p className="mt-1 text-sm text-slate-500">Portafolio de trabajos realizados.</p>
          <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} proyectos en total</p>
        </div>
        <Link
          href="/admin/proyectos/nuevo"
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover"
        >
          <Plus size={16} />
          Nuevo proyecto
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="flex flex-wrap items-center gap-3" method="get">
          <AutoSubmitSelect
            name="tipo"
            defaultValue={tipo ?? ''}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          >
            <option value="">Todos los tipos</option>
            {Object.entries(TIPOS_TRABAJO).map(([valor, info]) => (
              <option key={valor} value={valor}>
                {info.label}
              </option>
            ))}
          </AutoSubmitSelect>
          <AutoSubmitSelect
            name="estado"
            defaultValue={estado ?? ''}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activos</option>
            <option value="inactivo">Inactivos</option>
          </AutoSubmitSelect>
          <AutoSubmitSelect
            name="servicio"
            aria-label="Servicio"
            defaultValue={servicio ?? ''}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20"
          >
            <option value="">Todos los servicios</option>
            {SERVICIOS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.nombreCorto}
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
        {(tipo || estado || servicio) && (
          <Link href="/admin/proyectos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-taelco-azul hover:text-taelco-azul-hover">
            Quitar filtros ×
          </Link>
        )}
      </div>

      {proyectos.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No hay proyectos que coincidan" description="Crea el primero con el botón 'Nuevo proyecto'." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Portada</th>
                  <th className="px-4 py-3">Título</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Municipio</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {proyectos.map((proyecto) => (
                  <tr key={proyecto.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-4 py-3">
                      {proyecto.cover_url ? (
                        <div className="relative h-12 w-16 overflow-hidden rounded-md border border-slate-200">
                          <Image src={proyecto.cover_url} alt="" fill sizes="64px" className="object-cover" />
                        </div>
                      ) : (
                        <div className="flex h-12 w-16 items-center justify-center rounded-md border border-dashed border-slate-200 text-slate-300">
                          <FolderKanban size={16} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/proyectos/${proyecto.id}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-taelco-azul hover:text-taelco-azul-hover"
                      >
                        <Pencil size={13} />
                        {proyecto.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{TIPOS_TRABAJO[proyecto.work_type as WorkType]?.label ?? proyecto.work_type}</td>
                    <td className="px-4 py-3 text-slate-600">{proyecto.city ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{proyecto.completed_at ? formatDateOnly(proyecto.completed_at) : '—'}</td>
                    <td className="px-4 py-3">
                      <Badge color={proyecto.active ? 'green' : 'slate'}>{proyecto.active ? 'Activo' : 'Inactivo'}</Badge>
                      {proyecto.featured && (
                        <span className="ml-1.5">
                          <Badge color="amber">Destacado</Badge>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <ProjectQuickActions id={proyecto.id} active={proyecto.active} featured={proyecto.featured} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/proyectos" params={{ tipo, estado, servicio }} />
          </div>
        </div>
      )}
    </div>
  )
}
