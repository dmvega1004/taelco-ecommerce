import Image from 'next/image'
import Link from 'next/link'
import { FolderKanban } from 'lucide-react'
import { formatDateOnly } from '@/lib/utils'
import { TIPOS_TRABAJO, type Project } from '@/lib/proyectos'
import { getMarcaBySlug } from '@/lib/marcas'

export type ProjectCardData = Pick<Project, 'slug' | 'title' | 'work_type' | 'city' | 'completed_at' | 'cover_url' | 'brands'>

// Paleta por tipo de trabajo: cada intervención tiene una identidad de color propia
// para que el tipo se reconozca de un vistazo en el grid del portafolio.
const COLOR_TIPO: Record<Project['work_type'], string> = {
  instalacion: 'bg-taelco-azul',
  mantenimiento: 'bg-taelco-cian-dark',
  reparacion: 'bg-amber-600',
  fabricacion: 'bg-slate-700',
  adecuacion: 'bg-taelco-carbon',
}

export default function ProjectCard({ project }: { project: ProjectCardData }) {
  const metaPartes = [project.city, project.completed_at ? formatDateOnly(project.completed_at) : null].filter(Boolean)

  return (
    <Link
      href={`/proyectos/${project.slug}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <span
          className={`absolute left-3 top-3 z-10 rounded px-2 py-1 text-[10px] font-black uppercase text-white shadow-md ${COLOR_TIPO[project.work_type]}`}
        >
          {TIPOS_TRABAJO[project.work_type].label}
        </span>
        {project.cover_url ? (
          <Image
            src={project.cover_url}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <FolderKanban size={32} />
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="mb-1.5 text-lg font-bold leading-tight text-slate-800 transition-colors group-hover:text-taelco-azul">
          {project.title}
        </h3>
        {metaPartes.length > 0 && <p className="mb-3 text-sm text-slate-500">{metaPartes.join(' · ')}</p>}

        {project.brands.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.brands.map((slugMarca) => {
              const marca = getMarcaBySlug(slugMarca)
              if (!marca) return null
              return (
                <span key={slugMarca} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                  {marca.nombre}
                </span>
              )
            })}
          </div>
        )}
      </div>
    </Link>
  )
}
