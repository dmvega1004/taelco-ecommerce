'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/admin-auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import type { OrderStatus, ShippingStatus } from '@/types/order'

type ActionResult = { ok: boolean; error?: string }

const ESTADOS_VALIDOS: OrderStatus[] = ['pendiente_pago', 'pagado', 'despachado', 'entregado', 'cancelado']
const ENVIOS_VALIDOS: ShippingStatus[] = ['por_cotizar', 'cotizado', 'pagado', 'despachado', 'entregado']

const ERROR_GENERICO = 'No pudimos guardar el cambio. Intenta de nuevo.'

async function revalidarPedido(orderId: string) {
  const admin = getSupabaseAdmin()
  const { data } = await admin.from('orders').select('order_number').eq('id', orderId).maybeSingle<{ order_number: string | null }>()
  revalidatePath('/admin')
  revalidatePath('/admin/pedidos')
  if (data?.order_number) revalidatePath(`/admin/pedidos/${data.order_number}`)
}

export async function actualizarEstadoPedido(orderId: string, nuevoEstado: string): Promise<ActionResult> {
  await requireAdminSession()

  if (!ESTADOS_VALIDOS.includes(nuevoEstado as OrderStatus)) {
    return { ok: false, error: 'Estado no válido.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('orders').update({ status: nuevoEstado }).eq('id', orderId)

  if (error) {
    console.error('[Supabase]', 'admin pedidos.actualizarEstadoPedido', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  await revalidarPedido(orderId)
  return { ok: true }
}

export async function actualizarEstadoEnvio(orderId: string, nuevoEstado: string): Promise<ActionResult> {
  await requireAdminSession()

  if (!ENVIOS_VALIDOS.includes(nuevoEstado as ShippingStatus)) {
    return { ok: false, error: 'Estado de envío no válido.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('orders').update({ shipping_status: nuevoEstado }).eq('id', orderId)

  if (error) {
    console.error('[Supabase]', 'admin pedidos.actualizarEstadoEnvio', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  await revalidarPedido(orderId)
  return { ok: true }
}

export async function actualizarCostoEnvio(orderId: string, costo: number): Promise<ActionResult> {
  await requireAdminSession()

  if (!Number.isFinite(costo) || costo < 0) {
    return { ok: false, error: 'Ingresa un costo de envío válido.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('orders').update({ shipping_cost: costo }).eq('id', orderId)

  if (error) {
    console.error('[Supabase]', 'admin pedidos.actualizarCostoEnvio', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  await revalidarPedido(orderId)
  return { ok: true }
}

export async function actualizarNotasPedido(orderId: string, notas: string): Promise<ActionResult> {
  await requireAdminSession()

  if (notas.length > 2000) {
    return { ok: false, error: 'Las notas no pueden superar los 2000 caracteres.' }
  }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('orders').update({ internal_notes: notas || null }).eq('id', orderId)

  if (error) {
    console.error('[Supabase]', 'admin pedidos.actualizarNotasPedido', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  await revalidarPedido(orderId)
  return { ok: true }
}
