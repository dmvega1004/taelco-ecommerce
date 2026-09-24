'use server'

import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { firmarPedido } from '@/lib/order-token'
import { protegerFormulario, type AntispamPayload } from '@/lib/antispam'
import { correoConfirmacionPedido, enviarConfirmacionCliente, enviarNotificacion } from '@/lib/email'
import { formatCOP } from '@/lib/utils'
import {
  ERROR_ANTISPAM,
  normalizarFormulario,
  validarCheckout,
  type CartLineInput,
  type CheckoutFormData,
  type CrearOrdenResult,
} from '@/lib/checkout'

// Este archivo solo puede exportar funciones async (regla de 'use server'):
// todo lo demás es privado.

const MAX_LINEAS = 50
const MAX_CANTIDAD = 1000
const REGEX_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const ERROR_GENERICO =
  'No pudimos crear tu pedido en este momento. Intenta de nuevo en unos minutos o escríbenos por WhatsApp.'

type ProductoDB = {
  id: string
  name: string
  price: number
  stock: number
  active: boolean
  quote_only: boolean | null
  has_variants: boolean | null
}

type VarianteDB = {
  id: string
  product_id: string
  name: string
  sku: string | null
  price: number
  stock: number
  active: boolean
}

// Línea ya validada contra la base de datos: el precio sale de ahí, nunca del cliente
type LineaResuelta = {
  productId: string
  variantId: string | null
  quantity: number
  unitPrice: number
  productName: string
  variantName: string | null
  sku: string | null
}

type Resultado<T> = { ok: true; valor: T } | { ok: false; error: string }

// Valida la forma de las líneas y suma las repetidas (mismo producto + variante),
// para que enviar la misma línea varias veces no permita saltarse el control de stock.
function normalizarLineas(entrada: unknown): CartLineInput[] | null {
  if (!Array.isArray(entrada) || entrada.length === 0 || entrada.length > MAX_LINEAS) return null

  const agrupadas = new Map<string, CartLineInput>()

  for (const crudo of entrada) {
    if (typeof crudo !== 'object' || crudo === null) return null
    const { productId, variantId, quantity } = crudo as Record<string, unknown>

    if (typeof productId !== 'string' || !REGEX_UUID.test(productId)) return null
    if (variantId != null && variantId !== '' && (typeof variantId !== 'string' || !REGEX_UUID.test(variantId))) {
      return null
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CANTIDAD) {
      return null
    }

    const variante = typeof variantId === 'string' && variantId !== '' ? variantId : undefined
    const clave = `${productId}:${variante ?? ''}`
    const existente = agrupadas.get(clave)

    if (existente) {
      existente.quantity += quantity
      if (existente.quantity > MAX_CANTIDAD) return null
    } else {
      agrupadas.set(clave, { productId, variantId: variante, quantity })
    }
  }

  return [...agrupadas.values()]
}

