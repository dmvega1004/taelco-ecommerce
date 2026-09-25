import { Fragment } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbSchema, type MigaDePan } from '@/lib/schema'

// Migas de pan visibles y su BreadcrumbList en JSON-LD, siempre con la misma ruta
export default function MigasDePan({ migas, claro = false }: { migas: MigaDePan[]; claro?: boolean }) {
  return (
    <>
      <JsonLd data={breadcrumbSchema(migas)} />
      <nav aria-label="Migas de pan" className={`text-sm ${claro ? 'text-slate-300' : 'text-slate-500'}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {migas.map((miga, index) => (
            <Fragment key={miga.ruta}>
              {index > 0 && <ChevronRight size={14} aria-hidden="true" className={claro ? 'text-slate-400' : 'text-slate-400'} />}
              <li>
                {index < migas.length - 1 ? (
                  <Link href={miga.ruta} className={`transition-colors ${claro ? 'hover:text-taelco-cian' : 'hover:text-taelco-azul'}`}>
                    {miga.nombre}
                  </Link>
                ) : (
                  <span aria-current="page" className={`font-medium ${claro ? 'text-white' : 'text-slate-700'}`}>
                    {miga.nombre}
                  </span>
                )}
              </li>
            </Fragment>
          ))}
        </ol>
      </nav>
    </>
  )
}
