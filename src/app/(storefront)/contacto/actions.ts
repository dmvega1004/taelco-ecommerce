'use server'

import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { protegerFormulario, type AntispamPayload } from '@/lib/antispam'
import { correoAcuseContacto, enviarConfirmacionCliente, enviarNotificacion } from '@/lib/email'
import {
  normalizarFormularioContacto,
  validarContacto,
  type CrearMensajeResult,
} from '@/lib/contact-message'

// Este archivo solo puede exportar funciones async (regla de 'use server'):
// todo lo demás es privado.

const ERROR_GENERICO =
  'No pudimos enviar tu mensaje en este momento. Intenta de nuevo en unos minutos o escríbenos por WhatsApp.'

export async function crearMensajeContacto(formulario: unknown, antispam: AntispamPayload): Promise<CrearMensajeResult> {
  try {
    const proteccion = await protegerFormulario('contact', antispam)

    if (proteccion.accion === 'bloquear') {
      return { ok: false, error: proteccion.error }
    }

    // Un bot recibe la misma respuesta de éxito que un envío real, pero no se guarda nada.
    if (proteccion.accion === 'bot') {
      return { ok: true }
    }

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

    await Promise.all([
      enviarNotificacion({
        asunto: `Nuevo mensaje de contacto: ${datos.asunto || 'sin asunto'}`,
        titulo: 'Nuevo mensaje de contacto',
        lineas: [
          { etiqueta: 'Nombre', valor: datos.nombre },
          { etiqueta: 'Correo', valor: datos.email },
          { etiqueta: 'Teléfono', valor: datos.telefono || '—' },
          { etiqueta: 'Asunto', valor: datos.asunto || '—' },
          { etiqueta: 'Mensaje', valor: datos.mensaje },
        ],
      }),
      enviarConfirmacionCliente(datos.email, () => correoAcuseContacto({ nombre: datos.nombre, asunto: datos.asunto })),
    ])

    return { ok: true }
  } catch (error) {
    console.error('[Contacto]', 'crearMensajeContacto', error)
    return { ok: false, error: ERROR_GENERICO }
  }
}
