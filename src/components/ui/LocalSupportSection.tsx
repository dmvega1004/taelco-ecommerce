import Image from 'next/image'
import Link from 'next/link'
import { Wrench, Settings, ShieldCheck } from 'lucide-react'
import { whatsappUrl } from '@/lib/contacto'

export default function LocalSupportSection() {
  const contactoWhatsappUrl = whatsappUrl(
    'Hola, quiero más información sobre el servicio técnico de TAELCO.'
  )

  return (
    <section className="py-20 md:py-24 px-4 md:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative h-80 lg:h-[28rem] rounded-2xl overflow-hidden">
          <Image
            src="/hero/servicio_tecnico_porton_electrico.jpg"
            alt="Técnico revisando la tarjeta de control de un motor de portón"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div>
          <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
            Respaldo técnico local
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
            No solo te vendemos el equipo. <span className="text-taelco-azul">Lo dejamos funcionando.</span>
          </h2>
          <p className="text-slate-600 text-lg mb-8 leading-relaxed">
            Enviamos a todo el país, pero en Bucaramanga y su área metropolitana vamos más allá
            del envío: instalamos, configuramos y damos mantenimiento con técnicos propios, con
            formación tecnológica y coordinados por un ingeniero titulado, no con un técnico
            subcontratado que nunca vuelve a saber de tu equipo.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-x-8 gap-y-4 mb-8">
            <div className="flex items-center gap-3">
              <Wrench size={20} className="text-taelco-azul shrink-0" />
              <span className="text-sm font-semibold text-slate-700">Instalación profesional</span>
            </div>
            <div className="flex items-center gap-3">
              <Settings size={20} className="text-taelco-azul shrink-0" />
              <span className="text-sm font-semibold text-slate-700">
                Configuración y puesta a punto
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-taelco-azul shrink-0" />
              <span className="text-sm font-semibold text-slate-700">Mantenimiento preventivo</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/servicios"
              className="inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              Conocer el servicio →
            </Link>
            <a
              href={contactoWhatsappUrl}
              data-origen="soporte_local"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-taelco-azul font-semibold hover:text-taelco-azul-hover transition-colors"
            >
              Escríbenos por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
