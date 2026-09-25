'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  Boxes,
  FileText,
  FolderKanban,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Users,
  X,
} from 'lucide-react'
import { cerrarSesion } from '@/app/(admin)/admin/actions'

const NAV = [
  { href: '/admin', label: 'Resumen', icon: LayoutDashboard, exact: true },
  { href: '/admin/pedidos', label: 'Pedidos', icon: Package, exact: false },
  { href: '/admin/cotizaciones', label: 'Cotizaciones', icon: FileText, exact: false },
  { href: '/admin/mensajes', label: 'Mensajes', icon: Inbox, exact: false },
  { href: '/admin/proyectos', label: 'Proyectos', icon: FolderKanban, exact: false },
  { href: '/admin/galeria', label: 'Galería', icon: Images, exact: false },
  { href: '/admin/productos', label: 'Productos', icon: Boxes, exact: false },
  { href: '/admin/suscriptores', label: 'Suscriptores', icon: Users, exact: false },
]

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const activo = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
              activo ? 'bg-taelco-cian/15 text-taelco-cian-dark' : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Icon size={18} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

export default function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname()
  const [abierto, setAbierto] = useState(false)

  const pie = (
    <div className="border-t border-white/10 px-4 py-4">
      <p className="truncate text-xs text-slate-400" title={email}>
        {email}
      </p>
      <button
        onClick={() => cerrarSesion()}
        className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
      >
        <LogOut size={16} />
        Cerrar sesión
      </button>
    </div>
  )

  return (
    <>
      {/* Barra superior móvil */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-taelco-carbon px-4 py-3 md:hidden">
        <Image src="/logo-taelco.png" alt="TAELCO" width={100} height={30} className="h-auto w-24" />
        <button
          onClick={() => setAbierto(true)}
          aria-label="Abrir menú"
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
        >
          <Menu size={22} />
        </button>
      </header>

      {/* Barra lateral fija en escritorio */}
      <aside className="hidden w-64 flex-shrink-0 flex-col bg-taelco-carbon md:flex">
        <div className="px-5 py-6">
          <Image src="/logo-taelco.png" alt="TAELCO" width={130} height={40} className="h-auto w-32" />
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-taelco-cian">Panel admin</p>
        </div>
        <NavLinks pathname={pathname} />
        {pie}
      </aside>

      {/* Drawer móvil */}
      {abierto && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setAbierto(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-taelco-carbon shadow-xl">
            <div className="flex items-center justify-between px-5 py-6">
              <Image src="/logo-taelco.png" alt="TAELCO" width={120} height={36} className="h-auto w-28" />
              <button
                onClick={() => setAbierto(false)}
                aria-label="Cerrar menú"
                className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>
            <NavLinks pathname={pathname} onNavigate={() => setAbierto(false)} />
            {pie}
          </aside>
        </div>
      )}
    </>
  )
}
