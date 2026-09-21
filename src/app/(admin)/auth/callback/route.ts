import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import type { AdminUser } from '@/types/admin'

// Intercambia el código del enlace mágico por una sesión y decide si ese correo
// puede entrar al panel. Supabase Auth solo verifica que el correo sea dueño del
// buzón; admin_users es la lista real de quién tiene permiso.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=enlace_invalido`)
  }

  const supabase = await createSupabaseServerClient()
  const { data, error: errorIntercambio } = await supabase.auth.exchangeCodeForSession(code)

  if (errorIntercambio || !data.user?.email) {
    console.error('[Supabase]', 'auth/callback exchangeCodeForSession', errorIntercambio)
    return NextResponse.redirect(`${origin}/login?error=enlace_invalido`)
  }

  const correo = data.user.email.toLowerCase()
  const admin = getSupabaseAdmin()

  const { data: adminUser, error: errorConsulta } = await admin
    .from('admin_users')
    .select('id, email, active')
    .eq('email', correo)
    .maybeSingle<Pick<AdminUser, 'id' | 'email' | 'active'>>()

  if (errorConsulta) {
    console.error('[Supabase]', 'auth/callback admin_users.select', errorConsulta)
  }

  // CRÍTICO: si el correo no está en admin_users o está desactivado, cerramos la
  // sesión de inmediato. Sin esto, cualquier persona podría pedir un enlace mágico
  // con su propio correo y entrar al panel.
  if (!adminUser || !adminUser.active) {
    await supabase.auth.signOut()
    return NextResponse.redirect(`${origin}/login?error=no_autorizado`)
  }

  const { error: errorUpdate } = await admin
    .from('admin_users')
    .update({ last_login: new Date().toISOString() })
    .eq('id', adminUser.id)

  if (errorUpdate) {
    console.error('[Supabase]', 'auth/callback admin_users.update last_login', errorUpdate)
  }

  return NextResponse.redirect(`${origin}/admin`)
}
