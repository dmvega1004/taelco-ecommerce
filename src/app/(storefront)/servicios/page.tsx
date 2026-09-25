import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ClipboardCheck } from 'lucide-react'
import { CONTACTO, enLetras } from '@/lib/contacto'
import { SERVICIOS } from '@/lib/servicios'
import { SITE_URL } from '@/lib/site'
import { serviceListSchema } from '@/lib/schema'
import { getImagenServicio } from '@/lib/galeria'
import JsonLd from '@/components/seo/JsonLd'
import BotonServicio from '@/components/servicios/BotonServicio'
import ContratoMantenimiento from '@/components/servicios/ContratoMantenimiento'
import ProyectosRelacionados from '@/components/servicios/ProyectosRelacionados'
import TarjetaServicio from '@/components/servicios/TarjetaServicio'
import VisitaTecnica from '@/components/contacto/VisitaTecnica'
import PreguntasFrecuentes, { type PreguntaFrecuente } from '@/components/contacto/PreguntasFrecuentes'
import {
  PREGUNTA_EMERGENCIAS,
  PREGUNTA_FORMAS_PAGO,
  PREGUNTA_FRECUENCIA_MANTENIMIENTO,
  PREGUNTA_VISITA_TECNICA,
} from '@/components/contacto/preguntas-compartidas'
import fotoHero from '../../../../public/servicios/porton-batiente-automatizado.jpg'

// Los proyectos recientes salen de la base: se regenera cada 5 minutos
export const revalidate = 300

const listaEs = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })
const { visitasEmergenciaIncluidas, horasHabilesRespuesta } = CONTACTO.contratoMantenimiento

export const metadata: Metadata = {
  title: `Servicios de automatización, mantenimiento e instalación de portones en ${CONTACTO.municipio} | TAELCO`,
  description: `Mantenimiento preventivo y correctivo, instalación de motores, fabricación de portones y control de acceso en ${listaEs.format(CONTACTO.areaServida)}. Visita técnica con diagnóstico en sitio.`,
  alternates: { canonical: `${SITE_URL}/servicios` },
}

const EYEBROW_CIAN =
  'mb-4 inline-block rounded-full bg-taelco-cian/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-taelco-cian-dark'

const PROCESO = [
  { titulo: 'Nos cuentas qué necesitas.', texto: 'Por WhatsApp, llamada o formulario.' },
  { titulo: 'Visita técnica.', texto: 'Revisamos el equipo o el espacio en sitio.' },
  { titulo: 'Cotización.', texto: `La recibes en menos de ${CONTACTO.tiempoRespuesta}.` },
  { titulo: 'Ejecución.', texto: 'Una cuadrilla con técnico especialista realiza el trabajo.' },
  {
    titulo: 'Orden de trabajo firmada.',
    texto:
      'Al terminar te entregamos la orden de trabajo con la descripción de lo realizado, las observaciones y las sugerencias, firmada por el técnico que hizo el servicio y con tu aceptación.',
  },
]

const PREGUNTAS: PreguntaFrecuente[] = [
  {
    pregunta: '¿Atienden equipos que no instalaron ustedes?',
    respuesta: (
      <p>
        Sí. Atendemos equipos de cualquier marca, instalados por nosotros o por otros. En la visita técnica revisamos su
        estado y te decimos qué necesita.
      </p>
    ),
  },
  PREGUNTA_VISITA_TECNICA,
  PREGUNTA_EMERGENCIAS,
  PREGUNTA_FRECUENCIA_MANTENIMIENTO,
  {
    pregunta: '¿Qué recibo al terminar el servicio?',
    respuesta: (
      <p>
        Una orden de trabajo con la descripción de lo realizado, observaciones y sugerencias, firmada por el técnico y con
        tu aceptación.
      </p>
    ),
  },
  {
    pregunta: '¿El trabajo tiene garantía?',
    respuesta: (
      <p>
        Sí. La instalación y las reparaciones tienen garantía de {CONTACTO.garantiaManoObraMeses} meses sobre la mano de
        obra. Los equipos nuevos tienen además la garantía de fábrica. Consulta las condiciones en nuestra{' '}
        <Link href="/garantias" className="font-semibold text-taelco-azul hover:underline">
          página de garantías
        </Link>
        .
      </p>
    ),
  },
  {
    pregunta: '¿Qué incluye un contrato de mantenimiento?',
    respuesta: (
      <p>
        Visitas programadas, prioridad en la atención, {enLetras(visitasEmergenciaIncluidas)} visitas de emergencia sin
        costo de mano de obra y técnico en sitio en máximo {horasHabilesRespuesta} horas hábiles. Los repuestos se cotizan
        aparte.
      </p>
    ),
  },
  PREGUNTA_FORMAS_PAGO,
]

