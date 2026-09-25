// Galería de fotos por servicio (tabla service_photos, migración 14). Lectura pública con la llave
// anónima: el RLS solo deja ver las fotos activas.

import { cache } from 'react'
import { supabase } from '@/lib/supabase'
import { SITE_URL } from '@/lib/site'
import type { Servicio } from '@/lib/servicios'
import type { StaticImageData } from 'next/image'

export type ServicePhoto = {
  id: string
  created_at: string
  updated_at: string
  service_slug: string
  image_url: string
  caption: string | null
  alt_text: string | null
  city: string | null
  taken_at: string | null
  project_id: string | null
  is_cover: boolean
  sort_order: number
  active: boolean
}

// Foto de la galería pública, con el slug del proyecto vinculado si lo hay y está activo
export type FotoGaleria = Pick<ServicePhoto, 'id' | 'image_url' | 'caption' | 'alt_text' | 'city'> & {
  proyecto: { slug: string; title: string } | null
}

// Texto alternativo cuando la foto no tiene uno propio: "Motobombas y tableros eléctricos en Girón"
export function altPorDefecto(nombreServicio: string, ciudad: string | null | undefined): string {
  return ciudad?.trim() ? `${nombreServicio} en ${ciudad.trim()}` : nombreServicio
}

export const getFotosServicio = cache(async (slug: string): Promise<FotoGaleria[]> => {
  const { data, error } = await supabase
    .from('service_photos')
    .select('id, image_url, caption, alt_text, city, projects(slug, title, active)')
    .eq('service_slug', slug)
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('taken_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[Supabase]', `galeria service_photos.select servicio=${slug}`, error)
    return []
  }

  type Fila = Omit<FotoGaleria, 'proyecto'> & {
    projects: { slug: string; title: string; active: boolean } | { slug: string; title: string; active: boolean }[] | null
  }
  return ((data ?? []) as Fila[]).map(({ projects, ...foto }) => {
    const proyecto = Array.isArray(projects) ? projects[0] : projects
    return { ...foto, proyecto: proyecto?.active ? { slug: proyecto.slug, title: proyecto.title } : null }
  })
})

// Portada vigente de cada servicio: la foto activa marcada como portada, si existe
export const getPortadas = cache(async (): Promise<Map<string, Pick<ServicePhoto, 'image_url' | 'alt_text' | 'city'>>> => {
  const { data, error } = await supabase
    .from('service_photos')
    .select('service_slug, image_url, alt_text, city')
    .eq('active', true)
    .eq('is_cover', true)
    .returns<Pick<ServicePhoto, 'service_slug' | 'image_url' | 'alt_text' | 'city'>[]>()

  if (error) console.error('[Supabase]', 'galeria service_photos.select portadas', error)
  return new Map((data ?? []).map(({ service_slug, ...foto }) => [service_slug, foto]))
})

export type ImagenServicio = { src: StaticImageData | string; alt: string }

// La portada de la galería reemplaza a la imagen fija del servicio
export async function getImagenServicio(servicio: Pick<Servicio, 'slug' | 'nombre' | 'imagen'>): Promise<ImagenServicio> {
  const portada = (await getPortadas()).get(servicio.slug)
  if (!portada) return servicio.imagen
  return { src: portada.image_url, alt: portada.alt_text || altPorDefecto(servicio.nombre, portada.city) }
}

export function urlAbsolutaImagen(imagen: ImagenServicio): string {
  return typeof imagen.src === 'string' ? imagen.src : `${SITE_URL}${imagen.src.src}`
}
