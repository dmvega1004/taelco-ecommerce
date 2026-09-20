'use server'

import { getSupabaseAdmin } from '@/lib/supabase-admin'
import {
  normalizarFormularioContacto,
  validarContacto,
  type CrearMensajeResult,
} from '@/lib/contact-message'

// Este archivo solo puede exportar funciones async (regla de 'use server'):
// todo lo demás es privado.

const ERROR_GENERICO =
  'No pudimos enviar tu mensaje en este momento. Intenta de nuevo en unos minutos o escríbenos por WhatsApp.'

export async function crearMensajeContacto(formulario: unknown): Promise<CrearMensajeResult> {
  try {
    // Validar los datos del formulario otra vez, ahora en el servidor
    const datos = normalizarFormularioContacto(formulario)
    const fieldErrors = validarContacto(datos)

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, error: 'Revisa los datos marcados en el formulario.', fieldErrors }
    }

    const admin = getSupabaseAdmin()

    const { error } = await admin.from('contact_messages').insert({
      name: datos.nombre,
      email: datos.email,
      phone: datos.telefono || null,
      subject: datos.asunto || null,
      message: datos.mensaje,
      source_page: 'contacto',
    })

    if (error) {
      console.error('[Supabase]', 'contact_messages.insert', error)
      return { ok: false, error: ERROR_GENERICO }
    }

    return { ok: true }
  } catch (error) {
    console.error('[Contacto]', 'crearMensajeContacto', error)
    return { ok: false, error: ERROR_GENERICO }
  }
}
