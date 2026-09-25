// Reglas del formulario de contacto: la página las usa para avisar al instante y la
// Server Action las repite, porque nada de lo que llega del navegador es confiable.

export const ASUNTOS = [
  'Cotización de proyecto',
  'Contrato de mantenimiento',
  'Consulta sobre un producto',
  'Soporte técnico',
  'Garantías',
  'Otro',
] as const

export type ContactFormData = {
  nombre: string
  email: string
  telefono: string
  asunto: string
  mensaje: string
}

export type ContactErrors = Partial<Record<keyof ContactFormData, string>>

export type CrearMensajeResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: ContactErrors }

export const FORMULARIO_CONTACTO_VACIO: ContactFormData = {
  nombre: '',
  email: '',
  telefono: '',
  asunto: '',
  mensaje: '',
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const REGEX_TELEFONO = /^[\d\s+\-()]+$/

export function validarCampoContacto(campo: keyof ContactFormData, datos: ContactFormData): string | undefined {
  const valor = datos[campo].trim()

  switch (campo) {
    case 'nombre':
      if (!valor) return 'Ingresa tu nombre'
      if (valor.length < 3) return 'El nombre es demasiado corto'
      if (valor.length > 120) return 'El nombre es demasiado largo'
      return undefined

    case 'email':
      if (!valor) return 'Ingresa tu correo electrónico'
      if (valor.length > 254 || !REGEX_EMAIL.test(valor)) return 'Ingresa un correo válido, por ejemplo nombre@empresa.com'
      return undefined

    case 'telefono': {
      if (!valor) return undefined
      const digitos = valor.replace(/\D/g, '')
      if (!REGEX_TELEFONO.test(valor) || digitos.length < 7 || digitos.length > 15) {
        return 'Ingresa un teléfono válido'
      }
      return undefined
    }

    case 'asunto':
      return (ASUNTOS as readonly string[]).includes(valor) ? undefined : 'Selecciona un asunto'

    case 'mensaje':
      if (!valor) return 'Escribe tu mensaje'
      if (valor.length < 10) return 'Cuéntanos un poco más para poder ayudarte'
      if (valor.length > 1000) return 'El mensaje no puede superar los 1000 caracteres'
      return undefined
  }
}

export function validarContacto(datos: ContactFormData): ContactErrors {
  const errores: ContactErrors = {}

  for (const campo of Object.keys(FORMULARIO_CONTACTO_VACIO) as (keyof ContactFormData)[]) {
    const mensaje = validarCampoContacto(campo, datos)
    if (mensaje) errores[campo] = mensaje
  }

  return errores
}

// Convierte cualquier entrada desconocida (lo que llega a la Server Action) en un
// ContactFormData con todos los campos como texto recortado.
export function normalizarFormularioContacto(entrada: unknown): ContactFormData {
  const origen = (typeof entrada === 'object' && entrada !== null ? entrada : {}) as Record<string, unknown>
  const texto = (clave: string) => (typeof origen[clave] === 'string' ? (origen[clave] as string).trim() : '')

  return {
    nombre: texto('nombre'),
    email: texto('email'),
    telefono: texto('telefono'),
    asunto: texto('asunto'),
    mensaje: texto('mensaje'),
  }
}
