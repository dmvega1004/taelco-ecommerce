import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import ProjectCard, { type ProjectCardData } from '@/components/ui/ProjectCard'

export default async function FeaturedProjects() {
  const { data: proyectos, error } = await supabase
    .from('projects')
    .select('slug, title, work_type, city, completed_at, cover_url, brands')
    .eq('featured', true)
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .limit(3)
    .returns<ProjectCardData[]>()

  if (error) console.error('[Supabase]', 'home projects.select featured', error)

  if (!proyectos || proyectos.length === 0) return null

  return (
    <section className="px-4 py-20 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col items-center text-center">
          <span className="mb-4 inline-block rounded-full bg-taelco-azul/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-taelco-azul">
            Trabajos realizados
          </span>
          <h2 className="mb-4 text-3xl font-extrabold text-taelco-carbon md:text-4xl">
            Lo que hemos <span className="text-taelco-azul">resuelto</span>
          </h2>
          <Link href="/proyectos" className="font-bold text-taelco-azul transition-colors hover:text-taelco-azul-hover">
            Ver todos los proyectos →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {proyectos.map((proyecto) => (
            <ProjectCard key={proyecto.slug} project={proyecto} />
          ))}
        </div>
      </div>
    </section>
  )
}
