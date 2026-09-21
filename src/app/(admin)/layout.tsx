import type { Metadata } from 'next'

// Todo lo que cuelga de este route group (login, callback y el panel /admin) es
// privado: ninguna página debe indexarse, sin importar lo que diga robots.ts.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
}

// Sin JSX propio a propósito: /login necesita su propia pantalla completa (sin
// barra lateral) y /admin tiene su layout con la barra lateral en admin/layout.tsx.
// Este layout solo existe para aplicar el noindex a todo el grupo.
export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return children
}
