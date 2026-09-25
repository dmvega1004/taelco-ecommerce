import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import ProjectCard, { type ProjectCardData } from '@/components/ui/ProjectCard'

// Hasta 3 proyectos activos, del más reciente al más antiguo. Con `servicio`, solo los que tienen
// ese servicio asignado en el panel (projects.services). Si no hay ninguno, la sección no se muestra.
export default async function ProyectosRelacionados({
  servicio,
  titulo,
  fondo = 'bg-white',
}: {
  servicio?: string
  titulo: string
  fondo?: string
}) {
  let query = supabase
    .from('projects')
    .select('slug, title, work_type, city, completed_at, cover_url, brands')
    .eq('active', true)
    .order('completed_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(3)

  if (servicio) query = query.contains('services', [servicio])

  const { data: proyectos, error } = await query.returns<ProjectCardData[]>()

  if (error) console.error('[Supabase]', `servicios proyectos relacionados servicio=${servicio ?? 'todos'}`, error)
  if (!proyectos || proyectos.length === 0) return null

  return (
    <section className={`${fondo} px-4 py-20 md:px-8 md:py-24`}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-extrabold text-taelco-carbon md:text-4xl">{titulo}</h2>
          <Link
            href="/proyectos"
            className="font-bold text-taelco-azul transition-colors hover:text-taelco-cian-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-taelco-cian"
          >
            Ver todos los proyectos →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {proyectos.map((proyecto) => (
            <ProjectCard key={proyecto.slug} project={proyecto} />
          ))}
        </div>
      </div>
    </section>
  )
}
