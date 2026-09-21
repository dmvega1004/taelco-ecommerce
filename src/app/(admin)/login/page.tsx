import Image from 'next/image'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getAdminSession } from '@/lib/admin-auth'
import LoginForm from '@/components/admin/LoginForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Acceso administrativo | TAELCO',
  robots: { index: false, follow: false },
}

const MENSAJES_ERROR: Record<string, string> = {
  no_autorizado: 'Este correo no tiene acceso al panel administrativo.',
  enlace_invalido: 'El enlace no es válido o ya expiró. Solicita uno nuevo.',
}

type Props = {
  searchParams: Promise<{ error?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const sesion = await getAdminSession()
  if (sesion) redirect('/admin')

  const { error } = await searchParams
  const mensajeError = error ? MENSAJES_ERROR[error] : undefined

  return (
    <main className="flex min-h-screen items-center justify-center bg-taelco-carbon px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4">
          <Image src="/logo-taelco.png" alt="TAELCO" width={160} height={48} priority className="h-auto w-40" />
          <div className="text-center">
            <h1 className="text-lg font-bold text-white">Panel administrativo</h1>
            <p className="mt-1 text-sm text-slate-400">Acceso solo para personal autorizado de TAELCO</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <LoginForm errorInicial={mensajeError} />
        </div>
      </div>
    </main>
  )
}
