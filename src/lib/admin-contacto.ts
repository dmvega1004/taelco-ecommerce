// Enlaces de acción rápida del panel admin: escribir por WhatsApp o correo al
// contacto de una cotización o un mensaje, con el texto precargado.

// Normaliza el teléfono capturado en los formularios públicos (10 dígitos locales,
// a veces con espacios/guiones, a veces ya con el 57 delante) al formato de wa.me.
export function waLinkParaTelefono(telefono: string, mensaje: string): string {
  const digitos = telefono.replace(/\D/g, '')
  const conIndicativo = digitos.length === 10 ? `57${digitos}` : digitos
  return `https://wa.me/${conIndicativo}?text=${encodeURIComponent(mensaje)}`
}

export function mailtoLink(correo: string, asunto: string, cuerpo: string): string {
  return `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`
}

type EstadoInfo = { label: string; color: 'slate' | 'amber' | 'blue' | 'green' | 'red' | 'cyan' }

export const ESTADOS_PEDIDO: Record<string, EstadoInfo> = {
  pendiente_pago: { label: 'Pendiente de pago', color: 'amber' },
  pending: { label: 'Pendiente de pago', color: 'amber' },
  pagado: { label: 'Pagado', color: 'blue' },
  despachado: { label: 'Despachado', color: 'cyan' },
  entregado: { label: 'Entregado', color: 'green' },
  cancelado: { label: 'Cancelado', color: 'red' },
}

export const ESTADOS_ENVIO: Record<string, EstadoInfo> = {
  por_cotizar: { label: 'Por cotizar', color: 'slate' },
  cotizado: { label: 'Cotizado', color: 'amber' },
  pagado: { label: 'Pagado', color: 'blue' },
  despachado: { label: 'Despachado', color: 'cyan' },
  entregado: { label: 'Entregado', color: 'green' },
}

export const ESTADOS_COTIZACION: Record<string, EstadoInfo> = {
  nueva: { label: 'Nueva', color: 'amber' },
  contactado: { label: 'Contactado', color: 'blue' },
  cotizado: { label: 'Cotizado', color: 'cyan' },
  ganada: { label: 'Ganada', color: 'green' },
  perdida: { label: 'Perdida', color: 'red' },
}

export const ESTADOS_MENSAJE: Record<string, EstadoInfo> = {
  nuevo: { label: 'Nuevo', color: 'amber' },
  respondido: { label: 'Respondido', color: 'blue' },
  cerrado: { label: 'Cerrado', color: 'green' },
}

export function estadoInfo(mapa: Record<string, EstadoInfo>, estado: string | null): EstadoInfo {
  return (estado && mapa[estado]) || { label: estado ?? 'Desconocido', color: 'slate' }
}
