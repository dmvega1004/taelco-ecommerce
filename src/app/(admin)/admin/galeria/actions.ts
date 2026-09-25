'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { esSlugServicio, getServicio } from '@/lib/servicios'
import { altPorDefecto, type ServicePhoto } from '@/lib/galeria'

type ActionResult = { ok: true } | { ok: false; error: string }

const BUCKET = 'servicios'
const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/
const MAX_FOTOS_POR_LOTE = 40
const ERROR_GENERICO = 'No pudimos guardar el cambio. Intenta de nuevo.'

// Solo URLs públicas del bucket `servicios` de este proyecto de Supabase
const PREFIJO_BUCKET = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`

function rutaEnBucket(url: string): string | null {
  return url.startsWith(PREFIJO_BUCKET) ? decodeURIComponent(url.slice(PREFIJO_BUCKET.length)) : null
}

const texto = (valor: unknown, max: number): string => (typeof valor === 'string' ? valor.trim().slice(0, max) : '')

function fechaValida(valor: unknown): string | null | false {
  if (valor === null || valor === undefined || valor === '') return null
  if (typeof valor !== 'string' || !REGEX_FECHA.test(valor) || Number.isNaN(Date.parse(valor))) return false
  return valor
}

async function proyectoValido(valor: unknown): Promise<string | null | false> {
  if (valor === null || valor === undefined || valor === '') return null
  if (typeof valor !== 'string' || !REGEX_UUID.test(valor)) return false
  const { data, error } = await getSupabaseAdmin().from('projects').select('id').eq('id', valor).maybeSingle()
  if (error) console.error('[Supabase]', 'galeria actions.proyectoValido', error)
  return data ? valor : false
}

// Página del servicio (galería y portada), /servicios (tarjetas), /proyectos y el panel
function revalidarGaleria(...servicios: (string | null | undefined)[]) {
  revalidatePath('/admin/galeria')
  revalidatePath('/servicios')
  revalidatePath('/proyectos')
  for (const servicio of new Set(servicios)) if (servicio) revalidatePath(`/servicios/${servicio}`)
}

async function leerFoto(id: string): Promise<ServicePhoto | null> {
  if (!REGEX_UUID.test(id)) return null
  const { data, error } = await getSupabaseAdmin().from('service_photos').select('*').eq('id', id).maybeSingle<ServicePhoto>()
  if (error) console.error('[Supabase]', 'galeria actions.leerFoto', error)
  return data
}

// ── Subida de un lote ──

export type LoteFotosInput = {
  service_slug: string
  city: string
  taken_at: string
  project_id: string
  fotos: { image_url: string; caption: string; alt_text: string }[]
}

export async function crearFotos(input: LoteFotosInput): Promise<ActionResult & { creadas?: number }> {
  await requireAdminSession()

  if (!esSlugServicio(input?.service_slug)) return { ok: false, error: 'Elige el servicio al que pertenecen las fotos.' }
  const servicio = getServicio(input.service_slug)!

  const fotos = Array.isArray(input.fotos) ? input.fotos : []
  if (fotos.length === 0) return { ok: false, error: 'Sube al menos una foto.' }
  if (fotos.length > MAX_FOTOS_POR_LOTE) return { ok: false, error: `Sube como máximo ${MAX_FOTOS_POR_LOTE} fotos por lote.` }
  if (!fotos.every((foto) => typeof foto?.image_url === 'string' && rutaEnBucket(foto.image_url))) {
    return { ok: false, error: 'Una de las fotos no se subió correctamente. Quítala y vuelve a subirla.' }
  }

  const fecha = fechaValida(input.taken_at)
  if (fecha === false) return { ok: false, error: 'La fecha no es válida.' }
  const proyecto = await proyectoValido(input.project_id)
  if (proyecto === false) return { ok: false, error: 'El proyecto elegido ya no existe. Recarga la página.' }
  const ciudad = texto(input.city, 80) || null

  const admin = getSupabaseAdmin()

  // Las fotos nuevas van al final del orden actual del servicio
  const { data: ultima, error: errorOrden } = await admin
    .from('service_photos')
    .select('sort_order')
    .eq('service_slug', servicio.slug)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle<{ sort_order: number }>()
  if (errorOrden) {
    console.error('[Supabase]', 'galeria actions.crearFotos orden', errorOrden)
    return { ok: false, error: 'No pudimos guardar las fotos. Intenta de nuevo; las imágenes ya subidas se conservan.' }
  }
  const base = (ultima?.sort_order ?? -1) + 1

  const filas = fotos.map((foto, indice) => ({
    service_slug: servicio.slug,
    image_url: foto.image_url,
    caption: texto(foto.caption, 300) || null,
    // Sin texto alternativo propio, se genera con el servicio y el municipio
    alt_text: texto(foto.alt_text, 200) || altPorDefecto(servicio.nombre, ciudad),
    city: ciudad,
    taken_at: fecha,
    project_id: proyecto,
    sort_order: base + indice,
  }))

  const { error } = await admin.from('service_photos').insert(filas)
  if (error) {
    console.error('[Supabase]', 'galeria actions.crearFotos insert', error)
    return { ok: false, error: 'No pudimos guardar las fotos. Intenta de nuevo; las imágenes ya subidas se conservan.' }
  }

  revalidarGaleria(servicio.slug)
  return { ok: true, creadas: filas.length }
}

// Borra del bucket una imagen subida en el formulario que se quitó antes de guardar el lote.
// Solo si ninguna foto de la galería la usa.
export async function descartarSubida(url: string): Promise<ActionResult> {
  await requireAdminSession()
  const ruta = typeof url === 'string' ? rutaEnBucket(url) : null
  if (!ruta) return { ok: true }

  const admin = getSupabaseAdmin()
  const { count, error: errorUso } = await admin.from('service_photos').select('id', { count: 'exact', head: true }).eq('image_url', url)
  if (errorUso || (count ?? 0) > 0) return { ok: true }

  const { error } = await admin.storage.from(BUCKET).remove([ruta])
  if (error) console.error('[Supabase]', 'galeria actions.descartarSubida', error)
  return { ok: true }
}

// ── Edición de una foto ──

export type EditarFotoInput = {
  service_slug: string
  caption: string
  alt_text: string
  city: string
  taken_at: string
  project_id: string
}

export async function actualizarFoto(id: string, input: EditarFotoInput): Promise<ActionResult> {
  await requireAdminSession()

  const foto = await leerFoto(id)
  if (!foto) return { ok: false, error: 'La foto ya no existe.' }
  if (!esSlugServicio(input?.service_slug)) return { ok: false, error: 'Elige un servicio válido.' }
  const servicio = getServicio(input.service_slug)!

  const fecha = fechaValida(input.taken_at)
  if (fecha === false) return { ok: false, error: 'La fecha no es válida.' }
  const proyecto = await proyectoValido(input.project_id)
  if (proyecto === false) return { ok: false, error: 'El proyecto elegido ya no existe. Recarga la página.' }
  const ciudad = texto(input.city, 80) || null
  const cambiaServicio = servicio.slug !== foto.service_slug

  const { error } = await getSupabaseAdmin()
    .from('service_photos')
    .update({
      service_slug: servicio.slug,
      caption: texto(input.caption, 300) || null,
      alt_text: texto(input.alt_text, 200) || altPorDefecto(servicio.nombre, ciudad),
      city: ciudad,
      taken_at: fecha,
      project_id: proyecto,
      // Al cambiar de servicio deja de ser portada: el otro servicio puede tener la suya
      ...(cambiaServicio ? { is_cover: false } : {}),
    })
    .eq('id', id)

  if (error) {
    console.error('[Supabase]', 'galeria actions.actualizarFoto', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarGaleria(foto.service_slug, servicio.slug)
  return { ok: true }
}

export async function alternarActivaFoto(id: string, activa: boolean): Promise<ActionResult> {
  await requireAdminSession()
  if (typeof activa !== 'boolean') return { ok: false, error: 'Solicitud no válida.' }

  const foto = await leerFoto(id)
  if (!foto) return { ok: false, error: 'La foto ya no existe.' }

  const admin = getSupabaseAdmin()
  let seguiraSiendoPortada = foto.is_cover

  // Solo puede haber una portada activa por servicio: si al reactivarla ya hay otra, deja de serlo
  if (activa && foto.is_cover) {
    const { count } = await admin
      .from('service_photos')
      .select('id', { count: 'exact', head: true })
      .eq('service_slug', foto.service_slug)
      .eq('is_cover', true)
      .eq('active', true)
      .neq('id', id)
    if ((count ?? 0) > 0) seguiraSiendoPortada = false
  }

  const { error } = await admin.from('service_photos').update({ active: activa, is_cover: seguiraSiendoPortada }).eq('id', id)
  if (error) {
    console.error('[Supabase]', 'galeria actions.alternarActivaFoto', error)
    return { ok: false, error: activa ? 'No pudimos activar la foto.' : 'No pudimos ocultar la foto.' }
  }

  revalidarGaleria(foto.service_slug)
  return { ok: true }
}

// Marca la foto como portada del servicio (y desmarca la anterior) o le quita la portada
export async function alternarPortada(id: string, portada: boolean): Promise<ActionResult> {
  await requireAdminSession()
  if (typeof portada !== 'boolean') return { ok: false, error: 'Solicitud no válida.' }

  const foto = await leerFoto(id)
  if (!foto) return { ok: false, error: 'La foto ya no existe.' }
  if (portada && !foto.active) return { ok: false, error: 'Activa la foto antes de usarla como portada.' }

  const admin = getSupabaseAdmin()
  if (portada) {
    const { error: errorAnterior } = await admin
      .from('service_photos')
      .update({ is_cover: false })
      .eq('service_slug', foto.service_slug)
      .eq('is_cover', true)
      .neq('id', id)
    if (errorAnterior) {
      console.error('[Supabase]', 'galeria actions.alternarPortada desmarcar', errorAnterior)
      return { ok: false, error: ERROR_GENERICO }
    }
  }

  const { error } = await admin.from('service_photos').update({ is_cover: portada }).eq('id', id)
  if (error) {
    console.error('[Supabase]', 'galeria actions.alternarPortada', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarGaleria(foto.service_slug)
  return { ok: true }
}

// Mueve la foto un lugar antes (-1) o después (1) dentro de su servicio y renumera el orden
export async function moverFoto(id: string, direccion: -1 | 1): Promise<ActionResult> {
  await requireAdminSession()
  if (direccion !== -1 && direccion !== 1) return { ok: false, error: 'Solicitud no válida.' }

  const foto = await leerFoto(id)
  if (!foto) return { ok: false, error: 'La foto ya no existe.' }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('service_photos')
    .select('id, sort_order')
    .eq('service_slug', foto.service_slug)
    .order('sort_order', { ascending: true })
    .order('taken_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .returns<Pick<ServicePhoto, 'id' | 'sort_order'>[]>()

  if (error || !data) {
    console.error('[Supabase]', 'galeria actions.moverFoto select', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  const orden = data.map((fila) => fila.id)
  const actual = orden.indexOf(id)
  const destino = actual + direccion
  if (actual === -1 || destino < 0 || destino >= orden.length) return { ok: true }
  ;[orden[actual], orden[destino]] = [orden[destino], orden[actual]]

  const actuales = new Map(data.map((fila) => [fila.id, fila.sort_order]))
  const cambios = orden.filter((idFoto, indice) => actuales.get(idFoto) !== indice)
  const resultados = await Promise.all(
    cambios.map((idFoto) => admin.from('service_photos').update({ sort_order: orden.indexOf(idFoto) }).eq('id', idFoto))
  )
  const fallo = resultados.find((resultado) => resultado.error)
  if (fallo) {
    console.error('[Supabase]', 'galeria actions.moverFoto update', fallo.error)
    return { ok: false, error: 'No pudimos cambiar el orden. Recarga la página e intenta de nuevo.' }
  }

  revalidarGaleria(foto.service_slug)
  return { ok: true }
}

// Borra la foto y su archivo: ninguna otra tabla usa las imágenes del bucket `servicios`
export async function eliminarFoto(id: string): Promise<ActionResult> {
  await requireAdminSession()

  const foto = await leerFoto(id)
  if (!foto) return { ok: false, error: 'La foto ya no existe.' }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('service_photos').delete().eq('id', id)
  if (error) {
    console.error('[Supabase]', 'galeria actions.eliminarFoto delete', error)
    return { ok: false, error: 'No pudimos eliminar la foto. Intenta de nuevo.' }
  }

  const ruta = rutaEnBucket(foto.image_url)
  if (ruta) {
    const { error: errorArchivo } = await admin.storage.from(BUCKET).remove([ruta])
    // La foto ya no aparece en ningún lado; si el archivo no se borró, queda huérfano en el bucket
    if (errorArchivo) console.error('[Supabase]', 'galeria actions.eliminarFoto storage', errorArchivo)
  }

  revalidarGaleria(foto.service_slug)
  return { ok: true }
}
