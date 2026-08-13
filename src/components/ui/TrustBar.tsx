import { ShieldCheck, Truck, Wrench, MessageCircle } from 'lucide-react'

const ELEMENTOS = [
  { Icon: ShieldCheck, texto: 'Garantía directa de fábrica' },
  { Icon: Truck, texto: 'Envío a todo el país' },
  { Icon: Wrench, texto: 'Instalación experta en el área metropolitana' },
  { Icon: MessageCircle, texto: 'Asesoría técnica real antes de comprar' },
]

const MARCAS = ['ZKTeco', 'BFT', 'LiftMaster', 'ACCESSMATIC', 'PPA']

export default function TrustBar() {
  return (
    <section className="w-full bg-white py-20 px-4 md:px-8 border-t border-slate-100">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {ELEMENTOS.map(({ Icon, texto }) => (
            <div key={texto} className="flex items-start gap-3">
              <Icon size={24} className="text-taelco-azul shrink-0" />
              <p className="text-sm font-semibold text-slate-700 leading-snug">{texto}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {MARCAS.map((marca) => (
            <span
              key={marca}
              className="text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              {marca}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
