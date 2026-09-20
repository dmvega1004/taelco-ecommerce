import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// ⚠️ ADVERTENCIA DE SEGURIDAD
// Este cliente usa la SERVICE ROLE KEY, que SALTA por completo el RLS de Supabase:
// puede leer y escribir cualquier tabla. Esa llave jamás debe llegar al navegador.
//   · Solo se importa desde Server Components, Server Actions y Route Handlers.
//   · `import 'server-only'` hace que el build falle si un Client Component lo importa.
//   · La variable NO lleva el prefijo NEXT_PUBLIC_, a propósito.

let cliente: SupabaseClient | null = null

// Se crea bajo demanda (y no al importar el módulo) para que `next build` no falle
// en entornos donde la llave aún no está configurada; el error aparece al usarlo.
export function getSupabaseAdmin(): SupabaseClient {
  if (cliente) return cliente

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en las variables de entorno del servidor.'
    )
  }

  cliente = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  return cliente
}
