import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'

// La página de confirmación muestra dirección y datos del cliente, y el número de pedido
// (TAE-2026-0001) es secuencial y adivinable. Para que nadie pueda leer pedidos ajenos
// probando números, el enlace lleva una firma HMAC que solo el servidor sabe generar.
// No requiere columna nueva en la base de datos: se recalcula a partir del número.
// Se firma con la service role key (HMAC es unidireccional: no la expone).

function firmar(orderNumber: string): string {
  const secreto = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!secreto) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY para firmar el enlace del pedido.')

  return createHmac('sha256', secreto)
    .update(`confirmacion:${orderNumber}`)
    .digest('base64url')
    .slice(0, 32)
}

export function firmarPedido(orderNumber: string): string {
  return firmar(orderNumber)
}

export function verificarPedido(orderNumber: string, token: string | undefined): boolean {
  if (!token) return false

  try {
    const esperado = Buffer.from(firmar(orderNumber))
    const recibido = Buffer.from(token)
    return esperado.length === recibido.length && timingSafeEqual(esperado, recibido)
  } catch {
    return false
  }
}
