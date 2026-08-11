import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Wrench,
  Settings,
  ShieldCheck,
  MapPin,
  MessageCircle,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Servicio Técnico de Portones Automáticos en Bucaramanga | TAELCO',
  description:
    'Instalación, configuración y mantenimiento preventivo de portones automáticos, motores y control de acceso en Bucaramanga, Floridablanca, Piedecuesta y Girón. Ingenieros certificados.',
}

const WHATSAPP_NUMERO = '573132945368'

function whatsappLink(mensaje: string) {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`
}

const SERVICIOS = [
  {
    icon: Wrench,
    titulo: 'Instalación Profesional',
    descripcion:
      'Montaje, cableado y puesta en marcha según especificación de fábrica, sin comprometer la garantía del equipo.',
  },
  {
    icon: Settings,
    titulo: 'Configuración y Puesta a Punto',
    descripcion:
      'Programación de tableros de control, sincronización de controles remotos, calibración de fuerza y fotoceldas.',
  },
  {
    icon: ShieldCheck,
    titulo: 'Mantenimiento Preventivo',
    descripcion:
      'Rutinas periódicas que extienden la vida útil del equipo y evitan fallas en el peor momento.',
  },
]

const CIUDADES = ['Bucaramanga', 'Floridablanca', 'Piedecuesta', 'Girón']

const PROCESO = [
  {
    numero: '01',
    titulo: 'Diagnóstico',
    descripcion: 'Evaluamos tu equipo o proyecto y las condiciones del sitio.',
  },
  {
    numero: '02',
    titulo: 'Cotización',
    descripcion: 'Recibes una propuesta clara, sin costos ocultos.',
  },
  {
    numero: '03',
    titulo: 'Instalación',
    descripcion: 'Ingenieros certificados ejecutan el montaje en sitio.',
  },
  {
    numero: '04',
    titulo: 'Garantía y Seguimiento',
    descripcion: 'Respaldo continuo y soporte post-instalación.',
  },
]

export default function ServiciosPage() {
  return (
    <main className="min-h-screen bg-white">

      {/* ========================================= */}
      {/* 1. HERO OSCURO                             */}
      {/* ========================================= */}
      <section className="relative min-h-[70vh] flex items-center bg-taelco-carbon overflow-hidden">
        <Image
          src="/hero/servicio_tecnico_porton_electrico.jpg"
          alt="Ingeniero técnico de TAELCO realizando mantenimiento a un portón automático"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-taelco-carbon/80" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Respaldo Técnico Local
          </h1>
          <p className="text-lg md:text-2xl text-slate-200 mb-10 max-w-2xl mx-auto font-light">
            Instalación experta, configuración y mantenimiento preventivo por ingenieros certificados.
          </p>
          <Link
            href={whatsappLink('Hola, quiero información sobre el servicio técnico de portones automáticos.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors text-sm md:text-base shadow-lg"
          >
            <MessageCircle size={20} />
            Cotizar por WhatsApp
          </Link>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. QUÉ HACEMOS                             */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <h2 className="text-3xl font-extrabold text-taelco-carbon mb-4">
              Qué Hacemos
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Un equipo técnico propio, no un intermediario. Así garantizamos cada instalación que respaldamos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SERVICIOS.map(({ icon: Icon, titulo, descripcion }) => (
              <div
                key={titulo}
                className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-taelco-azul/10 flex items-center justify-center mb-6">
                  <Icon size={26} className="text-taelco-azul" />
                </div>
                <h3 className="text-lg font-bold text-taelco-carbon mb-3">
                  {titulo}
                </h3>
                <p className="text-slate-600 leading-relaxed text-sm">
                  {descripcion}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. COBERTURA                               */}
      {/* ========================================= */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-extrabold text-taelco-carbon mb-4">
              Cobertura del Servicio
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Atención presencial en el Área Metropolitana de Bucaramanga.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {CIUDADES.map((ciudad) => (
              <div
                key={ciudad}
                className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full px-5 py-3"
              >
                <MapPin size={18} className="text-taelco-cian" />
                <span className="font-semibold text-taelco-carbon text-sm">
                  {ciudad}
                </span>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-slate-500 max-w-xl mx-auto">
            ¿Estás fuera del área metropolitana? Escríbenos: coordinamos envío nacional y te damos soporte remoto para la instalación.
          </p>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. PROCESO                                 */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <h2 className="text-3xl font-extrabold text-taelco-carbon mb-4">
              Cómo Funciona
            </h2>
          </div>

          <div className="flex flex-col md:flex-row gap-10 md:gap-6">
            {PROCESO.map((paso, index) => (
              <div key={paso.numero} className="flex-1 flex md:flex-col gap-4 md:gap-0 md:text-center relative">
                <div className="flex-shrink-0 md:mx-auto md:mb-4">
                  <span className="text-4xl font-black text-taelco-azul">
                    {paso.numero}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-taelco-carbon mb-1">
                    {paso.titulo}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {paso.descripcion}
                  </p>
                </div>
                {index < PROCESO.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] h-px bg-slate-300" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 5. CTA FINAL                               */}
      {/* ========================================= */}
      <section className="bg-taelco-carbon py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-8">
            ¿Necesitas una cotización de instalación?
          </h2>
          <Link
            href={whatsappLink('Hola, necesito una cotización de instalación.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-10 py-5 rounded-xl transition-colors text-base md:text-lg shadow-lg"
          >
            <MessageCircle size={24} />
            Escribir por WhatsApp
          </Link>
        </div>
      </section>

    </main>
  )
}
