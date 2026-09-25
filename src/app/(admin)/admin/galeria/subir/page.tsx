import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { CONTACTO } from '@/lib/contacto'
import { SERVICIOS_MENU, esSlugServicio } from '@/lib/servicios'
import GaleriaUploadForm from '@/components/admin/GaleriaUploadForm'
import type { ProyectoOpcion } from '@/components/admin/GaleriaFotoCard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Subir fotos | Panel TAELCO',
}

type Props = {
  searchParams: Promise<{ servicio?: string }>
}

export default async function SubirFotosPage({ searchParams }: Props) {
  const { servicio } = await searchParams
  const { data: proyectos, error } = await getSupabaseAdmin()
    .from('projects')
    .select('id, title')
    .order('title', { ascending: true })
    .returns<ProyectoOpcion[]>()

  if (error) console.error('[Supabase]', 'admin galeria subir projects.select', error)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/galeria" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-taelco-azul">
          <ArrowLeft size={16} />
          Volver a la galería
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-taelco-carbon">Subir fotos</h1>
      </div>

      <GaleriaUploadForm
        servicios={SERVICIOS_MENU}
        proyectos={proyectos ?? []}
        municipios={CONTACTO.areaServida}
        servicioInicial={esSlugServicio(servicio) ? servicio : ''}
      />
    </div>
  )
}
