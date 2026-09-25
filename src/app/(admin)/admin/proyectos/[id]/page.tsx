import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import ProjectForm from '@/components/admin/ProjectForm'
import { SERVICIOS_MENU } from '@/lib/servicios'
import type { Project } from '@/lib/proyectos'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const admin = getSupabaseAdmin()
  const { data } = await admin.from('projects').select('title').eq('id', id).maybeSingle<Pick<Project, 'title'>>()
  return { title: data ? `${data.title} | Panel TAELCO` : 'Proyecto | Panel TAELCO' }
}

export default async function EditarProyectoPage({ params }: Props) {
  const { id } = await params
  const admin = getSupabaseAdmin()

  const { data: proyecto, error } = await admin.from('projects').select('*').eq('id', id).maybeSingle<Project>()

  if (error) {
    console.error('[Supabase]', `admin proyecto ${id} projects.select`, error)
    throw new Error('No se pudo consultar el proyecto')
  }

  if (!proyecto) notFound()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/proyectos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a proyectos
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-taelco-carbon">{proyecto.title}</h1>
      </div>

      <ProjectForm project={proyecto} servicios={SERVICIOS_MENU} />
    </div>
  )
}
