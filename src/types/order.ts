// Esquema de customers, orders y order_items, verificado contra la base real
// (diseño original + migración docs/sql/08-checkout-ordenes.sql).
// `| null` = la columna es nullable en la base. Los timestamps llegan como string y los NUMERIC como number.

export type DocumentType = 'CC' | 'NIT' | 'CE' | 'PAS';

// Estados que escribe la aplicación. Hoy solo se crea 'pendiente_pago'; los demás llegan con la pasarela.
// Ojo: la columna orders.status tiene DEFAULT 'pending' (del diseño original), por eso Order.status es string.
export type OrderStatus = 'pendiente_pago' | 'pagado' | 'despachado' | 'entregado' | 'cancelado';

// por_cotizar → cotizado → pagado → despachado → entregado
export type ShippingStatus = 'por_cotizar' | 'cotizado' | 'pagado' | 'despachado' | 'entregado';

export type PaymentProvider = 'wompi' | 'mercadopago';

export type Customer = {
  id: string;
  auth_user_id: string | null;   // se llena cuando existan cuentas (Fase 3); los invitados quedan en null
  full_name: string;             // NOT NULL
  email: string | null;
  phone: string | null;
  document_type: DocumentType | null;
  document_id: string | null;    // número de cédula, NIT, etc.
  department: string | null;
  city: string | null;
  address: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  created_at: string;
  order_number: string | null;   // TAE-2026-0001, lo asigna un trigger al insertar
  customer_id: string | null;
  status: string | null;         // ver OrderStatus; las órdenes anteriores a la migración pueden traer 'pending'
  subtotal: number | null;       // productos, calculado en el servidor
  shipping_cost: number | null;  // null = aún por cotizar
  total_amount: number;          // NOT NULL: total cobrado en línea (hoy = subtotal)
  shipping_status: ShippingStatus;
  shipping_address: string | null;
  shipping_city: string | null;
  shipping_department: string | null;
  is_local_delivery: boolean;    // lo marca un trigger según la ciudad
  requires_installation: boolean | null;
  payment_id: string | null;     // columna del diseño original; el flujo actual usa payment_reference
  payment_provider: PaymentProvider | null;
  payment_reference: string | null;
  payment_method: string | null;
  paid_at: string | null;
  customer_notes: string | null;
  internal_notes: string | null;
};

export type OrderItem = {
  id: string;
  order_id: string | null;
  product_id: string | null;
  variant_id: string | null;
  quantity: number;              // NOT NULL
  price_at_purchase: number;     // NOT NULL: precio unitario congelado al comprar
  product_name: string | null;   // congelados: la orden sigue legible si el producto cambia (null en filas antiguas)
  variant_name: string | null;
  sku: string | null;
};
