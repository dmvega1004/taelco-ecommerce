// URL pública del sitio, sin barra final. Base de metadataBase, sitemap y robots.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')