export default async function ServiciosPage() {
  const imagenes = await Promise.all(SERVICIOS.map(getImagenServicio))

  return (
    <main className="min-h-screen bg-white">
      <JsonLd data={serviceListSchema(SERVICIOS)} />

      {/* 1. HERO */}
      <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-taelco-carbon">
        <Image
          src={fotoHero}
          alt="Portón batiente ornamental con dos motores de brazo instalados"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-taelco-carbon via-taelco-carbon/85 to-taelco-carbon/40" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-24 md:px-8">
          <div className="max-w-2xl">
            <span className="mb-5 inline-block rounded-full bg-taelco-cian/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-taelco-cian">
              Servicios
            </span>
            <h1 className="mb-6 text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Instalamos, reparamos y mantenemos tus accesos
            </h1>
            <p className="mb-10 text-lg leading-relaxed text-slate-200 md:text-xl">
              Portones automáticos, puertas de vidrio, barreras y control de acceso en el área metropolitana de{' '}
              {CONTACTO.municipio}. Un mismo equipo responde por el equipo desde la instalación hasta su mantenimiento.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <BotonServicio
                boton={{
                  tipo: 'whatsapp',
                  texto: 'Solicitar visita técnica',
                  mensaje: 'Hola, quiero solicitar una visita técnica.',
                  origen: 'servicios_visita_tecnica',
                }}
              />
              <BotonServicio
                boton={{
                  tipo: 'whatsapp',
                  texto: 'Tengo una emergencia',
                  mensaje: 'Hola, tengo una emergencia: mi portón/puerta dejó de funcionar.',
                  origen: 'servicios_emergencia',
                }}
                estilo="emergencia"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. LOS SEIS SERVICIOS */}
      <section className="px-4 py-20 md:px-8 md:py-24" aria-labelledby="titulo-servicios">
        <div className="mx-auto max-w-7xl">
          <h2 id="titulo-servicios" className="sr-only">
            Nuestros servicios
          </h2>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICIOS.map((servicio, indice) => (
              <li key={servicio.slug}>
                <TarjetaServicio servicio={servicio} imagen={imagenes[indice]} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. CÓMO TRABAJAMOS */}
      <section className="bg-slate-50 px-4 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-3xl font-extrabold text-taelco-carbon md:text-4xl">Cómo trabajamos</h2>
          <ol className="grid grid-cols-1 gap-6 md:grid-cols-5">
            {PROCESO.map((paso, indice) => (
              <li key={paso.titulo} className="relative">
                <span aria-hidden="true" className="mb-4 block text-4xl font-black text-taelco-cian-dark/80">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                <h3 className="mb-2 text-base font-bold text-taelco-carbon">
                  <span className="sr-only">Paso {indice + 1}: </span>
                  {paso.titulo}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. LA ORDEN DE TRABAJO */}
      <section className="px-4 py-20 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-[auto_1fr]">
          <span className="flex h-24 w-24 items-center justify-center rounded-2xl bg-taelco-cian/15">
            <ClipboardCheck size={44} aria-hidden="true" className="text-taelco-cian-dark" />
          </span>
          <div className="max-w-3xl">
            <span className={EYEBROW_CIAN}>Respaldo</span>
            <h2 className="mb-5 text-3xl font-extrabold leading-tight text-taelco-carbon md:text-4xl">
              Cada servicio queda por escrito
            </h2>
            <p className="text-lg leading-relaxed text-slate-600">
              Al terminar cada intervención recibes una orden de trabajo con lo que se hizo, lo que encontramos y lo que
              recomendamos revisar. La firma el técnico responsable y la firmas tú al recibir el trabajo. Así sabes qué se
              hizo en tu equipo, cuándo y quién lo hizo.
            </p>
          </div>
        </div>
      </section>

      {/* 5. CONTRATOS DE MANTENIMIENTO */}
      <section className="bg-slate-50 px-4 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <ContratoMantenimiento origen="servicios_contrato" />
        </div>
      </section>

      {/* 6. VISITA TÉCNICA */}
      <VisitaTecnica />

      {/* 7. PROYECTOS RECIENTES */}
      <ProyectosRelacionados titulo="Proyectos recientes" fondo="bg-slate-50" />

      {/* 8. PREGUNTAS FRECUENTES */}
      <section className="px-4 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-12 text-center text-3xl font-extrabold text-taelco-carbon md:text-4xl">Preguntas frecuentes</h2>
          <PreguntasFrecuentes preguntas={PREGUNTAS} />
        </div>
      </section>

      {/* 9. CIERRE */}
      <section className="bg-taelco-carbon px-4 py-16 md:px-8 md:py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <h2 className="mb-8 text-2xl font-extrabold text-white md:text-3xl">¿Tu portón necesita atención?</h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <BotonServicio
              boton={{
                tipo: 'whatsapp',
                texto: 'Escribir por WhatsApp',
                mensaje: 'Hola, necesito atención para mi portón.',
                origen: 'servicios_cierre',
              }}
            />
            <BotonServicio boton={{ tipo: 'telefono', texto: 'Llamar', origen: 'servicios_cierre_llamar' }} estilo="claro" />
          </div>
        </div>
      </section>
    </main>
  )
}
