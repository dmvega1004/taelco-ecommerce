'use server'

import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { esBucketPermitido, REGLAS_BUCKET, validarArchivo } from '@/lib/archivos'
import { generarSlug } from '@/lib/utils'

type UrlSubidaInput = {
  bucket: string
  carpeta: string
  nombreArchivo: string
  tipo: string
  tamano: number
}

export type UrlSubidaResult = { ok: true; ruta: string; token: string; url: string } | { ok: false; error: string }

// Prepara la subida directa del navegador a Storage: valida el archivo y devuelve una URL firmada
// de un solo uso. El archivo nunca pasa por la Server Action (límite de 1 MB en Next y 4,5 MB en
// Vercel). Nombres:
//   imágenes   → {carpeta}/{carpeta}-{timestamp}.{ext}
//   documentos → {carpeta}/{nombre-del-archivo}-{timestamp}.pdf
export async function crearUrlSubida(input: UrlSubidaInput): Promise<UrlSubidaResult> {
  await requireAdminSession()

  const { bucket, tipo, tamano } = input
  if (!esBucketPermitido(bucket)) return { ok: false, error: 'Destino de subida no permitido.' }

  const errorArchivo = validarArchivo(bucket, tipo, Number(tamano))
  if (errorArchivo) return { ok: false, error: errorArchivo }

  const carpeta = generarSlug(String(input.carpeta ?? '')).slice(0, 80) || 'sin-nombre'
  const extension = REGLAS_BUCKET[bucket].tipos[tipo]
  const base =
    bucket === 'documentos'
      ? generarSlug(String(input.nombreArchivo ?? '').replace(/\.[^.]+$/, '')).slice(0, 80) || 'documento'
      : carpeta
  const ruta = `${carpeta}/${base}-${Date.now()}.${extension}`

  const admin = getSupabaseAdmin()
  const { data, error } = await admin.storage.from(bucket).createSignedUploadUrl(ruta)

  if (error || !data) {
    console.error('[Supabase]', `upload-actions.crearUrlSubida bucket=${bucket}`, error)
    return { ok: false, error: 'No pudimos preparar la subida del archivo. Intenta de nuevo.' }
  }

  const { data: publica } = admin.storage.from(bucket).getPublicUrl(data.path)
  return { ok: true, ruta: data.path, token: data.token, url: publica.publicUrl }
}
