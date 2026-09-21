'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import type { MessageStatus } from '@/types/admin'

type ActionResult = { ok: boolean; error?: string }

const ESTADOS_VALIDOS: MessageStatus[] = ['nuevo', 'respondido', 'cerrado']
const ERROR_GENERICO = 'No pudimos guardar el cambio. Intenta de nuevo.'

function revalidarMensaje(id: string) {
  revalidatePath('/admin')
  revalidatePath('/admin/mensajes')
  revalidatePath(`/admin/mensajes/${id}`)
}

export async function actualizarEstadoMensaje(id: string, nuevoEstado: string): Promise<ActionResult> {
  await requireAdminSession()

  if (!ESTADOS_VALIDOS.includes(nuevoEstado as MessageStatus)) {
    return { ok: false, error: 'Estado no válido.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('contact_messages').update({ status: nuevoEstado }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'admin mensajes.actualizarEstadoMensaje', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarMensaje(id)
  return { ok: true }
}

export async function actualizarNotasMensaje(id: string, notas: string): Promise<ActionResult> {
  await requireAdminSession()

  if (notas.length > 2000) {
    return { ok: false, error: 'Las notas no pueden superar los 2000 caracteres.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('contact_messages').update({ internal_notes: notas || null }).eq('id', id)

  if (error) {
    console.error('[Supabase]', 'admin mensajes.actualizarNotasMensaje', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  revalidarMensaje(id)
  return { ok: true }
}
