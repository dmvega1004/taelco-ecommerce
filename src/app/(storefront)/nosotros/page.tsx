import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Search,
  PenTool,
  HardHat,
  LifeBuoy,
  BadgeCheck,
  MapPin,
  Lightbulb,
  MessageCircle,
  ArrowRight,
} from 'lucide-react'
import { MARCAS } from '@/lib/marcas'
import { whatsappUrl } from '@/lib/contacto'

export const metadata: Metadata = {
  title: 'Nosotros | TAELCO',
  description:
    'Conoce a TAELCO: ingeniería en automatización, control de acceso y seguridad electrónica, con respaldo técnico local en Bucaramanga y su área metropolitana.',
}

const CIUDADES_COBERTURA = ['Bucaramanga', 'Floridablanca', 'Piedecuesta', 'Girón']

const PASOS = [
  {
    icon: Search,
    titulo: 'Diagnóstico en sitio',
    descripcion: 'Visitamos el lugar, revisamos el equipo o el espacio y entendemos qué necesita el proyecto.',
  },
  {
    icon: PenTool,
    titulo: 'Diseño de la solución',
    descripcion: 'Elegimos los equipos y la configuración según el uso real, no según lo que sea más fácil de vender.',
  },
  {
    icon: HardHat,
    titulo: 'Instalación certificada',
    descripcion: 'Montaje y puesta en marcha según especificación de fábrica, con ingenieros propios de TAELCO.',
  },
  {
    icon: LifeBuoy,
    titulo: 'Soporte y mantenimiento',
    descripcion: 'Seguimos disponibles después de la instalación, con mantenimiento preventivo y soporte técnico.',
  },
]

const DIFERENCIADORES = [
  {
    icon: BadgeCheck,
    titulo: 'Marcas con respaldo de fábrica',
    descripcion: 'Trabajamos fabricantes con disponibilidad real de repuestos, no ensambladores sin soporte.',
  },
  {
    icon: MapPin,
    titulo: 'Técnicos propios en el área metropolitana',
    descripcion: 'La instalación y el mantenimiento los hace nuestro propio equipo, no un subcontratista de turno.',
  },
  {
    icon: Lightbulb,
    titulo: 'Asesoría técnica antes de vender',
    descripcion: 'Te decimos qué equipo se ajusta a tu caso, aunque no sea el más costoso del catálogo.',
  },
]

