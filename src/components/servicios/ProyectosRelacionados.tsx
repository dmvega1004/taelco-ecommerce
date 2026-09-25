import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import type { FiltroProyectos } from '@/lib/servicios'
import ProjectCard, { type ProjectCardData } from '@/components/ui/ProjectCard'

// Quita lo que tiene significado en los filtros de PostgREST
const limpiar = (texto: string) => texto.replace(/[,()*%\\{}"]/g, '')

// Hasta 3 proyectos activos que cumplan el filtro, del más reciente al más antiguo.
// Si ninguno cumple, la sección no se muestra.
export default async function ProyectosRelacionados({
  filtro,
  titulo,
  fondo = 'bg-white',
}: {
  filtro: FiltroProyectos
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

  if (filtro.tiposTrabajo?.length) query = query.in('work_type', filtro.tiposTrabajo)
  if (filtro.sectores?.length) query = query.in('sector', filtro.sectores)

  const alternativas = [
    ...(filtro.marcas ?? []).map((marca) => `brands.cs.{${limpiar(marca)}}`),
    ...(filtro.equiposIncluyen ?? []).map((palabra) => `equipment.ilike.*${limpiar(palabra)}*`),
  ]
  if (alternativas.length > 0) query = query.or(alternativas.join(','))

  const { data: proyectos, error } = await query.returns<ProjectCardData[]>()

  if (error) console.error('[Supabase]', `servicios proyectos relacionados "${titulo}"`, error)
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
