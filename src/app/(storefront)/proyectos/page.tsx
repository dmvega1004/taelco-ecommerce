import Link from 'next/link'
import type { Metadata } from 'next'
import { FolderKanban } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { TIPOS_TRABAJO, type WorkType } from '@/lib/proyectos'
import ProjectCard, { type ProjectCardData } from '@/components/ui/ProjectCard'

export const metadata: Metadata = {
  title: 'Proyectos realizados | TAELCO',
  description:
    'Portafolio de instalaciones, mantenimientos y reparaciones de automatización y control de acceso realizados por TAELCO en Bucaramanga y su área metropolitana.',
}

// Regenera en segundo plano cada 5 minutos para reflejar proyectos nuevos
export const revalidate = 300

type Props = {
  searchParams: Promise<{ tipo?: string }>
}

export default async function ProyectosPage({ searchParams }: Props) {
  const { tipo } = await searchParams
  const tipoValido = tipo && tipo in TIPOS_TRABAJO ? (tipo as WorkType) : undefined

  const { data: tiposDisponiblesData, error: errorTipos } = await supabase
    .from('projects')
    .select('work_type')
    .eq('active', true)
    .returns<{ work_type: WorkType }[]>()

  if (errorTipos) console.error('[Supabase]', 'proyectos tiposDisponibles.select', errorTipos)

  const tiposDisponibles = new Set((tiposDisponiblesData ?? []).map((fila) => fila.work_type))

  let query = supabase
    .from('projects')
    .select('slug, title, work_type, city, completed_at, cover_url, brands')
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('completed_at', { ascending: false })

  if (tipoValido) query = query.eq('work_type', tipoValido)

  const { data: proyectos, error } = await query.returns<ProjectCardData[]>()

  if (error) console.error('[Supabase]', 'proyectos.select', error)

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-taelco-azul/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-taelco-azul">
            Portafolio
          </span>
          <h1 className="mb-4 text-3xl font-extrabold text-taelco-carbon md:text-4xl">
            Trabajos <span className="text-taelco-azul">realizados</span>
          </h1>
          <p className="text-lg leading-relaxed text-slate-600">
            Instalaciones, mantenimientos, fabricaciones y reparaciones de automatización y control de acceso que
            TAELCO ha entregado en conjuntos residenciales, industria, comercio e instituciones.
          </p>
        </div>

        {tiposDisponibles.size > 0 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/proyectos"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                !tipoValido ? 'bg-taelco-azul text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos
            </Link>
            {Object.entries(TIPOS_TRABAJO)
              .filter(([valor]) => tiposDisponibles.has(valor as WorkType))
              .map(([valor, info]) => (
                <Link
                  key={valor}
                  href={`/proyectos?tipo=${valor}`}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    tipoValido === valor ? 'bg-taelco-azul text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {info.label}
                </Link>
              ))}
          </div>
        )}

        {proyectos && proyectos.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {proyectos.map((proyecto) => (
              <ProjectCard key={proyecto.slug} project={proyecto} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-20 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <FolderKanban size={28} className="text-slate-400" />
            </div>
            <h2 className="mb-2 text-xl font-bold text-slate-800">
              {tipoValido ? 'Aún no hay proyectos de este tipo' : 'Aún no hay proyectos publicados'}
            </h2>
            <p className="max-w-sm text-slate-500">Estamos documentando nuestros trabajos. Vuelve pronto.</p>
          </div>
        )}
      </div>
    </main>
  )
}
