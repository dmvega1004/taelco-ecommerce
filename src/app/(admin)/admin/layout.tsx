import { requireAdminSession } from '@/lib/admin-auth'
import AdminSidebar from '@/components/admin/AdminSidebar'

// El proxy (src/proxy.ts) ya bloqueó las peticiones sin cookie de sesión, pero este
// layout hace la verificación real: sesión válida en Supabase Auth + correo activo
// en admin_users. Se ejecuta en cada navegación dentro de /admin.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const sesion = await requireAdminSession()

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <AdminSidebar email={sesion.email} />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  )
}
