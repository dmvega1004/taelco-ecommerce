'use server'

import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { protegerFormulario, type AntispamPayload } from '@/lib/antispam'
import { enviarNotificacion } from '@/lib/email'

// Este archivo solo puede exportar funciones async (regla de 'use server'):
// todo lo demás es privado.

const ERROR_GENERICO = 'No pudimos procesar tu suscripción. Intenta de nuevo en unos minutos.'

type NewsletterFormData = {
  nombre: string
  email: string
  ciudad: string
}

export type SuscribirResult = { ok: true } | { ok: false; error: string }

function normalizarFormularioNewsletter(entrada: unknown): NewsletterFormData {
  const origen = (typeof entrada === 'object' && entrada !== null ? entrada : {}) as Record<string, unknown>
  const texto = (clave: string) => (typeof origen[clave] === 'string' ? (origen[clave] as string).trim() : '')

  return {
    nombre: texto('nombre'),
    email: texto('email'),
    ciudad: texto('ciudad'),
  }
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function suscribirNewsletter(formulario: unknown, antispam: AntispamPayload): Promise<SuscribirResult> {
  try {
    const proteccion = await protegerFormulario('newsletter', antispam)

    if (proteccion.accion === 'bloquear') {
      return { ok: false, error: proteccion.error }
    }

    // Un bot recibe la misma respuesta de éxito que un envío real, pero no se guarda nada.
    if (proteccion.accion === 'bot') {
      return { ok: true }
    }

    const datos = normalizarFormularioNewsletter(formulario)

    if (datos.nombre.length < 3) return { ok: false, error: 'Ingresa tu nombre completo.' }
    if (!REGEX_EMAIL.test(datos.email)) return { ok: false, error: 'Ingresa un correo válido.' }

    const admin = getSupabaseAdmin()

    const { error } = await admin.from('subscribers').insert({
      full_name: datos.nombre,
      email: datos.email,
      city: datos.ciudad || null,
      source: 'home',
    })

    if (error) {
      console.error('[Supabase]', 'subscribers.insert', error)
      return {
        ok: false,
        error: error.code === '23505' ? 'Este correo ya está suscrito' : ERROR_GENERICO,
      }
    }

    await enviarNotificacion({
      asunto: `Nueva suscripción: ${datos.nombre}`,
      titulo: 'Nueva suscripción al boletín',
      lineas: [
        { etiqueta: 'Nombre', valor: datos.nombre },
        { etiqueta: 'Correo', valor: datos.email },
        { etiqueta: 'Ciudad', valor: datos.ciudad || '—' },
      ],
    })

    return { ok: true }
  } catch (error) {
    console.error('[Newsletter]', 'suscribirNewsletter', error)
    return { ok: false, error: ERROR_GENERICO }
  }
}
