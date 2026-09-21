import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

// Cliente de Supabase para Server Components, Server Actions y Route Handlers del panel
// admin. Lee/escribe la sesión en las cookies del navegador (patrón @supabase/ssr).
// Usa la llave pública (anon): identifica al usuario autenticado, no salta el RLS.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // Se llama desde un Server Component (no puede escribir cookies): el
            // proxy ya se encarga de refrescar la sesión en cada petición a /admin.
          }
        },
      },
    }
  )
}
