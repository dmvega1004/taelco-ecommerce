import Link from 'next/link'
import type { Metadata } from 'next'
import { supabase } from '@/lib/supabase'
import HeroCarousel from '@/components/ui/HeroCarousel'
import HeroSearch from '@/components/ui/HeroSearch'
import CategoryPortals from '@/components/ui/CategoryPortals'
import LocalSupportSection from '@/components/ui/LocalSupportSection'
import FeaturedProjects from '@/components/ui/FeaturedProjects'
import ProductCard from '@/components/ui/ProductCard'
import KitCardDark from '@/components/ui/KitCardDark'
import TrustBar from '@/components/ui/TrustBar'
import NewsletterSection from '@/components/ui/NewsletterSection'
import TechnologiesSection from '@/components/ui/TechnologiesSection'
import { whatsappUrl } from '@/lib/contacto'
import { websiteSchema } from '@/lib/schema'
import JsonLd from '@/components/seo/JsonLd'
import type { Product } from '@/types/product'

export const metadata: Metadata = {
  title: 'TAELCO | Motorización, Control de Acceso y Seguridad Electrónica en Bucaramanga',
  description:
    'Distribuidor e instalador de motores, torniquetes, barreras vehiculares y control de acceso biométrico. Envíos a toda Colombia; instalación y mantenimiento con técnicos propios coordinados por un ingeniero titulado en Bucaramanga y su área metropolitana.',
}

const CTA_WHATSAPP_URL = whatsappUrl(
  'Hola, necesito una cotización para un proyecto a la medida (torniquetes, barreras vehiculares o sistema de acceso).'
)

// Regenera la página en segundo plano cada 5 minutos para reflejar productos nuevos
export const revalidate = 300

export default async function StorefrontPage() {
  const { data: destacados, error: destacadosError } = await supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .order('created_at', { ascending: false })
    .limit(4)
    .returns<Product[]>()

  if (destacadosError) console.error('[Supabase]', 'home products.select destacados', destacadosError)

  const { data: kits, error: kitsError } = await supabase
    .from('products')
    .select('*')
    .eq('is_kit', true)
    .eq('active', true)
    .limit(3)
    .returns<Product[]>()

  if (kitsError) console.error('[Supabase]', 'home products.select kits', kitsError)

  return (
    <main className="min-h-screen bg-slate-50">
      <JsonLd data={websiteSchema()} />
      <HeroCarousel />
      <HeroSearch />

      <CategoryPortals />

      <LocalSupportSection />

      <FeaturedProjects />

      {/* Banda CTA oscura */}
      <section className="w-full bg-taelco-carbon py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            ¿Tu proyecto necesita una solución a la medida?
          </h2>
          <p className="text-slate-300 text-lg mb-10 max-w-2xl mx-auto">
            Cotizamos torniquetes, barreras vehiculares y sistemas de acceso para conjuntos,
            industria y edificios corporativos.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={CTA_WHATSAPP_URL}
              data-origen="inicio_cta"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-taelco-azul hover:bg-taelco-azul-hover text-white font-bold px-8 py-4 rounded-lg transition-colors"
            >
              Solicitar cotización
            </a>
            <Link
              href="/categoria/soluciones-integrales"
              className="inline-flex items-center justify-center gap-2 border-2 border-white text-white hover:bg-white hover:text-taelco-carbon font-bold px-8 py-4 rounded-lg transition-colors"
            >
              Ver soluciones integrales
            </Link>
          </div>
        </div>
      </section>

      {/* Equipos destacados */}
      <section className="py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center text-center mb-12">
            <span className="inline-block bg-taelco-azul/10 text-taelco-azul text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
              Catálogo
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-taelco-carbon mb-4">
              Equipos <span className="text-taelco-azul">destacados</span>
            </h2>
            <Link
              href="/tienda"
              className="text-taelco-azul font-bold hover:text-taelco-azul-hover transition-colors"
            >
              Ver todo el catálogo →
            </Link>
          </div>

          {destacados && destacados.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {destacados.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Kits — banda oscura */}
      <section className="w-full bg-taelco-carbon py-20 md:py-24 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <span className="inline-block bg-white/10 text-taelco-cian text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-4">
              Soluciones prearmadas
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">
              Kits TAELCO — Soluciones <span className="text-taelco-cian">prearmadas</span>
            </h2>
            <p className="text-slate-300 text-lg">
              Conjuntos completos, probados y listos para instalar: sin riesgo de
              incompatibilidad entre componentes.
            </p>
          </div>

          {kits && kits.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              {kits.map((kit) => (
                <KitCardDark key={kit.id} product={kit} />
              ))}
            </div>
          )}

          <div className="text-center">
            <Link
              href="/categoria/soluciones-integrales"
              className="inline-flex items-center gap-2 text-taelco-cian font-bold hover:text-white transition-colors"
            >
              Ver todos los kits →
            </Link>
          </div>
        </div>
      </section>

      <TrustBar />

      <NewsletterSection />

      <TechnologiesSection />
    </main>
  )
}
