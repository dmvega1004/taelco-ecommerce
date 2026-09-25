import { CONTACTO } from '@/lib/contacto'
import { formatCOP } from '@/lib/utils'

const listaEs = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })

// Bloque de la visita técnica: valor y condiciones salen de CONTACTO. Se usa en /contacto y /servicios.
export default function VisitaTecnica({ fondo = 'bg-white' }: { fondo?: string }) {
  const valor = formatCOP(CONTACTO.visitaTecnicaValor)

  return (
    <section className={`${fondo} py-20 md:py-24 px-4 md:px-8`}>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
            Visita técnica
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
            Diagnóstico en sitio, <span className="text-taelco-azul">sin costo si contratas el trabajo</span>
          </h2>
          <div className="flex flex-col gap-5 text-slate-600 text-lg leading-relaxed">
            <p>
              En {listaEs.format(CONTACTO.areaServida)} la visita técnica tiene un valor de{' '}
              <strong className="text-taelco-carbon">{valor}</strong>. Si aceptas la cotización, ese valor se descuenta
              del total del trabajo.
            </p>
            <p>
              En la visita revisamos el equipo o el espacio, identificamos la falla o la solución más adecuada, y te
              entregamos la cotización.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-taelco-carbon p-10 text-center text-white">
          <p className="text-xs font-bold uppercase tracking-wider text-taelco-cian mb-3">Visita técnica</p>
          <p className="text-5xl md:text-6xl font-black text-white mb-4">{valor}</p>
          <p className="text-slate-300 leading-relaxed">Se descuenta del total si aceptas la cotización.</p>
        </div>
      </div>
    </section>
  )
}
