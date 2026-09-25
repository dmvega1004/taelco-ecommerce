import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { SERVICIOS, getServicio, type SeccionServicio as Seccion } from '@/lib/servicios'
import { SITE_URL } from '@/lib/site'
import { serviceSchema } from '@/lib/schema'
import { altPorDefecto, getFotosServicio, getImagenServicio, urlAbsolutaImagen } from '@/lib/galeria'
import JsonLd from '@/components/seo/JsonLd'
import MigasDePan from '@/components/seo/MigasDePan'
import BotonServicio from '@/components/servicios/BotonServicio'
import SeccionServicio from '@/components/servicios/SeccionServicio'
import ProyectosRelacionados from '@/components/servicios/ProyectosRelacionados'
import TarjetaServicio from '@/components/servicios/TarjetaServicio'
import PreguntasFrecuentes from '@/components/contacto/PreguntasFrecuentes'
import GaleriaTrabajos from '@/components/servicios/GaleriaTrabajos'

// Los proyectos relacionados salen de la base: se regeneran cada 5 minutos
export const revalidate = 300

// Solo existen los seis servicios de SERVICIOS; cualquier otro slug da 404
export const dynamicParams = false

type Props = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return SERVICIOS.map((servicio) => ({ slug: servicio.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const servicio = getServicio(slug)
  if (!servicio) return {}

  const url = `${SITE_URL}/servicios/${servicio.slug}`
  const imagen = await getImagenServicio(servicio)
  return {
    title: servicio.metaTitulo,
    description: servicio.metaDescripcion,
    alternates: { canonical: url },
    openGraph: {
      title: servicio.metaTitulo,
      description: servicio.metaDescripcion,
      url,
      images: [{ url: urlAbsolutaImagen(imagen), alt: imagen.alt }],
    },
  }
}

// El contrato completo va en su propia banda gris; el resto, en el flujo sobre blanco
const esBanda = (seccion: Seccion) => seccion.tipo === 'contrato' && seccion.variante === 'completo'

export default async function ServicioPage({ params }: Props) {
  const { slug } = await params
  const servicio = getServicio(slug)
  if (!servicio) notFound()

  const otros = SERVICIOS.filter((otro) => otro.slug !== servicio.slug)
  const [imagen, fotos, imagenesOtros] = await Promise.all([
    getImagenServicio(servicio),
    getFotosServicio(servicio.slug),
    Promise.all(otros.map(getImagenServicio)),
  ])
  const [principal, ...secundarios] = servicio.botones

  return (
    <main className="min-h-screen bg-white">
      <JsonLd data={serviceSchema(servicio, urlAbsolutaImagen(imagen))} />

      {/* Hero: texto y acciones a la izquierda, foto a la derecha */}
      <section className="px-4 pb-16 pt-10 md:px-8 md:pb-24 md:pt-14">
        <div className="mx-auto max-w-7xl">
          <MigasDePan
            migas={[
              { nombre: 'Inicio', ruta: '/' },
              { nombre: 'Servicios', ruta: '/servicios' },
              { nombre: servicio.nombre, ruta: `/servicios/${servicio.slug}` },
            ]}
          />
          <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-taelco-cian/15">
                <servicio.icono size={24} aria-hidden="true" className="text-taelco-cian-dark" />
              </span>
              <h1 className="mb-6 text-4xl font-extrabold leading-tight text-taelco-carbon md:text-5xl">{servicio.titulo}</h1>
              <p className="mb-8 text-lg leading-relaxed text-slate-600">{servicio.entrada}</p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <BotonServicio boton={principal} mensajePorDefecto={servicio.mensajeWhatsapp} />
                {secundarios.map((boton) => (
                  <BotonServicio key={boton.texto} boton={boton} mensajePorDefecto={servicio.mensajeWhatsapp} estilo="secundario" />
                ))}
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 shadow-xl">
              <Image
                src={imagen.src}
                alt={imagen.alt}
                fill
                priority
                placeholder={typeof imagen.src === 'string' ? 'empty' : 'blur'}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Contenido del documento, sección por sección */}
      {servicio.secciones.map((seccion, indice) => (
        <section
          key={`${seccion.tipo}-${indice}`}
          className={`px-4 md:px-8 ${esBanda(seccion) ? 'bg-slate-50 py-20 md:py-24' : 'py-12 md:py-14'}`}
        >
          <div className="mx-auto max-w-7xl">
            <SeccionServicio seccion={seccion} origen={servicio.origen} />
          </div>
        </section>
      ))}

      {fotos.length > 0 && (
        <section className="px-4 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 text-2xl font-extrabold text-taelco-carbon md:text-3xl">Galería de trabajos</h2>
            <GaleriaTrabajos
              fotos={fotos.map((foto) => ({ ...foto, alt: foto.alt_text || altPorDefecto(servicio.nombre, foto.city) }))}
              nombreServicio={servicio.nombre}
            />
          </div>
        </section>
      )}

      {servicio.preguntas && servicio.preguntas.length > 0 && (
        <section className="px-4 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-10 text-center text-2xl font-extrabold text-taelco-carbon md:text-3xl">Preguntas frecuentes</h2>
            <PreguntasFrecuentes
              preguntas={servicio.preguntas.map(({ pregunta, respuesta }) => ({ pregunta, respuesta: <p>{respuesta}</p> }))}
            />
          </div>
        </section>
      )}

      <ProyectosRelacionados servicio={servicio.slug} titulo="Proyectos relacionados" fondo="bg-slate-50" />

      {/* Cierre en banda carbón con las mismas acciones del inicio */}
      <section className="bg-taelco-carbon px-4 py-16 md:px-8 md:py-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <h2 className="mb-8 text-2xl font-extrabold text-white md:text-3xl">{servicio.nombre}</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            <BotonServicio boton={principal} mensajePorDefecto={servicio.mensajeWhatsapp} sufijoOrigen="_cierre" />
            {secundarios.map((boton) => (
              <BotonServicio
                key={boton.texto}
                boton={boton}
                mensajePorDefecto={servicio.mensajeWhatsapp}
                estilo="claro"
                sufijoOrigen="_cierre"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-3xl font-extrabold text-taelco-carbon md:text-4xl">Otros servicios</h2>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {otros.map((otro, indice) => (
              <li key={otro.slug}>
                <TarjetaServicio servicio={otro} imagen={imagenesOtros[indice]} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
