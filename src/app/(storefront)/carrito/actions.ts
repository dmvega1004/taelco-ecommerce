'use server'

import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { protegerFormulario, type AntispamPayload } from '@/lib/antispam'
import { correoAcuseCotizacion, enviarConfirmacionCliente, enviarNotificacion } from '@/lib/email'
import { formatCOP } from '@/lib/utils'
import {
  normalizarFormularioCotizacion,
  validarCotizacion,
  type CrearCotizacionResult,
} from '@/lib/quote-request'

// Este archivo solo puede exportar funciones async (regla de 'use server'):
// todo lo demás es privado.

const MAX_LINEAS = 50
const MAX_CANTIDAD = 1000
const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const ERROR_GENERICO =
  'No pudimos enviar tu solicitud en este momento. Intenta de nuevo en unos minutos o escríbenos por WhatsApp.'

// Formato acordado con la base de datos para quote_requests.cart_snapshot:
// [{product_id, variant_id, name, sku, quantity, unit_price}]
type CartSnapshotItem = {
  product_id: string
  variant_id: string | null
  name: string
  sku: string | null
  quantity: number
  unit_price: number
}

// A diferencia del checkout, esto es solo un lead comercial (no hay pago ni descuento
// de stock), así que se toma el carrito tal como lo ve el cliente: solo se valida la
// forma de los datos antes de guardarlos.
function normalizarLineas(entrada: unknown): CartSnapshotItem[] | null {
  if (!Array.isArray(entrada) || entrada.length === 0 || entrada.length > MAX_LINEAS) return null

  const lineas: CartSnapshotItem[] = []

  for (const crudo of entrada) {
    if (typeof crudo !== 'object' || crudo === null) return null
    const { productId, variantId, name, sku, quantity, unitPrice } = crudo as Record<string, unknown>

    if (typeof productId !== 'string' || !REGEX_UUID.test(productId)) return null
    if (variantId != null && variantId !== '' && (typeof variantId !== 'string' || !REGEX_UUID.test(variantId))) {
      return null
    }
    if (typeof name !== 'string' || name.trim() === '' || name.length > 200) return null
    if (sku != null && sku !== '' && (typeof sku !== 'string' || sku.length > 60)) return null
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CANTIDAD) {
      return null
    }
    if (typeof unitPrice !== 'number' || !Number.isFinite(unitPrice) || unitPrice < 0) return null

    lineas.push({
      product_id: productId,
      variant_id: typeof variantId === 'string' && variantId !== '' ? variantId : null,
      name: name.trim(),
      sku: typeof sku === 'string' && sku !== '' ? sku : null,
      quantity,
      unit_price: unitPrice,
    })
  }

  return lineas
}

export async function crearCotizacion(
  formulario: unknown,
  lineas: unknown,
  antispam: AntispamPayload
): Promise<CrearCotizacionResult> {
  try {
    const proteccion = await protegerFormulario('quote', antispam)

    if (proteccion.accion === 'bloquear') {
      return { ok: false, error: proteccion.error }
    }

    // Un bot recibe la misma respuesta de éxito que un envío real, pero no se guarda nada.
    if (proteccion.accion === 'bot') {
      return { ok: true }
    }

    // 1. Validar los datos del formulario otra vez, ahora en el servidor
    const datos = normalizarFormularioCotizacion(formulario)
    const fieldErrors = validarCotizacion(datos)

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, error: 'Revisa los datos marcados en el formulario.', fieldErrors }
    }

    const cartSnapshot = normalizarLineas(lineas)

    if (!cartSnapshot) {
      return { ok: false, error: 'Tu carrito está vacío o contiene datos no válidos. Vuelve al carrito e inténtalo de nuevo.' }
    }

    const estimatedTotal = cartSnapshot.reduce((acumulado, linea) => acumulado + linea.unit_price * linea.quantity, 0)

    const admin = getSupabaseAdmin()

    // 2. Guardar la solicitud. is_local lo asigna un trigger de la base a partir de la ciudad.
    const { error } = await admin.from('quote_requests').insert({
      contact_name: datos.nombreContacto,
      company_name: datos.empresa || null,
      document_id: datos.documento || null,
      email: datos.email,
      phone: datos.telefono,
      city: datos.ciudad || null,
      department: datos.departamento || null,
      message: datos.mensaje || null,
      cart_snapshot: cartSnapshot,
      estimated_total: estimatedTotal,
    })

    if (error) {
      console.error('[Supabase]', 'quote_requests.insert', error)
      return { ok: false, error: ERROR_GENERICO }
    }

    await Promise.all([
      enviarNotificacion({
        asunto: `Nueva cotización de ${datos.nombreContacto}`,
        titulo: 'Solicitud de cotización empresarial',
        lineas: [
          { etiqueta: 'Contacto', valor: datos.nombreContacto },
          { etiqueta: 'Empresa', valor: datos.empresa || '—' },
          { etiqueta: 'Teléfono', valor: datos.telefono },
          { etiqueta: 'Correo', valor: datos.email },
          { etiqueta: 'Ciudad', valor: datos.ciudad ? `${datos.ciudad}, ${datos.departamento || ''}`.trim() : '—' },
          { etiqueta: 'Total estimado', valor: formatCOP(estimatedTotal) },
          {
            etiqueta: 'Productos',
            valor: cartSnapshot.map((linea) => `${linea.quantity}× ${linea.name}`).join('\n'),
          },
        ],
      }),
      enviarConfirmacionCliente(
        datos.email,
        () => correoAcuseCotizacion({
          nombreContacto: datos.nombreContacto,
          lineas: cartSnapshot.map((linea) => ({ nombre: linea.name, cantidad: linea.quantity })),
        })
      ),
    ])

    return { ok: true }
  } catch (error) {
    console.error('[Cotizacion]', 'crearCotizacion', error)
    return { ok: false, error: ERROR_GENERICO }
  }
}
