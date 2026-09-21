import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const POR_PAGINA_DEFECTO = 25

function construirHref(basePath: string, params: Record<string, string | undefined>, pagina: number): string {
  const query = new URLSearchParams()

  for (const [clave, valor] of Object.entries(params)) {
    if (valor) query.set(clave, valor)
  }

  if (pagina > 1) query.set('pagina', String(pagina))

  const queryString = query.toString()
  return queryString ? `${basePath}?${queryString}` : basePath
}

export default function Pagination({
  total,
  pagina,
  basePath,
  params = {},
  porPagina = POR_PAGINA_DEFECTO,
}: {
  total: number
  pagina: number
  basePath: string
  params?: Record<string, string | undefined>
  porPagina?: number
}) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina))
  if (totalPaginas <= 1) return null

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-1 py-4">
      <p className="text-sm text-slate-500">
        Página <span className="font-semibold text-slate-700">{pagina}</span> de{' '}
        <span className="font-semibold text-slate-700">{totalPaginas}</span> · {total} registros
      </p>
      <div className="flex gap-2">
        <Link
          href={construirHref(basePath, params, Math.max(1, pagina - 1))}
          aria-disabled={pagina <= 1}
          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
            pagina <= 1
              ? 'pointer-events-none border-slate-200 text-slate-300'
              : 'border-slate-300 text-slate-700 hover:border-taelco-azul hover:text-taelco-azul'
          }`}
        >
          <ChevronLeft size={16} />
          Anterior
        </Link>
        <Link
          href={construirHref(basePath, params, Math.min(totalPaginas, pagina + 1))}
          aria-disabled={pagina >= totalPaginas}
          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
            pagina >= totalPaginas
              ? 'pointer-events-none border-slate-200 text-slate-300'
              : 'border-slate-300 text-slate-700 hover:border-taelco-azul hover:text-taelco-azul'
          }`}
        >
          Siguiente
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  )
}
