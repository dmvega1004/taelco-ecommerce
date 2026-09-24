import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ChevronRight, MessageCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { formatDateOnly } from '@/lib/utils'
import { nombreCliente, SECTORES, TIPOS_TRABAJO, type Project } from '@/lib/proyectos'
import { getMarcaBySlug } from '@/lib/marcas'
import { whatsappUrl } from '@/lib/contacto'
import ProjectGallery from '@/components/ui/ProjectGallery'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbSchema } from '@/lib/schema'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const { data } = await supabase.from('projects').select('slug').eq('active', true).returns<{ slug: string }[]>()
  return (data ?? []).map((proyecto) => ({ slug: proyecto.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { data: proyecto } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .maybeSingle<Project>()

  if (!proyecto) return {}

  const descripcion =
    proyecto.problem ?? `${TIPOS_TRABAJO[proyecto.work_type].label} realizada por TAELCO${proyecto.city ? ` en ${proyecto.city}` : ''}.`

  return {
    title: `${proyecto.title} | Proyectos TAELCO`,
    description: descripcion,
    openGraph: proyecto.cover_url
      ? {
          title: proyecto.title,
          description: descripcion,
          images: [{ url: proyecto.cover_url }],
        }
      : undefined,
  }
}

const CTA_WHATSAPP_URL = whatsappUrl('Hola, vi uno de sus proyectos y tengo un caso similar. Quiero una cotización.')

export default async function ProyectoDetallePage({ params }: Props) {
  const { slug } = await params

  const { data: proyecto, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .maybeSingle<Project>()

  if (error) console.error('[Supabase]', `proyectos/${slug}.select`, error)
  if (!proyecto) notFound()

  const metaPartes = [
    proyecto.sector ? SECTORES[proyecto.sector] : null,
    proyecto.city,
    proyecto.completed_at ? formatDateOnly(proyecto.completed_at) : null,
  ].filter(Boolean)

  const marcasProyecto = proyecto.brands.map((slugMarca) => getMarcaBySlug(slugMarca)).filter((marca) => marca !== undefined)

  return (
    <main className="min-h-screen bg-white">
      <JsonLd
        data={breadcrumbSchema([
          { nombre: 'Inicio', ruta: '/' },
          { nombre: 'Proyectos', ruta: '/proyectos' },
          { nombre: proyecto.title, ruta: `/proyectos/${proyecto.slug}` },
        ])}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="transition-colors hover:text-taelco-azul">
            Inicio
          </Link>
          <ChevronRight size={14} className="text-slate-400" />
          <Link href="/proyectos" className="transition-colors hover:text-taelco-azul">
            Proyectos
          </Link>
          <ChevronRight size={14} className="text-slate-400" />
          <span className="font-medium text-slate-700">{proyecto.title}</span>
        </nav>

        {/* Encabezado */}
        <div className="mb-10">
          <span className="mb-4 inline-block rounded bg-taelco-azul px-2.5 py-1 text-xs font-black uppercase text-white">
            {TIPOS_TRABAJO[proyecto.work_type].label}
          </span>
          <h1 className="mb-3 text-3xl font-extrabold text-taelco-carbon md:text-5xl">{proyecto.title}</h1>
          {metaPartes.length > 0 && <p className="text-lg text-slate-500">{metaPartes.join(' · ')}</p>}
        </div>

        {/* Antes / Después o portada */}
        {proyecto.before_url ? (
          <div className="mb-14 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 md:aspect-[3/4] lg:aspect-[4/3]">
              <Image src={proyecto.before_url} alt={`Antes — ${proyecto.title}`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              <span className="absolute left-4 top-4 rounded bg-black/70 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-white">
                Antes
              </span>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 md:aspect-[3/4] lg:aspect-[4/3]">
              {proyecto.cover_url && (
                <Image src={proyecto.cover_url} alt={`Después — ${proyecto.title}`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              )}
              <span className="absolute left-4 top-4 rounded bg-taelco-azul px-3 py-1.5 text-xs font-black uppercase tracking-wider text-white">
                Después
              </span>
            </div>
          </div>
        ) : (
          proyecto.cover_url && (
            <div className="relative mb-14 aspect-[21/9] overflow-hidden rounded-2xl bg-slate-100">
              <Image src={proyecto.cover_url} alt={proyecto.title} fill sizes="100vw" className="object-cover" priority />
            </div>
          )
        )}

        {/* Narrativa + ficha lateral */}
        <div className="mb-16 grid grid-cols-1 gap-12 lg:grid-cols-3">
          <div className="flex flex-col gap-10 lg:col-span-2">
            {proyecto.problem && (
              <div>
                <h2 className="mb-3 text-2xl font-extrabold text-taelco-carbon">El problema</h2>
                <p className="whitespace-pre-line text-lg leading-relaxed text-slate-600">{proyecto.problem}</p>
              </div>
            )}
            {proyecto.solution && (
              <div>
                <h2 className="mb-3 text-2xl font-extrabold text-taelco-carbon">
                  La <span className="text-taelco-azul">solución</span>
                </h2>
                <p className="whitespace-pre-line text-lg leading-relaxed text-slate-600">{proyecto.solution}</p>
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">Detalles del proyecto</h3>
              <dl className="flex flex-col gap-4 text-sm">
                <div>
                  <dt className="font-semibold text-slate-500">Cliente</dt>
                  <dd className="mt-0.5 text-slate-800">{nombreCliente(proyecto)}</dd>
                </div>
                {proyecto.sector && (
                  <div>
                    <dt className="font-semibold text-slate-500">Sector</dt>
                    <dd className="mt-0.5 text-slate-800">{SECTORES[proyecto.sector]}</dd>
                  </div>
                )}
                {proyecto.city && (
                  <div>
                    <dt className="font-semibold text-slate-500">Municipio</dt>
                    <dd className="mt-0.5 text-slate-800">{proyecto.city}</dd>
                  </div>
                )}
                {proyecto.completed_at && (
                  <div>
                    <dt className="font-semibold text-slate-500">Fecha</dt>
                    <dd className="mt-0.5 text-slate-800">{formatDateOnly(proyecto.completed_at)}</dd>
                  </div>
                )}
                {proyecto.equipment && (
                  <div>
                    <dt className="font-semibold text-slate-500">Equipos instalados</dt>
                    <dd className="mt-0.5 whitespace-pre-line text-slate-800">{proyecto.equipment}</dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>

        {/* Galería */}
        {proyecto.gallery_urls.length > 0 && (
          <div className="mb-16">
            <h2 className="mb-6 text-2xl font-extrabold text-taelco-carbon">Galería</h2>
            <ProjectGallery images={proyecto.gallery_urls} alt={proyecto.title} />
          </div>
        )}

        {/* Marcas del proyecto */}
        {marcasProyecto.length > 0 && (
          <div className="mb-4">
            <h2 className="mb-4 text-2xl font-extrabold text-taelco-carbon">Marcas de este proyecto</h2>
            <div className="flex flex-wrap gap-3">
              {marcasProyecto.map((marca) => (
                <Link
                  key={marca.slug}
                  href={`/marcas/${marca.slug}`}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-taelco-azul hover:text-taelco-azul"
                >
                  {marca.nombre}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Banda CTA */}
      <section className="w-full bg-taelco-carbon px-4 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-8 text-2xl font-extrabold text-white md:text-3xl">¿Tienes un caso similar?</h2>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={CTA_WHATSAPP_URL}
              data-origen="proyecto_cta"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-taelco-azul px-8 py-4 font-bold text-white transition-colors hover:bg-taelco-azul-hover"
            >
              <MessageCircle size={20} />
              Escribir por WhatsApp
            </a>
            <Link
              href="/servicios"
              className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-white px-8 py-4 font-bold text-white transition-colors hover:bg-white hover:text-taelco-carbon"
            >
              Conocer el servicio técnico
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
