import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

export default function LegalPage({
  titulo,
  actualizado,
  children,
}: {
  titulo: string
  actualizado?: string
  children: ReactNode
}) {
  return (
    <main className="min-h-screen bg-white py-14">
      <div className="mx-auto max-w-3xl px-4 md:px-8">
        <h1 className="mb-2 text-3xl font-bold text-taelco-carbon sm:text-4xl">{titulo}</h1>
        {actualizado && <p className="mb-10 text-sm text-slate-400">Última actualización: {actualizado}</p>}

        <div className="flex flex-col gap-8">{children}</div>

        <div className="mt-14 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-800">
          <TriangleAlert size={20} className="mt-0.5 flex-shrink-0 text-amber-600" />
          <p>Este documento es un borrador y debe ser revisado por TAELCO antes de su publicación definitiva.</p>
        </div>
      </div>
    </main>
  )
}
