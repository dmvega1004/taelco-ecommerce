'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { TIPOS_TRABAJO, type Project, type Sector, type WorkType } from '@/lib/proyectos'
import { esSlugServicio } from '@/lib/servicios'
import { eliminarImagenesProyecto } from './upload-actions'

type ActionResult = { ok: boolean; error?: string }
type CrearResult = ActionResult & { id?: string }

const ERROR_GENERICO = 'No pudimos guardar el proyecto. Intenta de nuevo.'
const CODIGO_SLUG_DUPLICADO = '23505'

export type ProyectoInput = {
  slug: string
  title: string
  work_type: WorkType
  sector: Sector | null
  city: string | null
  completed_at: string | null
  client_name: string | null
  show_client_name: boolean
  problem: string | null
  solution: string | null
  equipment: string | null
  brands: string[]
  services: string[]
  cover_url: string | null
  before_url: string | null
  gallery_urls: string[]
  featured: boolean
  sort_order: number
  active: boolean
}

function validarProyecto(input: ProyectoInput): string | null {
  if (!input.title.trim()) return 'El título es obligatorio.'
  if (!input.slug.trim()) return 'El slug es obligatorio.'
  if (!(input.work_type in TIPOS_TRABAJO)) return 'Selecciona un tipo de trabajo válido.'
  if (!input.cover_url) return 'La foto de portada es obligatoria.'
  if (!Array.isArray(input.services) || !input.services.every(esSlugServicio)) return 'Hay un servicio no válido. Recarga la página e intenta de nuevo.'
  return null
}

// Panel, portafolio público y las páginas de los servicios afectados (antes y después del cambio),
// que muestran "Proyectos relacionados", para que se vea sin esperar la revalidación de 5 minutos
function revalidarProyectos(id?: string, servicios: string[] = [], slugs: (string | null | undefined)[] = []) {
  revalidatePath('/admin')
  revalidatePath('/admin/proyectos')
  if (id) revalidatePath(`/admin/proyectos/${id}`)
  revalidatePath('/proyectos')
  revalidatePath('/servicios')
  for (const servicio of new Set(servicios)) revalidatePath(`/servicios/${servicio}`)
  for (const slug of new Set(slugs)) if (slug) revalidatePath(`/proyectos/${slug}`)
}

// Servicios y slug actuales de un proyecto, para revalidar también lo que deja de mostrarlo
async function datosPrevios(id: string): Promise<Pick<Project, 'services' | 'slug'> | null> {
  const { data, error } = await getSupabaseAdmin().from('projects').select('services, slug').eq('id', id).maybeSingle<Pick<Project, 'services' | 'slug'>>()
  if (error) console.error('[Supabase]', 'proyectos actions.datosPrevios', error)
  return data
}

export async function crearProyecto(input: ProyectoInput): Promise<CrearResult> {
  await requireAdminSession()

  const errorValidacion = validarProyecto(input)
  if (errorValidacion) return { ok: false, error: errorValidacion }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin.from('projects').insert(input).select('id').single<Pick<Project, 'id'>>()

  if (error) {
    console.error('[Supabase]', 'proyectos actions.crearProyecto', error)
    if (error.code === CODIGO_SLUG_DUPLICADO) return { ok: false, error: 'Ya existe un proyecto con ese slug. Cambia el título o edita el slug.' }
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarProyectos(data.id, input.services, [input.slug])
  return { ok: true, id: data.id }
}

export async function actualizarProyecto(id: string, input: ProyectoInput): Promise<ActionResult> {
  await requireAdminSession()

  const errorValidacion = validarProyecto(input)
  if (errorValidacion) return { ok: false, error: errorValidacion }

  const previo = await datosPrevios(id)
  const admin = getSupabaseAdmin()
  const { error } = await admin.from('projects').update(input).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'proyectos actions.actualizarProyecto', error)
    if (error.code === CODIGO_SLUG_DUPLICADO) return { ok: false, error: 'Ya existe un proyecto con ese slug. Cambia el título o edita el slug.' }
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarProyectos(id, [...(previo?.services ?? []), ...input.services], [previo?.slug, input.slug])
  return { ok: true }
}

export async function eliminarProyecto(id: string): Promise<ActionResult> {
  await requireAdminSession()

  const admin = getSupabaseAdmin()
  const { data: proyecto, error: errorConsulta } = await admin
    .from('projects')
    .select('cover_url, before_url, gallery_urls, services, slug')
    .eq('id', id)
    .maybeSingle<Pick<Project, 'cover_url' | 'before_url' | 'gallery_urls' | 'services' | 'slug'>>()

  if (errorConsulta) {
    console.error('[Supabase]', 'proyectos actions.eliminarProyecto select', errorConsulta)
    return { ok: false, error: ERROR_GENERICO }
  }

  const { error } = await admin.from('projects').delete().eq('id', id)

  if (error) {
    console.error('[Supabase]', 'proyectos actions.eliminarProyecto delete', error)
    return { ok: false, error: 'No pudimos eliminar el proyecto. Intenta de nuevo.' }
  }

  if (proyecto) {
    const urls = [proyecto.cover_url, proyecto.before_url, ...proyecto.gallery_urls].filter(
      (url): url is string => Boolean(url)
    )
    if (urls.length > 0) await eliminarImagenesProyecto(urls)
  }

  revalidarProyectos(undefined, proyecto?.services ?? [], [proyecto?.slug])
  return { ok: true }
}

export async function alternarActivo(id: string, activo: boolean): Promise<ActionResult> {
  await requireAdminSession()

  const previo = await datosPrevios(id)
  const admin = getSupabaseAdmin()
  const { error } = await admin.from('projects').update({ active: activo }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'proyectos actions.alternarActivo', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarProyectos(id, previo?.services ?? [], [previo?.slug])
  return { ok: true }
}

export async function alternarDestacado(id: string, destacado: boolean): Promise<ActionResult> {
  await requireAdminSession()

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('projects').update({ featured: destacado }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'proyectos actions.alternarDestacado', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarProyectos(id)
  return { ok: true }
}
