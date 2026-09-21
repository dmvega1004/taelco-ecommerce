import 'server-only'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import type { AdminUser } from '@/types/admin'

export type AdminSession = {
  email: string
  fullName: string | null
  role: string
}

// El proxy (src/proxy.ts) ya redirige a /login cuando no hay sesión, pero eso es
// solo una verificación optimista sobre la cookie. Server Actions y layouts se
// invocan por su cuenta y pueden saltarse el proxy, así que cada uno vuelve a
// verificar aquí: sesión válida en Supabase Auth + correo activo en admin_users.
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.email) return null

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('admin_users')
    .select('email, full_name, role, active')
    .eq('email', user.email.toLowerCase())
    .maybeSingle<Pick<AdminUser, 'email' | 'full_name' | 'role' | 'active'>>()

  if (error) {
    console.error('[Supabase]', 'admin-auth admin_users.select', error)
    return null
  }

  if (!data || !data.active) return null

  return { email: data.email, fullName: data.full_name, role: data.role }
}

// Para usar al inicio de layouts, páginas y Server Actions del panel: si no hay una
// sesión de administrador válida, corta la ejecución con un redirect a /login.
export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) redirect('/login')
  return session
}
