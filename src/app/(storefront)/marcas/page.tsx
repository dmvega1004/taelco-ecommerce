import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { MARCAS } from '@/lib/marcas'
import MarcaLogo from '@/components/store/MarcaLogo'

// Regenera en segundo plano cada 5 minutos para reflejar el conteo de productos
export const revalidate = 300

export const metadata: Metadata = {
  title: 'Marcas que Distribuimos | TAELCO',
  description:
    'ZKTeco, BFT, ACCESSMATIC, PPA y LiftMaster: los fabricantes que TAELCO representa en Colombia, seleccionados por respaldo técnico y disponibilidad de repuestos.',
}

export default async function MarcasPage() {
  const conteos = await Promise.all(
    MARCAS.map(async (marca) => {
      const { count, error } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('brand', marca.dbValue)
        .eq('active', true)

      if (error) console.error('[Supabase]', `marcas products.count ${marca.slug}`, error)

      return { slug: marca.slug, count: count ?? 0 }
    })
  )

  const conteoPorSlug = new Map(conteos.map((c) => [c.slug, c.count]))

  return (
    <main className="min-h-screen bg-white">
      <section className="py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-14">
            <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
              Nuestras marcas
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
              Trabajamos con los fabricantes que respaldan <span className="text-taelco-azul">su producto</span>
            </h1>
            <p className="text-slate-600 text-lg leading-relaxed">
              TAELCO selecciona cada marca por su respaldo técnico real y la disponibilidad de repuestos, no por
              ser la opción más barata. Estas son las que representamos hoy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {MARCAS.map((marca) => {
              const count = conteoPorSlug.get(marca.slug) ?? 0
              const tieneProductos = count > 0

              return (
                <article
                  key={marca.slug}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-32 bg-white flex items-center justify-center p-8 border-b border-slate-100">
                    <MarcaLogo src={marca.logo} nombre={marca.nombre} />
                  </div>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg font-bold text-taelco-carbon">{marca.nombre}</h2>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{marca.pais}</span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{marca.descripcion}</p>

                    <p className="text-xs font-bold uppercase tracking-wider text-taelco-cian-dark mb-6">
                      {marca.especialidad}
                    </p>

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-400">
                        {tieneProductos ? `${count} producto${count === 1 ? '' : 's'}` : 'Próximamente'}
                      </span>
                      {tieneProductos && (
                        <Link
                          href={`/marcas/${marca.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-bold text-taelco-azul hover:text-taelco-azul-hover transition-colors"
                        >
                          Ver productos
                          <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </main>
  )
}
