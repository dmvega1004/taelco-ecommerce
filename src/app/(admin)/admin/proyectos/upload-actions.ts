'use server'

import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

type UploadResult = { ok: true; url: string } | { ok: false; error: string }
type DeleteResult = { ok: boolean; error?: string }

const BUCKET = 'proyectos'
const TAMANO_MAXIMO = 5 * 1024 * 1024
const EXTENSIONES_POR_TIPO: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

// Sube una imagen de proyecto (portada, "antes" o galería) al bucket público `proyectos`.
// Recibe un FormData con "file" (el archivo) y "slug" (el slug del proyecto, para nombrar
// el archivo de forma legible). Nunca lanza: siempre devuelve { ok, error? }.
export async function subirImagenProyecto(formData: FormData): Promise<UploadResult> {
  await requireAdminSession()

  const archivo = formData.get('file')
  const slugProyecto = String(formData.get('slug') ?? '').trim()

  if (!(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, error: 'Selecciona un archivo de imagen.' }
  }

  const extension = EXTENSIONES_POR_TIPO[archivo.type]
  if (!extension) {
    return { ok: false, error: 'Formato no admitido. Usa una imagen JPG, PNG o WEBP.' }
  }

  if (archivo.size > TAMANO_MAXIMO) {
    return { ok: false, error: 'La imagen no puede superar 5 MB.' }
  }

  const nombreBase = slugProyecto || 'proyecto'
  const nombreArchivo = `${nombreBase}-${Date.now()}-${Math.round(Math.random() * 1e6)}.${extension}`

  const admin = getSupabaseAdmin()
  const { error } = await admin.storage.from(BUCKET).upload(nombreArchivo, archivo, {
    contentType: archivo.type,
    upsert: false,
  })

  if (error) {
    console.error('[Supabase]', 'proyectos upload-actions.subirImagenProyecto', error)
    return { ok: false, error: 'No pudimos subir la imagen. Intenta de nuevo.' }
  }

  const { data } = admin.storage.from(BUCKET).getPublicUrl(nombreArchivo)
  return { ok: true, url: data.publicUrl }
}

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
