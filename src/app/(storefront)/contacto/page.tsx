import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ClipboardList,
  Siren,
  PackageSearch,
  HardHat,
  Phone,
  MessageCircle,
  Mail,
  Clock,
  Timer,
  MapPin,
  Map as MapIcon,
  Truck,
  Star,
  ArrowDown,
  ExternalLink,
} from 'lucide-react'
import { CONTACTO, horarioLegible, whatsappUrl } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import { formatCOP } from '@/lib/utils'
import ContactForm from '@/components/contacto/ContactForm'
import BotonAsunto, { ID_FORMULARIO_CONTACTO } from '@/components/contacto/BotonAsunto'
import MapaCobertura from '@/components/contacto/MapaCobertura'
import PreguntasFrecuentes, { type PreguntaFrecuente } from '@/components/contacto/PreguntasFrecuentes'
import { FacebookIcon, InstagramIcon } from '@/components/icons/SocialIcons'

const listaEs = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })

const MUNICIPIOS = listaEs.format(CONTACTO.areaServida)
const VISITA_VALOR = formatCOP(CONTACTO.visitaTecnicaValor)
const FORMAS_PAGO = listaEs.format(CONTACTO.formasPago.map((forma, i) => (i === 0 ? forma : forma.toLowerCase())))

export const metadata: Metadata = {
  title: 'Contacto | TAELCO',
  description: `Cotizaciones, soporte técnico y consultas sobre equipos de automatización de accesos en ${MUNICIPIOS}. Te respondemos en menos de ${CONTACTO.tiempoRespuesta}; si es urgente, escríbenos por WhatsApp.`,
  alternates: { canonical: `${SITE_URL}/contacto` },
}

const EYEBROW_AZUL =
  'inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4'
const EYEBROW_CIAN =
  'inline-block bg-taelco-cian/15 text-taelco-cian-dark text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4'

const BOTON_PRIMARIO =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-taelco-azul px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-taelco-azul-hover'
const BOTON_SECUNDARIO =
  'inline-flex items-center justify-center gap-2 rounded-lg border-2 border-slate-200 px-5 py-2.5 text-sm font-bold text-taelco-carbon transition-colors hover:border-taelco-azul hover:text-taelco-azul'

const WHATSAPP_TECNICOS = whatsappUrl('Hola, soy técnico/instalador y quiero conocer la disponibilidad y condiciones de sus equipos.')

const ENLACE_DATO = 'transition-colors hover:text-taelco-azul'

const NIVELES_COBERTURA = [
  {
    icon: MapPin,
    titulo: 'Área metropolitana',
    descripcion: 'Instalación, mantenimiento y soporte en sitio.',
  },
  {
    icon: MapIcon,
    titulo: `Resto de ${CONTACTO.departamento}`,
    descripcion: 'Proyectos empresariales e institucionales. Se evalúan según el alcance, porque implican viáticos.',
  },
  {
    icon: Truck,
    titulo: `Todo ${CONTACTO.pais}`,
    descripcion: 'Envío de equipos. El flete se cotiza según peso, volumen y destino.',
  },
]

