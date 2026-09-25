// Reglas de los archivos que el panel sube a Supabase Storage. Las usa el navegador para avisar
// antes de subir y la Server Action crearUrlSubida para validar de verdad. El límite final lo
// ponen los propios buckets (migración 13), porque el archivo viaja directo del navegador a Storage.

export type BucketArchivos = 'productos' | 'proyectos' | 'servicios' | 'documentos'

const MB = 1024 * 1024

const IMAGENES = {
  tipos: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>,
  tamanoMaximo: 5 * MB,
  errorTipo: 'Formato no admitido. Usa una imagen JPG, PNG o WEBP.',
  errorTamano: 'La imagen no puede superar 5 MB.',
}

export const REGLAS_BUCKET: Record<
  BucketArchivos,
  { tipos: Record<string, string>; tamanoMaximo: number; errorTipo: string; errorTamano: string }
> = {
  productos: IMAGENES,
  proyectos: IMAGENES,
  servicios: IMAGENES,
  documentos: {
    tipos: { 'application/pdf': 'pdf' },
    tamanoMaximo: 20 * MB,
    errorTipo: 'Formato no admitido. Sube el documento en PDF.',
    errorTamano: 'El PDF no puede superar 20 MB.',
  },
}

export function esBucketPermitido(bucket: string): bucket is BucketArchivos {
  return Object.hasOwn(REGLAS_BUCKET, bucket)
}

export function validarArchivo(bucket: BucketArchivos, tipo: string, tamano: number): string | null {
  const reglas = REGLAS_BUCKET[bucket]
  if (!Number.isFinite(tamano) || tamano <= 0) return 'El archivo está vacío.'
  if (!reglas.tipos[tipo]) return reglas.errorTipo
  if (tamano > reglas.tamanoMaximo) return reglas.errorTamano
  return null
}

export const ACCEPT_IMAGENES = Object.keys(IMAGENES.tipos).join(',')

// 2_726_297 → "2.6 MB"; 348_160 → "340 KB"
export function formatPeso(bytes: number): string {
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}