// Consulta producto y variante en la base y decide si cada línea se puede vender
async function resolverLineas(
  admin: SupabaseClient,
  lineas: CartLineInput[]
): Promise<Resultado<LineaResuelta[]>> {
  const productIds = [...new Set(lineas.map((l) => l.productId))]
  const variantIds = [...new Set(lineas.flatMap((l) => (l.variantId ? [l.variantId] : [])))]

  const { data: productos, error: errorProductos } = await admin
    .from('products')
    .select('id, name, price, stock, active, quote_only, has_variants')
    .in('id', productIds)
    .returns<ProductoDB[]>()

  if (errorProductos) {
    console.error('[Supabase]', 'checkout products.select', errorProductos)
    return { ok: false, error: ERROR_GENERICO }
  }

  let variantes: VarianteDB[] = []

  if (variantIds.length > 0) {
    const { data, error: errorVariantes } = await admin
      .from('product_variants')
      .select('id, product_id, name, sku, price, stock, active')
      .in('id', variantIds)
      .returns<VarianteDB[]>()

    if (errorVariantes) {
      console.error('[Supabase]', 'checkout product_variants.select', errorVariantes)
      return { ok: false, error: ERROR_GENERICO }
    }

    variantes = data ?? []
  }

  const productoPorId = new Map((productos ?? []).map((p) => [p.id, p]))
  const variantePorId = new Map(variantes.map((v) => [v.id, v]))
  const resueltas: LineaResuelta[] = []

  for (const linea of lineas) {
    const producto = productoPorId.get(linea.productId)

    if (!producto || producto.active !== true) {
      return {
        ok: false,
        error: producto
          ? `"${producto.name}" ya no está disponible. Quítalo del carrito para continuar.`
          : 'Uno de los productos de tu carrito ya no está disponible. Quítalo del carrito para continuar.',
      }
    }

    if (producto.quote_only) {
      return { ok: false, error: `"${producto.name}" se vende solo bajo cotización y no se puede comprar en línea.` }
    }

    let variante: VarianteDB | undefined

    if (producto.has_variants) {
      if (!linea.variantId) {
        return { ok: false, error: `Elige un modelo para "${producto.name}" desde su ficha antes de comprar.` }
      }

      variante = variantePorId.get(linea.variantId)

      if (!variante || variante.product_id !== producto.id || variante.active !== true) {
        return { ok: false, error: `El modelo elegido de "${producto.name}" ya no está disponible.` }
      }
    } else if (linea.variantId) {
      return { ok: false, error: `Hay un problema con "${producto.name}" en tu carrito. Quítalo y vuelve a agregarlo.` }
    }

    const nombre = variante ? `${producto.name} — ${variante.name}` : producto.name
    const disponible = Number(variante ? variante.stock : producto.stock)

    if (!Number.isFinite(disponible) || disponible <= 0) {
      return { ok: false, error: `"${nombre}" está agotado.` }
    }

    if (disponible < linea.quantity) {
      return {
        ok: false,
        error: `No hay stock suficiente de "${nombre}": pediste ${linea.quantity} y hay ${disponible} disponibles.`,
      }
    }

    const precio = Number(variante ? variante.price : producto.price)

    if (!Number.isFinite(precio) || precio <= 0) {
      console.error('[Checkout]', 'precio inválido en la base de datos', { productId: producto.id, variantId: variante?.id, precio })
      return { ok: false, error: `No pudimos determinar el precio de "${nombre}". Escríbenos por WhatsApp para ayudarte.` }
    }

    resueltas.push({
      productId: producto.id,
      variantId: variante?.id ?? null,
      quantity: linea.quantity,
      unitPrice: precio,
      productName: producto.name,
      variantName: variante?.name ?? null,
      sku: variante?.sku ?? null,
    })
  }

  return { ok: true, valor: resueltas }
}

// Crea el cliente invitado o, si el documento ya existe, actualiza sus datos de contacto
async function guardarCliente(admin: SupabaseClient, datos: CheckoutFormData): Promise<Resultado<string>> {
  const contacto = {
    full_name: datos.nombre,
    email: datos.email,
    phone: datos.telefono,
    document_type: datos.tipoDocumento,
    department: datos.departamento,
    city: datos.ciudad,
    address: datos.direccion,
  }

  const { data: existentes, error: errorBusqueda } = await admin
    .from('customers')
    .select('id')
    .eq('document_id', datos.numeroDocumento)
    .limit(1)
    .returns<{ id: string }[]>()

  if (errorBusqueda) {
    console.error('[Supabase]', 'checkout customers.select', errorBusqueda)
    return { ok: false, error: ERROR_GENERICO }
  }

  if (existentes && existentes.length > 0) {
    const id = existentes[0].id
    const { error } = await admin.from('customers').update(contacto).eq('id', id)

    if (error) {
      console.error('[Supabase]', 'checkout customers.update', error)
      return { ok: false, error: ERROR_GENERICO }
    }

    return { ok: true, valor: id }
  }

  const { data: nuevo, error } = await admin
    .from('customers')
    .insert({ ...contacto, document_id: datos.numeroDocumento })
    .select('id')
    .single<{ id: string }>()

  if (error || !nuevo) {
    console.error('[Supabase]', 'checkout customers.insert', error)
    return { ok: false, error: ERROR_GENERICO }
  }

  return { ok: true, valor: nuevo.id }
}

