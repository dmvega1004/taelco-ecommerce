import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Cog, Hammer, Fingerprint, Wrench, CodeXml, MessageCircle, ArrowRight, ExternalLink } from 'lucide-react'
import { whatsappUrl } from '@/lib/contacto'
import { CLIENTES } from '@/lib/clientes'
import FieldGallery, { type FotoCampo } from '@/components/ui/FieldGallery'
import fotoPortonesFloridablanca from '../../../../public/nosotros/portones-floridablanca.jpg'
import fotoCortinaEnrollable from '../../../../public/nosotros/cortina-enrollable.jpg'
import fotoPuertaAutomatica from '../../../../public/nosotros/puerta-automatica.jpg'
import fotoPortonSeccionado from '../../../../public/nosotros/porton-seccionado.jpg'
import fotoBrazoElectromecanico from '../../../../public/nosotros/brazo-electromecanico.jpg'
import fotoMotobomba from '../../../../public/nosotros/motobomba.jpg'
import fotoTableroElectrico from '../../../../public/nosotros/tablero-electrico.jpg'

export const metadata: Metadata = {
  title: 'Nosotros | TAELCO',
  description:
    'Desde 2020 TAELCO fabrica, instala y mantiene sistemas de acceso vehicular y peatonal en Santander: automatización, fabricación de portones, control de acceso, mantenimiento electromecánico y software propio.',
}

// Se regenera a diario para que los años de experiencia cambien solos con el año
export const revalidate = 86400

const ANIO_FUNDACION = 2020

const LINEAS = [
  {
    icon: Cog,
    titulo: 'Automatización de accesos',
    descripcion:
      'Motores para portones corredizos, batientes y seccionados, puertas automáticas de vidrio, cortinas enrollables y barreras vehiculares.',
  },
  {
    icon: Hammer,
    titulo: 'Fabricación de portones',
    descripcion: 'Diseño, fabricación e instalación de portones a la medida, listos para automatizar.',
  },
  {
    icon: Fingerprint,
    titulo: 'Control de acceso y seguridad electrónica',
    descripcion: 'Biometría facial y de huella, lectores RFID, paneles de control y cámaras de seguridad.',
  },
  {
    icon: Wrench,
    titulo: 'Mantenimiento electromecánico',
    descripcion: 'Preventivo y correctivo en portones, puertas automáticas, tableros eléctricos y sistemas de motobombas.',
  },
  {
    icon: CodeXml,
    titulo: 'Desarrollo de software',
    descripcion: 'Plataformas propias que se conectan con el hardware de control de acceso y con la gestión del mantenimiento.',
  },
]

const DIFERENCIADORES = [
  {
    titulo: 'Un solo responsable.',
    descripcion:
      'Fabricamos el portón, instalamos el motor, integramos el control de acceso y hacemos el mantenimiento. Cuando algo falla, no hay a quién pasarle la responsabilidad: respondemos nosotros.',
  },
  {
    titulo: 'Estándares de empresa en cada trabajo.',
    descripcion:
      'Hacemos mantenimiento en subestaciones eléctricas y zonas francas, donde la seguridad y la documentación no son opcionales. Llevamos esa misma disciplina a cada conjunto residencial.',
  },
  {
    titulo: 'Cada intervención queda registrada.',
    descripcion:
      'Documentamos en nuestro propio software qué se hizo, en qué equipo y cuándo toca el siguiente mantenimiento. El historial de su portón no depende de la memoria de un técnico.',
  },
  {
    titulo: 'Nos quedamos después de la instalación.',
    descripcion:
      'Varios de nuestros clientes, empresas y conjuntos, mantienen contrato de mantenimiento con nosotros desde la instalación.',
  },
]

const FOTOS_CAMPO: FotoCampo[] = [
  { src: fotoPortonesFloridablanca, alt: 'Técnico de TAELCO instalando el motor de un portón corredizo en Floridablanca' },
  { src: fotoCortinaEnrollable, alt: 'Técnico de TAELCO revisando el motor de una cortina enrollable en un local comercial de Bucaramanga' },
  { src: fotoPuertaAutomatica, alt: 'Mantenimiento de una puerta automática de vidrio en Bucaramanga' },
  { src: fotoBrazoElectromecanico, alt: 'Brazo electromecánico instalado en un portón batiente de reja' },
  { src: fotoMotobomba, alt: 'Mantenimiento de una motobomba y sus conexiones hidráulicas' },
  { src: fotoTableroElectrico, alt: 'Técnico de TAELCO haciendo mantenimiento a los contactores de un tablero eléctrico' },
  // La única horizontal va al final para que las tres columnas queden parejas
  { src: fotoPortonSeccionado, alt: 'Portón seccionado tipo americano instalado en un garaje residencial' },
]

