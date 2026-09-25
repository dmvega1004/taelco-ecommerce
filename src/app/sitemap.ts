import type { MetadataRoute } from 'next'
import { supabase } from '@/lib/supabase'
import { CATEGORIAS } from '@/lib/categorias'
import { MARCAS } from '@/lib/marcas'
import { SITE_URL } from '@/lib/site'
import { SERVICIOS } from '@/lib/servicios'

// Sin esto el sitemap se congela en el build y los productos nuevos no aparecen
export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rutasEstaticas: MetadataRoute.Sitemap = [
    '/',
    '/tienda',
    '/servicios',
    '/contacto',
    '/nosotros',
    '/marcas',
    '/proyectos',
  ].map(
    (ruta) => ({
      url: `${SITE_URL}${ruta === '/' ? '' : ruta}`,
      changeFrequency: 'weekly',
      priority: ruta === '/' ? 1 : 0.8,
    })
  )

  // /servicios ya está en las rutas estáticas; aquí van las seis páginas de servicio
  const rutasServicio: MetadataRoute.Sitemap = SERVICIOS.map((servicio) => ({
    url: `${SITE_URL}/servicios/${servicio.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const rutasMarca: MetadataRoute.Sitemap = MARCAS.map((marca) => ({
    url: `${SITE_URL}/marcas/${marca.slug}`,
    changeFrequency: 'weekly',
    priority: 0.6,
  }))

  const rutasLegales: MetadataRoute.Sitemap = ['/garantias', '/envios-devoluciones', '/privacidad'].map((ruta) => ({
    url: `${SITE_URL}${ruta}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }))

  const rutasCategoria: MetadataRoute.Sitemap = CATEGORIAS.flatMap((categoria) => [
    {
      url: `${SITE_URL}/categoria/${categoria.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    },
    ...categoria.subcategorias.map((sub) => ({
      url: `${SITE_URL}/categoria/${categoria.slug}/${sub.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ])

  const { data: productos, error } = await supabase
    .from('products')
    .select('id, updated_at')
    .eq('active', true)
    .returns<{ id: string; updated_at: string }[]>()

  if (error) console.error('[Supabase]', 'sitemap products.select', error)

  const rutasProducto: MetadataRoute.Sitemap = (productos ?? []).map((producto) => ({
    url: `${SITE_URL}/productos/${producto.id}`,
    lastModified: new Date(producto.updated_at),
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  const { data: proyectos, error: errorProyectos } = await supabase
    .from('projects')
    .select('slug, updated_at')
    .eq('active', true)
    .returns<{ slug: string; updated_at: string }[]>()

  if (errorProyectos) console.error('[Supabase]', 'sitemap projects.select', errorProyectos)

  const rutasProyecto: MetadataRoute.Sitemap = (proyectos ?? []).map((proyecto) => ({
    url: `${SITE_URL}/proyectos/${proyecto.slug}`,
    lastModified: new Date(proyecto.updated_at),
    changeFrequency: 'weekly',
    priority: 0.6,
  }))

  return [...rutasEstaticas, ...rutasServicio, ...rutasMarca, ...rutasLegales, ...rutasCategoria, ...rutasProducto, ...rutasProyecto]
}