export async function crearOrden(
  formulario: unknown,
  lineas: unknown,
  antispam: AntispamPayload
): Promise<CrearOrdenResult> {
  try {
    const proteccion = await protegerFormulario('order', antispam)

    if (proteccion.accion === 'bloquear') {
      return { ok: false, error: proteccion.error }
    }

    if (proteccion.accion === 'bot') {
      return { ok: false, error: ERROR_ANTISPAM }
    }

    // 1. Validar los datos del formulario otra vez, ahora en el servidor
    const datos = normalizarFormulario(formulario)
    const fieldErrors = validarCheckout(datos)

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, error: 'Revisa los datos marcados en el formulario.', fieldErrors }
    }

    const lineasCarrito = normalizarLineas(lineas)

    if (!lineasCarrito) {
      return { ok: false, error: 'Tu carrito está vacío o contiene datos no válidos. Vuelve al carrito e inténtalo de nuevo.' }
    }

    const admin = getSupabaseAdmin()

    // 2 y 3. Verificar producto, variante, estado y stock; el precio sale de la base de datos
    const resolucion = await resolverLineas(admin, lineasCarrito)
    if (!resolucion.ok) return resolucion

    const items = resolucion.valor
    const subtotal = items.reduce((acumulado, item) => acumulado + item.unitPrice * item.quantity, 0)

    // 4. Crear o reutilizar el cliente
    const cliente = await guardarCliente(admin, datos)
    if (!cliente.ok) return cliente

    // 5. Crear la orden. order_number y is_local_delivery los asignan triggers de la base.
    //    El flete se cotiza aparte: shipping_cost queda NULL. Tampoco se descuenta stock:
    //    eso ocurre cuando el pago se confirma.
    const { data: orden, error: errorOrden } = await admin
      .from('orders')
      .insert({
        customer_id: cliente.valor,
        status: 'pendiente_pago',
        shipping_status: 'por_cotizar',
        shipping_cost: null,
        subtotal,
        total_amount: subtotal,
        shipping_address: datos.direccion,
        shipping_city: datos.ciudad,
        shipping_department: datos.departamento,
        customer_notes: datos.notas || null,
      })
      .select('id, order_number')
      .single<{ id: string; order_number: string }>()

    if (errorOrden || !orden) {
      console.error('[Supabase]', 'checkout orders.insert', errorOrden)
      return { ok: false, error: ERROR_GENERICO }
    }

    // 6. Congelar las líneas: nombre, variante, SKU y precio al momento de la compra
    const { error: errorItems } = await admin.from('order_items').insert(
      items.map((item) => ({
        order_id: orden.id,
        product_id: item.productId,
        variant_id: item.variantId,
        quantity: item.quantity,
        price_at_purchase: item.unitPrice,
        product_name: item.productName,
        variant_name: item.variantName,
        sku: item.sku,
      }))
    )

    if (errorItems) {
      console.error('[Supabase]', 'checkout order_items.insert', errorItems)

      // Sin transacciones en supabase-js: no dejamos una orden huérfana sin productos
      const { error: errorLimpieza } = await admin.from('orders').delete().eq('id', orden.id)
      if (errorLimpieza) console.error('[Supabase]', `checkout limpieza de orden ${orden.order_number}`, errorLimpieza)

      return { ok: false, error: ERROR_GENERICO }
    }

    const token = firmarPedido(orden.order_number)

    // 7. Avisar al equipo y confirmar al cliente. Ninguno de los dos envíos lanza errores.
    await Promise.all([
      enviarNotificacion({
        asunto: `Nuevo pedido ${orden.order_number}`,
        titulo: `Pedido ${orden.order_number}`,
        lineas: [
          { etiqueta: 'Cliente', valor: datos.nombre },
          { etiqueta: 'Teléfono', valor: datos.telefono },
          { etiqueta: 'Correo', valor: datos.email },
          { etiqueta: 'Ciudad', valor: `${datos.ciudad}, ${datos.departamento}` },
          { etiqueta: 'Total', valor: formatCOP(subtotal) },
          {
            etiqueta: 'Productos',
            valor: items
              .map((item) => `${item.quantity}× ${item.productName}${item.variantName ? ` (${item.variantName})` : ''}`)
              .join('\n'),
          },
        ],
      }),
      enviarConfirmacionCliente(
        datos.email,
        () => correoConfirmacionPedido({
          nombreCliente: datos.nombre,
          numeroPedido: orden.order_number,
          token,
          lineas: items.map((item) => ({
            nombre: item.productName,
            modelo: item.variantName,
            cantidad: item.quantity,
            precioUnitario: item.unitPrice,
          })),
          subtotal,
        })
      ),
    ])

    // 8. Devolver el número de pedido y el id (más la firma que autoriza ver la confirmación)
    return {
      ok: true,
      orderNumber: orden.order_number,
      orderId: orden.id,
      token,
      subtotal,
    }
  } catch (error) {
    console.error('[Checkout]', 'crearOrden', error)
    return { ok: false, error: ERROR_GENERICO }
  }
}
