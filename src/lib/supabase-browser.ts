import { createBrowserClient } from '@supabase/ssr'

// Cliente de Supabase para Client Components del panel admin (login con enlace mágico).
// Usa la llave pública (anon): el RLS de cada tabla decide qué puede hacer.
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