export default function NosotrosPage() {
  const whatsappNosotros = whatsappUrl('Hola, quiero conocer más sobre TAELCO y sus servicios.')

  return (
    <main className="min-h-screen bg-white">

      {/* ========================================= */}
      {/* 1. HERO OSCURO                             */}
      {/* ========================================= */}
      <section className="relative min-h-[60vh] flex items-center bg-taelco-carbon overflow-hidden">
        <Image
          src="/hero/servicio_tecnico_porton_electrico.jpg"
          alt="Técnico de TAELCO trabajando en un portón automático"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-taelco-carbon/80" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
            Ingeniería en accesos, con respaldo local
          </h1>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. QUIÉNES SOMOS — texto izq. / imagen der. */}
      {/* ========================================= */}
      <section className="py-20 md:py-24 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
              Nuestra historia
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
              Quiénes <span className="text-taelco-azul">somos</span>
            </h2>

            {/* CONTENIDO PROVISIONAL — reemplazar con información real de TAELCO */}
            <p className="text-slate-600 text-lg mb-5 leading-relaxed">
              TAELCO nació para resolver un problema que se repetía en cada proyecto de automatización: comprar el
              equipo era fácil, pero encontrar quién lo instalara bien y respondiera después era la parte difícil.
              Empezamos distribuyendo motores y equipos de control de acceso, y con el tiempo sumamos un equipo
              técnico propio para dejar de depender de terceros en la instalación.
            </p>
            {/* CONTENIDO PROVISIONAL — reemplazar con información real de TAELCO */}
            <p className="text-slate-600 text-lg leading-relaxed">
              Hoy trabajamos con conjuntos residenciales, empresas e instaladores en Bucaramanga y su área
              metropolitana, y despachamos a todo el país. Seguimos siendo un equipo pequeño a propósito: preferimos
              conocer cada proyecto antes que crecer sin control.
            </p>
          </div>

          {/* Imagen reutilizada temporalmente de /public/hero/; reemplazar por una foto real del equipo o las instalaciones de TAELCO */}
          <div className="relative h-80 lg:h-[28rem] rounded-2xl overflow-hidden">
            <Image
              src="/hero/porton_moderno.jpg"
              alt="Instalación de un portón automático TAELCO"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. CIFRAS — franja oscura                  */}
      {/* ========================================= */}
      <section className="bg-taelco-carbon py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 text-center">
            <div>
              {/* CONTENIDO PROVISIONAL — reemplazar con información real de TAELCO */}
              <p className="text-4xl md:text-5xl font-black text-taelco-cian mb-2">XX+</p>
              <p className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Años de experiencia</p>
            </div>
            <div>
              {/* CONTENIDO PROVISIONAL — reemplazar con información real de TAELCO */}
              <p className="text-4xl md:text-5xl font-black text-taelco-cian mb-2">XXX+</p>
              <p className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Proyectos realizados</p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-black text-taelco-cian mb-2">{MARCAS.length}</p>
              <p className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Marcas representadas</p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-black text-taelco-cian mb-2">{CIUDADES_COBERTURA.length}</p>
              <p className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Municipios con cobertura</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. CÓMO TRABAJAMOS                         */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
              Metodología
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon mb-4">Cómo trabajamos</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PASOS.map(({ icon: Icon, titulo, descripcion }) => (
              <div
                key={titulo}
                className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-taelco-azul/10 flex items-center justify-center mb-6">
                  <Icon size={26} className="text-taelco-azul" />
                </div>
                <h3 className="text-base font-bold text-taelco-carbon mb-2">{titulo}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 5. POR QUÉ TAELCO                          */}
      {/* ========================================= */}
      <section className="bg-white py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-block bg-taelco-cian/15 text-taelco-cian-dark text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
              Diferenciales
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon mb-4">Por qué TAELCO</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {DIFERENCIADORES.map(({ icon: Icon, titulo, descripcion }) => (
              <div key={titulo} className="text-center px-4">
                <div className="w-14 h-14 rounded-xl bg-taelco-cian/15 flex items-center justify-center mb-6 mx-auto">
                  <Icon size={26} className="text-taelco-cian-dark" />
                </div>
                <h3 className="text-base font-bold text-taelco-carbon mb-2">{titulo}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 5.5 BANDA COMPACTA — VER PROYECTOS         */}
      {/* ========================================= */}
      <section className="bg-taelco-cian/10 px-4 py-10 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <p className="text-center text-lg font-bold text-taelco-carbon sm:text-left">
            ¿Quieres ver cómo trabajamos en la práctica?
          </p>
          <Link
            href="/proyectos"
            className="inline-flex flex-shrink-0 items-center gap-2 rounded-lg bg-taelco-azul px-6 py-3 font-bold text-white transition-colors hover:bg-taelco-azul-hover"
          >
            Ver proyectos realizados
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. CTA FINAL                               */}
      {/* ========================================= */}
      <section className="bg-taelco-carbon py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-8">
            ¿Quieres conocer más sobre nuestro trabajo?
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/servicios"
              className="inline-flex items-center justify-center gap-2 border-2 border-white text-white hover:bg-white hover:text-taelco-carbon font-bold px-8 py-4 rounded-lg transition-colors"
            >
              Conocer el servicio técnico
            </Link>
            <a
              href={whatsappNosotros}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors"
            >
              <MessageCircle size={20} />
              Escribir por WhatsApp
            </a>
          </div>
        </div>
      </section>

    </main>
  )
}