const EYEBROW_AZUL =
  'inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4'
const EYEBROW_CIAN =
  'inline-block bg-taelco-cian/15 text-taelco-cian-dark text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4'

export default function NosotrosPage() {
  const aniosExperiencia = new Date().getFullYear() - ANIO_FUNDACION
  const whatsappCotizacion = whatsappUrl('Hola, tengo un proyecto o un equipo que necesita mantenimiento y quiero una cotización.')

  const cifras = [
    { valor: String(aniosExperiencia), texto: 'Años de experiencia en servicio técnico especializado' },
    { valor: '+50', texto: 'Proyectos de instalación, fabricación y mantenimiento' },
    { valor: '2', texto: 'Cuadrillas técnicas de campo' },
    { valor: '5', texto: 'Marcas con respaldo de fábrica' },
  ]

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
          <span className="inline-block bg-white/10 text-taelco-cian text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-6">
            Nosotros
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-6">
            Ingeniería en accesos, <span className="text-taelco-azul">con respaldo local</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-200 max-w-3xl mx-auto font-light leading-relaxed">
            Desde 2020 fabricamos, instalamos y mantenemos sistemas de acceso vehicular y peatonal en Santander. Un
            mismo equipo responde por el portón, el motor, el control de acceso y su mantenimiento.
          </p>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. NUESTRA HISTORIA — texto izq. / foto der. */}
      {/* ========================================= */}
      <section className="py-20 md:py-24 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className={EYEBROW_AZUL}>Nuestra historia</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
              Empezamos reparando. <span className="text-taelco-azul">Seguimos respondiendo.</span>
            </h2>
            <div className="flex flex-col gap-5 text-slate-600 text-lg leading-relaxed">
              <p>
                TAELCO nació en Bucaramanga en 2020, fundada por Jhon Rangel, con una idea sencilla: quien instala un
                sistema de acceso debe ser también quien responde por él cuando necesita mantenimiento.
              </p>
              <p>
                Empezamos en el servicio técnico: reparar, instalar y poner a punto motores de portones, puertas
                automáticas y equipos de control de acceso. Con el tiempo el trabajo creció hacia la fabricación de
                portones, la seguridad electrónica y el mantenimiento electromecánico para empresas, conjuntos
                residenciales y centros comerciales.
              </p>
              <p>
                Hoy sumamos una línea que pocas empresas del sector tienen: desarrollamos software propio para integrar
                el control de acceso con lectores biométricos y para llevar la trazabilidad de cada mantenimiento.
              </p>
            </div>

            <blockquote className="mt-8 border-l-4 border-taelco-azul bg-slate-50 rounded-r-xl px-6 py-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Sobre el nombre</p>
              <p className="text-slate-700 leading-relaxed">
                <strong className="text-taelco-carbon">TAELCO</strong>: Tecnología, Automatización, ELectrónica y
                COntrol. Las cuatro cosas que hacemos todos los días. El nombre viene de nuestros inicios con las
                tarjetas electrónicas de control, y con los años terminó describiendo todo lo que hacemos.
              </p>
            </blockquote>
          </div>

          <div className="relative h-96 lg:h-[36rem] rounded-2xl overflow-hidden">
            <Image
              src={fotoPortonesFloridablanca}
              alt="Técnico de TAELCO instalando el motor de un portón corredizo en Floridablanca"
              fill
              placeholder="blur"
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
            {cifras.map((cifra) => (
              <div key={cifra.texto}>
                <p className="text-4xl md:text-5xl font-black text-taelco-cian mb-2">{cifra.valor}</p>
                <p className="text-sm font-semibold text-slate-300 uppercase tracking-wider">{cifra.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. QUÉ HACEMOS                             */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className={EYEBROW_AZUL}>Nuestras líneas</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              Todo el acceso, <span className="text-taelco-azul">un solo equipo</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {LINEAS.map(({ icon: Icon, titulo, descripcion }) => (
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
      {/* 5. EL EQUIPO — composición izq. / texto der. */}
      {/* ========================================= */}
      <section className="py-20 md:py-24 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2].map((numero) => (
              <div key={numero} className="rounded-2xl bg-taelco-carbon p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-taelco-cian mb-3">Cuadrilla {numero}</p>
                <p className="font-bold">Técnico especialista</p>
                <p className="text-slate-300">Dos auxiliares</p>
              </div>
            ))}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Coordinación y soporte</p>
              <p className="text-slate-700">Ingeniero de proyectos · Desarrollador de software · Administración</p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className={EYEBROW_CIAN}>El equipo</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
              Nueve personas, <span className="text-taelco-azul">dos cuadrillas en campo</span>
            </h2>
            <div className="flex flex-col gap-5 text-slate-600 text-lg leading-relaxed">
              <p>
                Trabajamos con dos cuadrillas de campo. Cada una la integran un técnico especialista y dos auxiliares,
                de modo que siempre hay alguien con experiencia al frente de la intervención.
              </p>
              <p>
                Un ingeniero coordina los proyectos: define la solución, planea la instalación y revisa el resultado.
                Completan el equipo un desarrollador de software y la administración.
              </p>
              <p>Nuestros técnicos tienen formación tecnológica y nuestro personal de ingeniería es titulado.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. CON QUIÉN TRABAJAMOS                    */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className={EYEBROW_AZUL}>Clientes</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              Empresas, conjuntos y constructoras <span className="text-taelco-azul">que confían en nosotros</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* La key no usa el nombre: viajaría en el HTML aunque no se muestre */}
            {CLIENTES.map((cliente, indice) => (
              <div key={`${cliente.sector}-${indice}`} className="bg-white border border-slate-200 rounded-2xl p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-taelco-cian-dark mb-2">{cliente.sector}</p>
                {cliente.mostrarNombre && <h3 className="text-base font-bold text-taelco-carbon mb-2">{cliente.nombre}</h3>}
                <p className="text-sm text-slate-600 leading-relaxed">{cliente.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 7. POR QUÉ TAELCO                          */}
      {/* ========================================= */}
      <section className="bg-white py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className={EYEBROW_CIAN}>Por qué TAELCO</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              Lo que nos <span className="text-taelco-azul">diferencia</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 max-w-5xl mx-auto">
            {DIFERENCIADORES.map((item, indice) => (
              <div key={item.titulo} className="flex gap-5">
                <span className="flex-shrink-0 w-12 h-12 rounded-xl bg-taelco-cian/15 text-taelco-cian-dark font-black text-lg flex items-center justify-center">
                  {indice + 1}
                </span>
                <div>
                  <h3 className="text-base font-bold text-taelco-carbon mb-2">{item.titulo}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 8. EN CAMPO — galería                      */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className={EYEBROW_AZUL}>En campo</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              Así <span className="text-taelco-azul">trabajamos</span>
            </h2>
          </div>

          <FieldGallery fotos={FOTOS_CAMPO} />
        </div>
      </section>

      {/* ========================================= */}
      {/* 9. TECNOLOGÍA PROPIA — banda compacta      */}
      {/* ========================================= */}
      <section id="tecnologia" className="scroll-mt-24 bg-taelco-cian/10 px-4 py-14 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <span className={EYEBROW_CIAN}>Tecnología propia</span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-taelco-carbon mb-4">
              También desarrollamos <span className="text-taelco-azul">software</span>
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Además del hardware, desarrollamos software: plataformas de control de acceso que se integran con lectores
              biométricos, y FixTrack Pro, un sistema para que las empresas de servicio técnico gestionen clientes,
              órdenes de trabajo, inventario y cobros.
            </p>
          </div>
          <a
            href="https://fixtrackpro.com"
            target="_blank"
            rel="noopener"
            className="inline-flex flex-shrink-0 items-center gap-2 rounded-lg bg-taelco-azul px-6 py-3 font-bold text-white transition-colors hover:bg-taelco-azul-hover"
          >
            Conocer FixTrack Pro
            <ExternalLink size={18} />
          </a>
        </div>
      </section>

      {/* ========================================= */}
      {/* 10. CTA FINAL                              */}
      {/* ========================================= */}
      <section className="bg-taelco-carbon py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-8">
            ¿Tienes un proyecto o un equipo que <span className="text-taelco-azul">necesita mantenimiento</span>?
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={whatsappCotizacion}
              data-origen="nosotros_cta"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors"
            >
              <MessageCircle size={20} />
              Solicitar cotización
            </a>
            <Link
              href="/proyectos"
              className="inline-flex items-center justify-center gap-2 border-2 border-white text-white hover:bg-white hover:text-taelco-carbon font-bold px-8 py-4 rounded-lg transition-colors"
            >
              Ver proyectos realizados
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}
