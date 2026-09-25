import Link from 'next/link'
import type { Metadata } from 'next'
import { Images, Upload } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { SERVICIOS, SERVICIOS_MENU, esSlugServicio } from '@/lib/servicios'
import type { ServicePhoto } from '@/lib/galeria'
import EmptyState from '@/components/admin/EmptyState'
import Pagination from '@/components/admin/Pagination'
import AutoSubmitSelect from '@/components/admin/AutoSubmitSelect'
import GaleriaFotoCard, { type ProyectoOpcion } from '@/components/admin/GaleriaFotoCard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Galería | Panel TAELCO',
}

const POR_PAGINA = 48
const SELECT_CLASSES =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-taelco-azul focus:ring-2 focus:ring-taelco-azul/20'

type Props = {
  searchParams: Promise<{ servicio?: string; estado?: string; pagina?: string }>
}

export default async function GaleriaPage({ searchParams }: Props) {
  const { servicio, estado, pagina: paginaParam } = await searchParams
  const pagina = Math.max(1, Number(paginaParam) || 1)
  const desde = (pagina - 1) * POR_PAGINA

  const admin = getSupabaseAdmin()
  let query = admin
    .from('service_photos')
    .select('*', { count: 'exact' })
    .order('service_slug', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('taken_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .range(desde, desde + POR_PAGINA - 1)

  if (esSlugServicio(servicio)) query = query.eq('service_slug', servicio)
  if (estado === 'activa') query = query.eq('active', true)
  if (estado === 'oculta') query = query.eq('active', false)

  const [{ data, count, error }, { data: proyectos, error: errorProyectos }] = await Promise.all([
    query.returns<ServicePhoto[]>(),
    admin.from('projects').select('id, title').order('title', { ascending: true }).returns<ProyectoOpcion[]>(),
  ])

  if (error) console.error('[Supabase]', 'admin galeria service_photos.select', error)
  if (errorProyectos) console.error('[Supabase]', 'admin galeria projects.select', errorProyectos)

  const fotos = data ?? []
  const hayFiltros = Boolean(servicio || estado)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-taelco-carbon">Galería</h1>
          <p className="mt-1 text-sm text-slate-500">
            Fotos rápidas de trabajos por servicio. Se muestran en la página de cada servicio; la marcada como portada reemplaza su foto
            principal.
          </p>
          <p className="mt-0.5 text-sm text-slate-400">{count ?? 0} fotos{hayFiltros ? ' con estos filtros' : ' en total'}</p>
        </div>
        <Link
          href={esSlugServicio(servicio) ? `/admin/galeria/subir?servicio=${servicio}` : '/admin/galeria/subir'}
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover"
        >
          <Upload size={16} />
          Subir fotos
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form className="flex flex-wrap items-center gap-3" method="get">
          <AutoSubmitSelect name="servicio" aria-label="Servicio" defaultValue={servicio ?? ''} className={SELECT_CLASSES}>
            <option value="">Todos los servicios</option>
            {SERVICIOS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.nombreCorto}
              </option>
            ))}
          </AutoSubmitSelect>
          <AutoSubmitSelect name="estado" aria-label="Estado" defaultValue={estado ?? ''} className={SELECT_CLASSES}>
            <option value="">Todos los estados</option>
            <option value="activa">Activas</option>
            <option value="oculta">Ocultas</option>
          </AutoSubmitSelect>
          <button
            type="submit"
            className="rounded-lg bg-taelco-carbon px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-taelco-carbon-dark"
          >
            Filtrar
          </button>
        </form>
        {hayFiltros && (
          <Link href="/admin/galeria" className="inline-flex items-center gap-1.5 text-sm font-semibold text-taelco-azul hover:text-taelco-azul-hover">
            Quitar filtros ×
          </Link>
        )}
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          No pudimos cargar la galería. Recarga la página; si sigue fallando, revisa que la migración 14 esté aplicada.
        </div>
      ) : fotos.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No hay fotos que coincidan"
          description={hayFiltros ? 'Prueba con otros filtros.' : "Sube las primeras con el botón 'Subir fotos'."}
        />
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {fotos.map((foto) => (
              <GaleriaFotoCard key={`${foto.id}-${foto.updated_at}`} foto={foto} servicios={SERVICIOS_MENU} proyectos={proyectos ?? []} />
            ))}
          </ul>
          <Pagination total={count ?? 0} pagina={pagina} basePath="/admin/galeria" params={{ servicio, estado }} porPagina={POR_PAGINA} />
        </>
      )}
    </div>
  )
}
