import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { CAMPO_TRAMPA } from '@/lib/antispam-shared'

export { CAMPO_TRAMPA }

function secretoAntispam(): string {
  const secreto = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!secreto) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY para el módulo antispam.')
  return secreto
}

// ---------------------------------------------------------------------
// a) HONEYPOT
// ---------------------------------------------------------------------
// Los bots de formularios suelen rellenar todos los campos que encuentran en el DOM,
// incluidos los que un humano no ve. Si este campo trae contenido, es un bot.
function esBot(honeypot: unknown): boolean {
  return typeof honeypot === 'string' && honeypot.trim() !== ''
}

// ---------------------------------------------------------------------
// b) TIEMPO MÍNIMO
// ---------------------------------------------------------------------
// La marca de tiempo se firma con HMAC (mismo enfoque que src/lib/order-token.ts)
// para que el cliente no pueda fabricar un timestamp antiguo y saltarse el chequeo.

const TIEMPO_MINIMO_MS = 3_000
const TIEMPO_MAXIMO_MS = 2 * 60 * 60 * 1000 // 2 horas: pasado esto, la marca expira

function firmarTimestamp(timestamp: number): string {
  return createHmac('sha256', secretoAntispam()).update(`form-ts:${timestamp}`).digest('base64url').slice(0, 32)
}

// La llama la Server Action `obtenerMarcaTiempo` cuando el formulario se monta.
export function generarMarcaTiempo(): { timestamp: number; firma: string } {
  const timestamp = Date.now()
  return { timestamp, firma: firmarTimestamp(timestamp) }
}

type EstadoMarcaTiempo = 'valida' | 'muy_rapida' | 'expirada' | 'invalida'

function verificarMarcaTiempo(timestamp: unknown, firma: unknown): EstadoMarcaTiempo {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return 'invalida'
  if (typeof firma !== 'string' || !firma) return 'invalida'

  try {
    const esperada = Buffer.from(firmarTimestamp(timestamp))
    const recibida = Buffer.from(firma)
    if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return 'invalida'
  } catch {
    return 'invalida'
  }

  const transcurrido = Date.now() - timestamp
  if (transcurrido < TIEMPO_MINIMO_MS) return 'muy_rapida'
  if (transcurrido > TIEMPO_MAXIMO_MS) return 'expirada'
  return 'valida'
}

// ---------------------------------------------------------------------
// c) LÍMITE POR ORIGEN
// ---------------------------------------------------------------------

export type FormType = 'newsletter' | 'quote' | 'contact' | 'order'

const LIMITES: Record<FormType, number> = {
  newsletter: 3,
  contact: 3,
  quote: 5,
  order: 10,
}

const VENTANA_MS = 60 * 60 * 1000 // 1 hora

// La IP nunca se guarda: solo su hash (con la service role key como sal), coherente
// con la política de privacidad. Sin IP en las cabeceras, se deja pasar la solicitud
// en vez de bloquear a un usuario legítimo por un fallo de infraestructura.
async function obtenerIpHash(): Promise<string | null> {
  const cabeceras = await headers()
  const xff = cabeceras.get('x-forwarded-for')
  const ip = xff?.split(',')[0]?.trim() || cabeceras.get('x-real-ip')?.trim()

  if (!ip) return null

  return createHash('sha256').update(`${secretoAntispam()}:${ip}`).digest('hex')
}

const ERROR_LIMITE = 'Has enviado varias solicitudes recientemente. Espera unos minutos o escríbenos por WhatsApp.'

type ResultadoLimite = { permitido: true } | { permitido: false; error: string }

async function verificarLimite(formType: FormType): Promise<ResultadoLimite> {
  const ipHash = await obtenerIpHash()

  if (!ipHash) return { permitido: true }

  const admin = getSupabaseAdmin()
  const desde = new Date(Date.now() - VENTANA_MS).toISOString()

  const { count, error } = await admin
    .from('form_submissions_log')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .eq('form_type', formType)
    .gte('created_at', desde)

  if (error) {
    console.error('[Antispam]', 'form_submissions_log.select', error)
    return { permitido: true }
  }

  if ((count ?? 0) >= LIMITES[formType]) {
    return { permitido: false, error: ERROR_LIMITE }
  }

  const { error: errorInsert } = await admin.from('form_submissions_log').insert({ ip_hash: ipHash, form_type: formType })
  if (errorInsert) console.error('[Antispam]', 'form_submissions_log.insert', errorInsert)

  // No hay pg_cron habilitado, así que cada envío tiene una probabilidad baja de
  // disparar la limpieza de registros de más de 24 horas (ver docs/sql/10-antispam-rate-limit.sql).
  if (Math.random() < 0.02) {
    void (async () => {
      try {
        const { error: errorLimpieza } = await admin.rpc('limpiar_submissions_log')
        if (errorLimpieza) console.error('[Antispam]', 'limpiar_submissions_log', errorLimpieza)
      } catch (errorLimpieza) {
        console.error('[Antispam]', 'limpiar_submissions_log', errorLimpieza)
      }
    })()
  }

  return { permitido: true }
}

// ---------------------------------------------------------------------
// PUNTO DE ENTRADA ÚNICO
// ---------------------------------------------------------------------
// Cada Server Action llama esto antes de guardar nada:
//   · 'bot'       → simular éxito, no guardar ni notificar nada
//   · 'bloquear'  → mostrar el error al usuario (marca expirada o límite superado)
//   · 'continuar' → seguir con el flujo normal

export type AntispamPayload = {
  honeypot: unknown
  timestamp: unknown
  firma: unknown
}

export type ResultadoProteccion =
  | { accion: 'continuar' }
  | { accion: 'bot' }
  | { accion: 'bloquear'; error: string }

export async function protegerFormulario(formType: FormType, payload: AntispamPayload): Promise<ResultadoProteccion> {
  if (esBot(payload.honeypot)) {
    console.warn('[Antispam]', formType, 'bloqueado por honeypot')
    return { accion: 'bot' }
  }

  const estadoMarca = verificarMarcaTiempo(payload.timestamp, payload.firma)

  if (estadoMarca === 'muy_rapida' || estadoMarca === 'invalida') {
    console.warn('[Antispam]', formType, `bloqueado por marca de tiempo (${estadoMarca})`)
    return { accion: 'bot' }
  }

  if (estadoMarca === 'expirada') {
    return { accion: 'bloquear', error: 'El formulario expiró. Recarga la página e inténtalo de nuevo.' }
  }

  const limite = await verificarLimite(formType)
  if (!limite.permitido) return { accion: 'bloquear', error: limite.error }

  return { accion: 'continuar' }
}
