import { crearUrlSubida } from '@/app/(admin)/admin/upload-actions'
import { createSupabaseBrowserClient } from '@/lib/supabase-browser'
import { validarArchivo, type BucketArchivos } from '@/lib/archivos'

export type SubidaResult = { ok: true; url: string } | { ok: false; error: string }

// Sube un archivo del panel directo a Supabase Storage: el servidor firma la subida y el
// navegador envía el archivo con esa firma. Nunca lanza: siempre devuelve { ok, error? }.
export async function subirArchivo(bucket: BucketArchivos, carpeta: string, archivo: File): Promise<SubidaResult> {
  const errorLocal = validarArchivo(bucket, archivo.type, archivo.size)
  if (errorLocal) return { ok: false, error: `${archivo.name}: ${errorLocal}` }

  try {
    const firma = await crearUrlSubida({
      bucket,
      carpeta,
      nombreArchivo: archivo.name,
      tipo: archivo.type,
      tamano: archivo.size,
    })
    if (!firma.ok) return { ok: false, error: `${archivo.name}: ${firma.error}` }

    const supabase = createSupabaseBrowserClient()
    const { error } = await supabase.storage
      .from(bucket)
      .uploadToSignedUrl(firma.ruta, firma.token, archivo, { contentType: archivo.type })

    if (error) {
      console.error('[Supabase]', `subirArchivo uploadToSignedUrl bucket=${bucket}`, error)
      return { ok: false, error: `${archivo.name}: no se pudo subir. Revisa tu conexión e intenta de nuevo.` }
    }

    return { ok: true, url: firma.url }
  } catch (error) {
    console.error('[Supabase]', `subirArchivo bucket=${bucket}`, error)
    return { ok: false, error: `${archivo.name}: no se pudo subir. Revisa tu conexión e intenta de nuevo.` }
  }
}
