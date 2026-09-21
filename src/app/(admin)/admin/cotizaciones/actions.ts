'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import type { QuoteStatus } from '@/types/admin'

type ActionResult = { ok: boolean; error?: string }

const ESTADOS_VALIDOS: QuoteStatus[] = ['nueva', 'contactado', 'cotizado', 'ganada', 'perdida']
const ERROR_GENERICO = 'No pudimos guardar el cambio. Intenta de nuevo.'

function revalidarCotizacion(id: string) {
  revalidatePath('/admin')
  revalidatePath('/admin/cotizaciones')
  revalidatePath(`/admin/cotizaciones/${id}`)
}

export async function actualizarEstadoCotizacion(id: string, nuevoEstado: string): Promise<ActionResult> {
  await requireAdminSession()

  if (!ESTADOS_VALIDOS.includes(nuevoEstado as QuoteStatus)) {
    return { ok: false, error: 'Estado no válido.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('quote_requests').update({ status: nuevoEstado }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'admin cotizaciones.actualizarEstadoCotizacion', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarCotizacion(id)
  return { ok: true }
}

export async function actualizarNotasCotizacion(id: string, notas: string): Promise<ActionResult> {
  await requireAdminSession()

  if (notas.length > 2000) {
    return { ok: false, error: 'Las notas no pueden superar los 2000 caracteres.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('quote_requests').update({ internal_notes: notas || null }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'admin cotizaciones.actualizarNotasCotizacion', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarCotizacion(id)
  return { ok: true }
}
