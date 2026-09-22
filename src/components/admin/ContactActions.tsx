import { Mail, MessageCircle, Phone } from 'lucide-react'
import { mailtoLink, waLinkParaTelefono } from '@/lib/admin-contacto'

type Contexto = 'pedido' | 'cotizacion' | 'mensaje'

type Props = {
  nombre: string
  telefono?: string | null
  correo?: string | null
  contexto: Contexto
  // Número de pedido (TAE-2026-0001), solo aplica cuando contexto === 'pedido'
  numeroPedido?: string | null
}

function mensajePrecargado(contexto: Contexto, nombre: string, numeroPedido?: string | null): string {
  switch (contexto) {
    case 'pedido':
      return `Hola ${nombre}, te escribimos de TAELCO por tu pedido ${numeroPedido ?? ''}.`.trim()
    case 'cotizacion':
      return `Hola ${nombre}, te escribimos de TAELCO sobre la cotización que solicitaste.`
    case 'mensaje':
      return `Hola ${nombre}, te escribimos de TAELCO respondiendo a tu consulta.`
  }
}

function asuntoCorreo(contexto: Contexto, numeroPedido?: string | null): string {
  switch (contexto) {
    case 'pedido':
      return `TAELCO — Tu pedido ${numeroPedido ?? ''}`.trim()
    case 'cotizacion':
      return 'TAELCO — Tu solicitud de cotización'
    case 'mensaje':
      return 'TAELCO — Respuesta a tu mensaje'
  }
}

// Bloque de acciones rápidas para contactar al cliente desde el detalle de un pedido,
// una cotización o un mensaje: es la acción principal al abrir cualquiera de los tres.
export default function ContactActions({ nombre, telefono, correo, contexto, numeroPedido }: Props) {
  const mensaje = mensajePrecargado(contexto, nombre, numeroPedido)
  const asunto = asuntoCorreo(contexto, numeroPedido)

  if (!telefono && !correo) return null

  return (
    <div className="flex flex-wrap gap-3">
      {telefono && (
        <a
          href={waLinkParaTelefono(telefono, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1ebe5b]"
        >
          <MessageCircle size={16} />
          WhatsApp
        </a>
      )}
      {correo && (
        <a
          href={mailtoLink(correo, asunto, `${mensaje}\n\n`)}
          className="inline-flex items-center gap-2 rounded-lg bg-taelco-azul px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover"
        >
          <Mail size={16} />
          Correo
        </a>
      )}
      {telefono && (
        <a
          href={`tel:${telefono.replace(/\D/g, '')}`}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-taelco-azul hover:text-taelco-azul sm:hidden"
        >
          <Phone size={16} />
          Llamar
        </a>
      )}
    </div>
  )
}