const PREGUNTAS: PreguntaFrecuente[] = [
  {
    pregunta: '¿Atienden emergencias?',
    respuesta: (
      <p>
        Sí. Cuando un portón o una puerta automática deja de funcionar, atendemos el mismo día según la disponibilidad
        del equipo técnico y el tipo de emergencia. Lo más rápido es escribirnos por WhatsApp.
      </p>
    ),
  },
  {
    pregunta: '¿Cuánto cuesta la visita técnica?',
    respuesta: (
      <p>
        En el área metropolitana de {CONTACTO.municipio} ({MUNICIPIOS}) cuesta {VISITA_VALOR}. Si aceptas la
        cotización, ese valor se descuenta del total del trabajo.
      </p>
    ),
  },
  {
    pregunta: '¿Trabajan fuera del área metropolitana?',
    respuesta: (
      <p>
        Sí, en proyectos que por su alcance justifiquen el desplazamiento, ya que implican viáticos. Cuéntanos de qué se
        trata y lo evaluamos.
      </p>
    ),
  },
  {
    pregunta: '¿Cada cuánto se debe hacer mantenimiento?',
    respuesta: (
      <p>
        Recomendamos cada tres meses. Si el equipo tiene uso intenso, como un portón de conjunto con alto tráfico, puede
        ser mensual; si el uso es bajo, cada seis meses. La frecuencia se define en el contrato de mantenimiento.
      </p>
    ),
  },
  {
    pregunta: '¿Qué formas de pago aceptan?',
    respuesta: <p>{FORMAS_PAGO}.</p>,
  },
  {
    pregunta: '¿Venden equipos a otros técnicos?',
    respuesta: (
      <p>
        Sí. Escríbenos a{' '}
        <a href={`mailto:${CONTACTO.correoVentas}`} className="font-semibold text-taelco-azul hover:underline">
          {CONTACTO.correoVentas}
        </a>{' '}
        o por{' '}
        <a
          href={WHATSAPP_TECNICOS}
          data-origen="contacto_tecnicos_banner"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-taelco-azul hover:underline"
        >
          WhatsApp
        </a>{' '}
        para conocer disponibilidad y condiciones.
      </p>
    ),
  },
  {
    pregunta: '¿Envían equipos a otras ciudades?',
    respuesta: <p>Sí, a todo el país. El valor del envío se cotiza aparte según peso, volumen y destino.</p>,
  },
  {
    pregunta: '¿Los equipos tienen garantía?',
    respuesta: (
      <p>
        Sí, garantía directa de fábrica. Consulta las condiciones en nuestra{' '}
        <Link href="/garantias" className="font-semibold text-taelco-azul hover:underline">
          página de garantías
        </Link>
        .
      </p>
    ),
  },
]

