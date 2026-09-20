import { DEPARTAMENTOS } from '@/lib/checkout'

export { DEPARTAMENTOS }

// Reglas del formulario de cotización empresarial: el modal las usa para avisar al
// instante y la Server Action las repite, porque nada de lo que llega del navegador
// es confiable.

export type QuoteFormData = {
  nombreContacto: string
  empresa: string
  documento: string
  email: string
  telefono: string
  departamento: string
  ciudad: string
  mensaje: string
}

export type QuoteErrors = Partial<Record<keyof QuoteFormData, string>>

// Línea del carrito tal como viaja al servidor, tomada directamente del carrito del cliente.
// A diferencia del checkout, esto es solo un lead comercial: no hay pago ni descuento de stock
// de por medio, así que no hace falta recalcular el precio contra la base de datos.
export type QuoteCartLineInput = {
  productId: string
  variantId?: string
  name: string
  sku?: string
  quantity: number
  unitPrice: number
}

export type CrearCotizacionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: QuoteErrors }

export const FORMULARIO_COTIZACION_VACIO: QuoteFormData = {
  nombreContacto: '',
  empresa: '',
  documento: '',
  email: '',
  telefono: '',
  departamento: '',
  ciudad: '',
  mensaje: '',
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const REGEX_TELEFONO = /^[\d\s+\-()]+$/

export function validarCampoCotizacion(campo: keyof QuoteFormData, datos: QuoteFormData): string | undefined {
  const valor = datos[campo].trim()

  switch (campo) {
    case 'nombreContacto':
      if (!valor) return 'Ingresa tu nombre de contacto'
      if (valor.length < 3) return 'El nombre es demasiado corto'
      if (valor.length > 120) return 'El nombre es demasiado largo'
      return undefined

    case 'empresa':
      return valor.length > 150 ? 'El nombre es demasiado largo' : undefined

    case 'documento':
      return valor.length > 20 ? 'El NIT o cédula es demasiado largo' : undefined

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
      return valor && !(DEPARTAMENTOS as readonly string[]).includes(valor) ? 'Selecciona un departamento válido' : undefined

    case 'ciudad':
      return valor.length > 80 ? 'Ingresa un nombre de ciudad válido' : undefined

    case 'mensaje':
      return valor.length > 1000 ? 'El mensaje no puede superar los 1000 caracteres' : undefined
  }
}

export function validarCotizacion(datos: QuoteFormData): QuoteErrors {
  const errores: QuoteErrors = {}

  for (const campo of Object.keys(FORMULARIO_COTIZACION_VACIO) as (keyof QuoteFormData)[]) {
    const mensaje = validarCampoCotizacion(campo, datos)
    if (mensaje) errores[campo] = mensaje
  }

  return errores
}

// Convierte cualquier entrada desconocida (lo que llega a la Server Action) en un
// QuoteFormData con todos los campos como texto recortado.
export function normalizarFormularioCotizacion(entrada: unknown): QuoteFormData {
  const origen = (typeof entrada === 'object' && entrada !== null ? entrada : {}) as Record<string, unknown>
  const texto = (clave: string) => (typeof origen[clave] === 'string' ? (origen[clave] as string).trim() : '')

  return {
    nombreContacto: texto('nombreContacto'),
    empresa: texto('empresa'),
    documento: texto('documento'),
    email: texto('email'),
    telefono: texto('telefono'),
    departamento: texto('departamento'),
    ciudad: texto('ciudad'),
    mensaje: texto('mensaje'),
  }
}
