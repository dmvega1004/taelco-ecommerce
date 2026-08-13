import Image from 'next/image'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { CATEGORIAS } from '@/lib/categorias'

export default function CategoryPortals() {
  const categorias = CATEGORIAS.filter((categoria) => categoria.slug !== 'soluciones-integrales')

  return (
    <section className="py-20 md:py-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
            Nuestras líneas
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-4">
            Soluciones para <span className="text-taelco-azul">cada tipo de acceso</span>
          </h2>
          <p className="text-slate-600 text-lg">
            Desde el ingreso vehicular hasta la validación biométrica de identidad: una línea de
            productos pensada para trabajar en conjunto.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categorias.map((categoria) => (
            <div
              key={categoria.slug}
              className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 overflow-hidden flex flex-col"
            >
              <div className="relative h-48 w-full">
                <Image
                  src={categoria.imagen}
                  alt={categoria.nombre}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-taelco-carbon mb-2">{categoria.nombre}</h3>
                <p className="text-slate-600 text-sm mb-4">{categoria.descripcion}</p>

                {categoria.subcategorias.length > 0 && (
                  <ul className="flex flex-col gap-2 mb-6">
                    {categoria.subcategorias.map((sub) => (
                      <li key={sub.slug}>
                        <Link
                          href={`/categoria/${categoria.slug}/${sub.slug}`}
                          className="flex items-center gap-2 text-sm text-slate-600 hover:text-taelco-azul transition-colors"
                        >
                          <Check size={16} className="text-taelco-cian-dark shrink-0" />
                          {sub.nombre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}

                <Link
                  href={`/categoria/${categoria.slug}`}
                  className="mt-auto inline-flex items-center gap-1 text-taelco-azul font-bold text-sm hover:text-taelco-azul-hover transition-colors"
                >
                  Explorar línea →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
