'use server'

import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

type DeleteResult = { ok: boolean; error?: string }

// La subida de imágenes está en admin/upload-actions.ts (URL firmada, común a productos y proyectos).
// Aquí queda el borrado: en proyectos una imagen quitada del formulario se elimina del bucket.
const BUCKET = 'proyectos'

// Extrae la ruta dentro del bucket a partir de la URL pública que devuelve Supabase Storage.
function rutaDesdeUrlPublica(url: string): string | null {
  const marcador = `/object/public/${BUCKET}/`
  const indice = url.indexOf(marcador)
  if (indice === -1) return null
  return decodeURIComponent(url.slice(indice + marcador.length))
}

export async function eliminarImagenProyecto(url: string): Promise<DeleteResult> {
  await requireAdminSession()

  const ruta = rutaDesdeUrlPublica(url)
  if (!ruta) return { ok: true } // no es una URL del bucket: nada que borrar

  const admin = getSupabaseAdmin()
  const { error } = await admin.storage.from(BUCKET).remove([ruta])

  if (error) {
    console.error('[Supabase]', 'proyectos upload-actions.eliminarImagenProyecto', error)
    return { ok: false, error: 'No pudimos eliminar la imagen del almacenamiento.' }
  }

  return { ok: true }
}

// Borra varias imágenes de una sola vez (usado al eliminar un proyecto completo).
export async function eliminarImagenesProyecto(urls: string[]): Promise<DeleteResult> {
  await requireAdminSession()

  const rutas = urls.map(rutaDesdeUrlPublica).filter((ruta): ruta is string => ruta !== null)
  if (rutas.length === 0) return { ok: true }

  const admin = getSupabaseAdmin()
  const { error } = await admin.storage.from(BUCKET).remove(rutas)

  if (error) {
    console.error('[Supabase]', 'proyectos upload-actions.eliminarImagenesProyecto', error)
    return { ok: false, error: 'No pudimos eliminar todas las imágenes del almacenamiento.' }
  }

  return { ok: true }
}
