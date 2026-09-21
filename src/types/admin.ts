// Tablas del panel admin, verificadas contra docs/sql/07-newsletter-subscribers.sql,
// docs/sql/09-cotizaciones-y-contacto.sql y docs/sql/11-panel-admin.sql.

export type AdminUser = {
  id: string
  created_at: string
  email: string
  full_name: string | null
  role: string // admin · ventas
  active: boolean
  last_login: string | null
}

export type QuoteStatus = 'nueva' | 'contactado' | 'cotizado' | 'ganada' | 'perdida'

// Formato de quote_requests.cart_snapshot: [{product_id, variant_id, name, sku, quantity, unit_price}]
export type QuoteCartItem = {
  product_id?: string
  variant_id?: string
  name: string
  sku?: string
  quantity: number
  unit_price: number
}

export type QuoteRequest = {
  id: string
  created_at: string
  contact_name: string
  company_name: string | null
  document_id: string | null
  email: string
  phone: string
  city: string | null
  department: string | null
  message: string | null
  cart_snapshot: QuoteCartItem[] | null
  estimated_total: number | null
  status: QuoteStatus
  internal_notes: string | null
  is_local: boolean
}

export type MessageStatus = 'nuevo' | 'respondido' | 'cerrado'

export type ContactMessage = {
  id: string
  created_at: string
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  source_page: string | null
  status: MessageStatus
  internal_notes: string | null
}

export type Subscriber = {
  id: string
  created_at: string
  full_name: string
  email: string
  city: string | null
  source: string | null
  is_local: boolean
  active: boolean
}
