import Link from 'next/link'
import type { Metadata } from 'next'
import { Boxes, Clock, FileText, FolderKanban, Inbox, Package, Users } from 'lucide-react'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { STOCK_BAJO } from '@/lib/inventario'
import { formatCOP, formatFechaHora, inicioMesBogota } from '@/lib/utils'
import { estadoInfo, ESTADOS_COTIZACION, ESTADOS_MENSAJE, ESTADOS_PEDIDO } from '@/lib/admin-contacto'
import Badge from '@/components/admin/Badge'
import EmptyState from '@/components/admin/EmptyState'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Resumen | Panel TAELCO',
}

type Movimiento = {
  id: string
  tipo: 'pedido' | 'cotizacion' | 'mensaje'
  titulo: string
  subtitulo: string
  fecha: string
  href: string
  estadoLabel: string
  estadoColor: string
}

export default async function ResumenPage() {
  const admin = getSupabaseAdmin()
  const inicioMes = inicioMesBogota()

  const [
    pedidosPendientes,
    pedidosDelMes,
    cotizacionesSinAtender,
    mensajesSinResponder,
    totalSuscriptores,
    proyectosPublicados,
    productosStockBajo,
    ultimosPedidos,
    ultimasCotizaciones,
    ultimosMensajes,
  ] = await Promise.all([
    admin.from('orders').select('*', { count: 'exact', head: true }).in('status', ['pendiente_pago', 'pending']),
    admin.from('orders').select('*', { count: 'exact', head: true }).gte('created_at', inicioMes),
    admin.from('quote_requests').select('*', { count: 'exact', head: true }).eq('status', 'nueva'),
    admin.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'nuevo'),
    admin.from('subscribers').select('*', { count: 'exact', head: true }).eq('active', true),
    admin.from('projects').select('*', { count: 'exact', head: true }).eq('active', true),
    // Solo productos a la venta: los ocultos y los de cotización no generan alerta
    admin
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('active', true)
      .eq('quote_only', false)
      .lte('stock', STOCK_BAJO),
    admin
      .from('orders')
      .select('id, order_number, status, total_amount, created_at, customers(full_name)')
      .order('created_at', { ascending: false })
      .limit(10),
    admin
      .from('quote_requests')
      .select('id, contact_name, company_name, status, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    admin
      .from('contact_messages')
      .select('id, name, subject, status, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const tarjetas = [
    {
      href: '/admin/pedidos?estado=pendiente_pago',
      label: 'Pedidos pendientes de pago',
      valor: pedidosPendientes.count ?? 0,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      href: '/admin/pedidos',
      label: 'Pedidos del mes',
      valor: pedidosDelMes.count ?? 0,
      icon: Package,
      color: 'text-taelco-azul bg-taelco-azul/10',
    },
    {
      href: '/admin/cotizaciones?estado=nueva',
      label: 'Cotizaciones sin atender',
      valor: cotizacionesSinAtender.count ?? 0,
      icon: FileText,
      color: 'text-taelco-cian-dark bg-taelco-cian/15',
    },
    {
      href: '/admin/mensajes?estado=nuevo',
      label: 'Mensajes sin responder',
      valor: mensajesSinResponder.count ?? 0,
      icon: Inbox,
      color: 'text-red-600 bg-red-50',
    },
    {
      href: '/admin/suscriptores',
      label: 'Total suscriptores',
      valor: totalSuscriptores.count ?? 0,
      icon: Users,
      color: 'text-green-600 bg-green-50',
    },
    {
      href: '/admin/proyectos',
      label: 'Proyectos publicados',
      valor: proyectosPublicados.count ?? 0,
      icon: FolderKanban,
      color: 'text-taelco-cian-dark bg-taelco-cian/15',
    },
    {
      href: '/admin/productos?stock=bajo&estado=activo',
      label: 'Stock bajo',
      valor: productosStockBajo.count ?? 0,
      icon: Boxes,
      color: 'text-red-600 bg-red-50',
    },
  ]

  type PedidoFila = {
    id: string
    order_number: string | null
    status: string | null
    total_amount: number
    created_at: string
    customers: { full_name: string } | { full_name: string }[] | null
  }

  const movimientos: Movimiento[] = [
    ...((ultimosPedidos.data as PedidoFila[] | null) ?? []).map((pedido): Movimiento => {
      const cliente = Array.isArray(pedido.customers) ? pedido.customers[0] : pedido.customers
      const estado = estadoInfo(ESTADOS_PEDIDO, pedido.status)
      return {
        id: `pedido-${pedido.id}`,
        tipo: 'pedido',
        titulo: `Pedido ${pedido.order_number ?? ''}`,
        subtitulo: `${cliente?.full_name ?? 'Cliente'} · ${formatCOP(pedido.total_amount)}`,
        fecha: pedido.created_at,
        href: pedido.order_number ? `/admin/pedidos/${pedido.order_number}` : '/admin/pedidos',
        estadoLabel: estado.label,
        estadoColor: estado.color,
      }
    }),
    ...(ultimasCotizaciones.data ?? []).map(
      (cotizacion): Movimiento => {
        const estado = estadoInfo(ESTADOS_COTIZACION, cotizacion.status)
        return {
          id: `cotizacion-${cotizacion.id}`,
          tipo: 'cotizacion',
          titulo: cotizacion.contact_name,
          subtitulo: cotizacion.company_name ?? 'Cotización empresarial',
          fecha: cotizacion.created_at,
          href: `/admin/cotizaciones/${cotizacion.id}`,
          estadoLabel: estado.label,
          estadoColor: estado.color,
        }
      }
    ),
    ...(ultimosMensajes.data ?? []).map((mensaje): Movimiento => {
      const estado = estadoInfo(ESTADOS_MENSAJE, mensaje.status)
      return {
        id: `mensaje-${mensaje.id}`,
        tipo: 'mensaje',
        titulo: mensaje.name,
        subtitulo: mensaje.subject ?? 'Mensaje de contacto',
        fecha: mensaje.created_at,
        href: `/admin/mensajes/${mensaje.id}`,
        estadoLabel: estado.label,
        estadoColor: estado.color,
      }
    }),
  ]
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 10)

  const ICONOS_TIPO = { pedido: Package, cotizacion: FileText, mensaje: Inbox } as const
  const COLORES_TIPO = {
    pedido: 'text-taelco-azul bg-taelco-azul/10',
    cotizacion: 'text-taelco-cian-dark bg-taelco-cian/15',
    mensaje: 'text-amber-600 bg-amber-50',
  } as const
  const NOMBRES_TIPO = { pedido: 'Pedido', cotizacion: 'Cotización', mensaje: 'Mensaje' } as const

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-taelco-carbon">Resumen</h1>
        <p className="mt-1 text-sm text-slate-500">Actividad comercial de TAELCO</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map((tarjeta) => (
          <Link
            key={tarjeta.label}
            href={tarjeta.href}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className={`inline-flex rounded-lg p-2 ${tarjeta.color}`}>
              <tarjeta.icon size={18} />
            </div>
            <p className="mt-3 text-2xl font-bold text-taelco-carbon">{tarjeta.valor}</p>
            <p className="mt-0.5 text-sm text-slate-500">{tarjeta.label}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-4 font-bold text-taelco-carbon">Movimientos recientes</h2>

        {movimientos.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={Inbox} title="Sin actividad todavía" description="Los pedidos, cotizaciones y mensajes nuevos aparecerán aquí." />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {movimientos.map((movimiento) => {
              const Icon = ICONOS_TIPO[movimiento.tipo]
              return (
                <li key={movimiento.id}>
                  <Link href={movimiento.href} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50">
                    <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${COLORES_TIPO[movimiento.tipo]}`}>
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{movimiento.titulo}</p>
                      <p className="truncate text-xs text-slate-500">
                        {NOMBRES_TIPO[movimiento.tipo]} · {movimiento.subtitulo}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <Badge color={movimiento.estadoColor}>{movimiento.estadoLabel}</Badge>
                      <p className="mt-1 text-xs text-slate-400">{formatFechaHora(movimiento.fecha)}</p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
