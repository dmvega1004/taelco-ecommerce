import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Rutas sin valor de indexación
      disallow: ['/carrito', '/checkout', '/busqueda'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
