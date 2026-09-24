import type { DocumentType } from '@/types/order'

// Reglas de checkout compartidas: el formulario las usa para avisar al instante y la
// Server Action las repite, porque nada de lo que llega del navegador es confiable.

export const TIPOS_DOCUMENTO: { value: DocumentType; label: string }[] = [
  { value: 'CC', label: 'Cédula de ciudadanía' },
  { value: 'NIT', label: 'NIT' },
  { value: 'CE', label: 'Cédula de extranjería' },
  { value: 'PAS', label: 'Pasaporte' },
]

export const DEPARTAMENTOS = [
  'Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas',
  'Caquetá', 'Casanare', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía',
  'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander',
  'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima',
  'Valle del Cauca', 'Vaupés', 'Vichada',
] as const

// Área de cobertura de instalación (semilla del módulo de la Fase 2)
const CIUDADES_COBERTURA = ['bucaramanga', 'floridablanca', 'piedecuesta', 'giron']

export type CheckoutFormData = {
  tipoDocumento: DocumentType | ''
  numeroDocumento: string
  nombre: string
  email: string
  telefono: string
  departamento: string
  ciudad: string
  direccion: string
  notas: string
}

export type CheckoutErrors = Partial<Record<keyof CheckoutFormData, string>>

// Línea del carrito tal como viaja al servidor. No incluye precio: el servidor lo recalcula.
export type CartLineInput = {
  productId: string
  variantId?: string
  quantity: number
}

export type CrearOrdenResult =
  | { ok: true; orderNumber: string; orderId: string; token: string; subtotal: number }
  | { ok: false; error: string; fieldErrors?: CheckoutErrors }

// Mensaje exacto que devuelve la Server Action cuando el antispam detecta un bot.
// Aquí a diferencia de newsletter, contacto y cotización, un falso positivo tiene
// consecuencias graves (el cliente cree que compró y no hay ninguna orden), así que
// el checkout no finge éxito: muestra este error con salida por WhatsApp. Se comparte
// como constante (en vez de un texto suelto) para que la Server Action y el formulario
// lo reconozcan de forma exacta y así mostrar el botón de WhatsApp junto al mensaje.
export const ERROR_ANTISPAM =
  'No pudimos procesar tu pedido. Por favor escríbenos por WhatsApp y lo completamos contigo.'

export const FORMULARIO_VACIO: CheckoutFormData = {
  tipoDocumento: '',
  numeroDocumento: '',
  nombre: '',
  email: '',
  telefono: '',
  departamento: '',
  ciudad: '',
  direccion: '',
  notas: '',
}

// Minúsculas y sin tildes, para comparar ciudades ("Girón" == "giron")
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
}

export function esAreaCobertura(departamento: string, ciudad: string): boolean {
  return departamento === 'Santander' && CIUDADES_COBERTURA.includes(normalizarTexto(ciudad))
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const REGEX_TELEFONO = /^[\d\s+\-()]+$/
const REGEX_DOCUMENTO = /^[A-Za-z0-9.\-]+$/

export function validarCampo(campo: keyof CheckoutFormData, datos: CheckoutFormData): string | undefined {
  const valor = datos[campo].trim()

  switch (campo) {
    case 'tipoDocumento':
      return TIPOS_DOCUMENTO.some((t) => t.value === valor) ? undefined : 'Selecciona el tipo de documento'

    case 'numeroDocumento':
      if (!valor) return 'Ingresa tu número de documento'
      if (valor.length < 5 || valor.length > 20 || !REGEX_DOCUMENTO.test(valor)) {
        return 'Número de documento no válido (5 a 20 caracteres, sin espacios)'
      }
      return undefined

    case 'nombre':
      if (!valor) return 'Ingresa tu nombre completo o razón social'
      if (valor.length < 3) return 'El nombre es demasiado corto'
      if (valor.length > 120) return 'El nombre es demasiado largo'
      return undefined

    case 'email':
      if (!valor) return 'Ingresa tu correo electrónico'
      if (valor.length > 254 || !REGEX_EMAIL.test(valor)) return 'Ingresa un correo válido, por ejemplo nombre@empresa.com'
      return undefined

    case 'telefono': {
      if (!valor) return 'Ingresa tu teléfono'
      const digitos = valor.replace(/\D/g, '')
      if (!REGEX_TELEFONO.test(valor) || digitos.length < 10 || digitos.length > 15) {
        return 'El teléfono debe tener al menos 10 dígitos'
      }
      return undefined
    }

    case 'departamento':
      return (DEPARTAMENTOS as readonly string[]).includes(valor) ? undefined : 'Selecciona el departamento'

    case 'ciudad':
      if (!valor) return 'Ingresa la ciudad'
      if (valor.length < 2 || valor.length > 80) return 'Ingresa un nombre de ciudad válido'
      return undefined

    case 'direccion':
      if (!valor) return 'Ingresa la dirección de entrega'
      if (valor.length < 5) return 'La dirección es demasiado corta'
      if (valor.length > 200) return 'La dirección es demasiado larga'
      return undefined

    case 'notas':
      return valor.length > 500 ? 'Las notas no pueden superar los 500 caracteres' : undefined
  }
}

export function validarCheckout(datos: CheckoutFormData): CheckoutErrors {
  const errores: CheckoutErrors = {}

  for (const campo of Object.keys(FORMULARIO_VACIO) as (keyof CheckoutFormData)[]) {
    const mensaje = validarCampo(campo, datos)
    if (mensaje) errores[campo] = mensaje
  }

  return errores
}

// Convierte cualquier entrada desconocida (lo que llega a la Server Action) en un
// CheckoutFormData con todos los campos como texto recortado.
export function normalizarFormulario(entrada: unknown): CheckoutFormData {
  const origen = (typeof entrada === 'object' && entrada !== null ? entrada : {}) as Record<string, unknown>
  const texto = (clave: string) => (typeof origen[clave] === 'string' ? (origen[clave] as string).trim() : '')

  return {
    tipoDocumento: texto('tipoDocumento') as CheckoutFormData['tipoDocumento'],
    numeroDocumento: texto('numeroDocumento'),
    nombre: texto('nombre'),
    email: texto('email'),
    telefono: texto('telefono'),
    departamento: texto('departamento'),
    ciudad: texto('ciudad'),
    direccion: texto('direccion'),
    notas: texto('notas'),
  }
}
