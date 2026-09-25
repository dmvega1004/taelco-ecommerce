import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import ProjectForm from '@/components/admin/ProjectForm'
import { SERVICIOS_MENU } from '@/lib/servicios'

export const metadata: Metadata = {
  title: 'Nuevo proyecto | Panel TAELCO',
}

export default function NuevoProyectoPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/proyectos" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a proyectos
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-taelco-carbon">Nuevo proyecto</h1>
      </div>

      <ProjectForm servicios={SERVICIOS_MENU} />
    </div>
  )
}