export default function ContactoPage() {
  const whatsappGeneral = whatsappUrl('Hola, quiero más información.')
  const whatsappEmergencia = whatsappUrl('Hola, tengo una emergencia: mi portón/puerta dejó de funcionar.')

  return (
    <main className="min-h-screen bg-white">

      {/* ========================================= */}
      {/* 1. HERO OSCURO                             */}
      {/* ========================================= */}
      <section className="bg-taelco-carbon px-4 py-20 md:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-block bg-white/10 text-taelco-cian text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-6">
            Contacto
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-6">
            Hablemos de <span className="text-taelco-azul">tu acceso</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-200 max-w-3xl mx-auto font-light leading-relaxed">
            Cotizaciones, soporte técnico y consultas sobre equipos. Te respondemos en menos de{' '}
            {CONTACTO.tiempoRespuesta}; si es urgente, escríbenos por WhatsApp.
          </p>
        </div>
      </section>

      {/* ========================================= */}
      {/* 2. ¿QUÉ NECESITAS? — cuatro tarjetas       */}
      {/* ========================================= */}
      <section className="bg-white py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              ¿Qué <span className="text-taelco-azul">necesitas</span>?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="w-14 h-14 rounded-xl bg-taelco-azul/10 flex items-center justify-center mb-6">
                <ClipboardList size={26} className="text-taelco-azul" />
              </div>
              <h3 className="text-base font-bold text-taelco-carbon mb-2">Cotizar un proyecto</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Conjuntos residenciales, empresas y constructoras. Visitamos, dimensionamos la solución y enviamos la
                propuesta en menos de {CONTACTO.tiempoRespuesta}.
              </p>
              <div className="mt-auto flex flex-col gap-3">
                <BotonAsunto asunto="Cotización de proyecto" className={BOTON_PRIMARIO}>
                  Solicitar cotización
                  <ArrowDown size={16} />
                </BotonAsunto>
                <a
                  href={whatsappUrl('Hola, quiero cotizar un proyecto.')}
                  data-origen="contacto_tarjeta_cotizar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BOTON_SECUNDARIO}
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </a>
              </div>
            </article>

            {/* Tarjeta destacada: la única en fondo azul */}
            <article className="flex flex-col rounded-2xl bg-taelco-azul p-7 text-white shadow-xl ring-4 ring-taelco-azul/20 lg:-translate-y-2">
              <div className="w-14 h-14 rounded-xl bg-white/15 flex items-center justify-center mb-6">
                <Siren size={26} className="text-white" />
              </div>
              <h3 className="text-base font-bold mb-2">Soporte urgente</h3>
              <p className="text-sm text-white/90 leading-relaxed mb-6">
                ¿Tu portón no abre o la puerta automática falló? Atendemos emergencias el mismo día, según la
                disponibilidad del equipo técnico.
              </p>
              <a
                href={whatsappEmergencia}
                data-origen="contacto_tarjeta_emergencia"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-taelco-azul transition-colors hover:bg-slate-100"
              >
                <MessageCircle size={16} />
                Escribir por WhatsApp
              </a>
            </article>

            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="w-14 h-14 rounded-xl bg-taelco-azul/10 flex items-center justify-center mb-6">
                <PackageSearch size={26} className="text-taelco-azul" />
              </div>
              <h3 className="text-base font-bold text-taelco-carbon mb-2">Consulta sobre un producto</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Compatibilidad, referencias, disponibilidad y fichas técnicas de los equipos de la tienda.
              </p>
              <BotonAsunto asunto="Consulta sobre un producto" className={`mt-auto ${BOTON_PRIMARIO}`}>
                Hacer una consulta
                <ArrowDown size={16} />
              </BotonAsunto>
            </article>

            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="w-14 h-14 rounded-xl bg-taelco-azul/10 flex items-center justify-center mb-6">
                <HardHat size={26} className="text-taelco-azul" />
              </div>
              <h3 className="text-base font-bold text-taelco-carbon mb-2">Técnicos e instaladores</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Vendemos equipos a otros técnicos e instaladores. Escríbenos para conocer disponibilidad y condiciones.
              </p>
              <div className="mt-auto flex flex-col gap-3">
                <a href={`mailto:${CONTACTO.correoVentas}`} className={BOTON_PRIMARIO}>
                  <Mail size={16} />
                  Escribir a ventas
                </a>
                <a
                  href={WHATSAPP_TECNICOS}
                  data-origen="contacto_tarjeta_tecnicos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BOTON_SECUNDARIO}
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 3. FORMULARIO izq. / DATOS der.            */}
      {/* ========================================= */}
      <section id={ID_FORMULARIO_CONTACTO} className="scroll-mt-20 bg-slate-50 py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              Escríbenos <span className="text-taelco-azul">un mensaje</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ContactForm />
            </div>

            <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-5 border-b border-slate-100 pb-4 text-lg font-bold text-taelco-carbon">
                Datos de contacto
              </h3>
              <ul className="flex flex-col gap-5 text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <div>
                    <p className="font-semibold text-taelco-carbon">WhatsApp y teléfono</p>
                    <a href={`tel:+${CONTACTO.telefonoRaw}`} data-origen="contacto_datos" className={ENLACE_DATO}>
                      {CONTACTO.telefono}
                    </a>
                    {' · '}
                    <a href={whatsappGeneral} data-origen="contacto_datos" target="_blank" rel="noopener noreferrer" className={ENLACE_DATO}>
                      WhatsApp
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <div className="min-w-0">
                    <a href={`mailto:${CONTACTO.correo}`} className={`break-all font-semibold text-taelco-carbon ${ENLACE_DATO}`}>
                      {CONTACTO.correo}
                    </a>
                    <p>Consultas generales</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <div className="min-w-0">
                    <a
                      href={`mailto:${CONTACTO.correoVentas}`}
                      className={`break-all font-semibold text-taelco-carbon ${ENLACE_DATO}`}
                    >
                      {CONTACTO.correoVentas}
                    </a>
                    <p>Cotizaciones y compras</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <div>
                    <p className="font-semibold text-taelco-carbon">Horario</p>
                    {horarioLegible().map((franja) => (
                      <p key={franja}>{franja}</p>
                    ))}
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Timer size={18} className="mt-0.5 flex-shrink-0 text-taelco-cian-dark" />
                  <p>Respuesta en menos de {CONTACTO.tiempoRespuesta}</p>
                </li>
              </ul>

              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                <a
                  href={CONTACTO.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook de TAELCO"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-taelco-carbon transition-colors hover:bg-taelco-azul hover:text-white"
                >
                  <FacebookIcon size={18} />
                </a>
                <a
                  href={CONTACTO.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de TAELCO"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-taelco-carbon transition-colors hover:bg-taelco-azul hover:text-white"
                >
                  <InstagramIcon size={18} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 4. VISITA TÉCNICA — texto izq. / valor der. */}
      {/* ========================================= */}
      <section className="bg-white py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className={EYEBROW_AZUL}>Visita técnica</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-6">
              Diagnóstico en sitio, <span className="text-taelco-azul">sin costo si contratas el trabajo</span>
            </h2>
            <div className="flex flex-col gap-5 text-slate-600 text-lg leading-relaxed">
              <p>
                En {MUNICIPIOS} la visita técnica tiene un valor de{' '}
                <strong className="text-taelco-carbon">{VISITA_VALOR}</strong>. Si aceptas la cotización, ese valor se
                descuenta del total del trabajo.
              </p>
              <p>
                En la visita revisamos el equipo o el espacio, identificamos la falla o la solución más adecuada, y te
                entregamos la cotización.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-taelco-carbon p-10 text-center text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-taelco-cian mb-3">Visita técnica</p>
            <p className="text-5xl md:text-6xl font-black text-white mb-4">{VISITA_VALOR}</p>
            <p className="text-slate-300 leading-relaxed">Se descuenta del total si aceptas la cotización.</p>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 5. COBERTURA — mapa izq. / niveles der.    */}
      {/* ========================================= */}
      <section className="bg-slate-50 py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <MapaCobertura />
          </div>

          <div className="order-1 lg:order-2">
            <span className={EYEBROW_CIAN}>Cobertura</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon leading-tight mb-8">
              Dónde <span className="text-taelco-azul">trabajamos</span>
            </h2>
            <ul className="flex flex-col gap-6">
              {NIVELES_COBERTURA.map(({ icon: Icon, titulo, descripcion }) => (
                <li key={titulo} className="flex gap-5">
                  <span className="flex-shrink-0 w-12 h-12 rounded-xl bg-taelco-azul/10 flex items-center justify-center">
                    <Icon size={22} className="text-taelco-azul" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-taelco-carbon mb-1">{titulo}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{descripcion}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* 6. PREGUNTAS FRECUENTES                    */}
      {/* ========================================= */}
      <section className="bg-white py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon">
              Preguntas <span className="text-taelco-azul">frecuentes</span>
            </h2>
          </div>
          <PreguntasFrecuentes preguntas={PREGUNTAS} />
        </div>
      </section>

      {/* ========================================= */}
      {/* 7. OPINIONES — solo si hay enlace de reseñas */}
      {/* ========================================= */}
      {CONTACTO.resenasUrl && (
        <section className="bg-taelco-cian/10 px-4 py-14 md:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <h2 className="text-2xl md:text-3xl font-extrabold text-taelco-carbon mb-4">
                ¿Ya trabajaste <span className="text-taelco-azul">con nosotros</span>?
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Tu opinión ayuda a otros clientes a decidir y a nosotros a mejorar.
              </p>
            </div>
            <a
              href={CONTACTO.resenasUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex flex-shrink-0 items-center gap-2 rounded-lg bg-taelco-azul px-6 py-3 font-bold text-white transition-colors hover:bg-taelco-azul-hover"
            >
              <Star size={18} />
              Déjanos tu opinión en Google
              <ExternalLink size={16} />
            </a>
          </div>
        </section>
      )}

      {/* ========================================= */}
      {/* 8. CTA FINAL                               */}
      {/* ========================================= */}
      <section className="bg-taelco-carbon py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-8">
            ¿Prefieres hablar <span className="text-taelco-azul">directamente</span>?
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={whatsappGeneral}
              data-origen="contacto_cta"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors"
            >
              <MessageCircle size={20} />
              Escribir por WhatsApp
            </a>
            <a
              href={`tel:+${CONTACTO.telefonoRaw}`}
              data-origen="contacto_cta"
              className="inline-flex items-center justify-center gap-2 border-2 border-white text-white hover:bg-white hover:text-taelco-carbon font-bold px-8 py-4 rounded-lg transition-colors"
            >
              <Phone size={20} />
              Llamar
            </a>
          </div>
        </div>
      </section>

    </main>
  )
}
