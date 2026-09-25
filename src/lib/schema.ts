// Constructores de datos estructurados Schema.org (JSON-LD). Se renderizan con <JsonLd />.
import { CONTACTO } from '@/lib/contacto'
import { SITE_URL } from '@/lib/site'
import type { Product, ProductVariant } from '@/types/product'

type JsonLdObject = Record<string, unknown>

// Identificador del negocio: el Product lo referencia como vendedor
export const NEGOCIO_ID = `${SITE_URL}/#negocio`

// Las imágenes de Supabase ya son absolutas; las de /public se completan con el dominio
export function absoluteUrl(url: string): string {
  return /^https?:\/\//.test(url) ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export function localBusinessSchema(): JsonLdObject {
  const logo = absoluteUrl('/logo-taelco.png')

  return {
    '@context': 'https://schema.org',
    // Negocio con zona de servicio: instala y mantiene en el sitio del cliente, sin local al público
    '@type': 'HomeAndConstructionBusiness',
    '@id': NEGOCIO_ID,
    name: CONTACTO.nombre,
    alternateName: CONTACTO.nombreAlterno,
    description: CONTACTO.descripcion,
    url: SITE_URL,
    logo,
    image: logo,
    telephone: CONTACTO.telefono,
    email: CONTACTO.correo,
    address: {
      '@type': 'PostalAddress',
      addressLocality: CONTACTO.municipio,
      addressRegion: CONTACTO.departamento,
      addressCountry: CONTACTO.paisCodigo,
    },
    areaServed: [
      ...CONTACTO.areaServida.map((name) => ({ '@type': 'City', name })),
      { '@type': 'Country', name: CONTACTO.pais },
    ],
    sameAs: [CONTACTO.facebook, CONTACTO.instagram],
    openingHoursSpecification: CONTACTO.horario.map((franja) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: franja.dias,
      opens: franja.abre,
      closes: franja.cierra,
    })),
    knowsAbout: CONTACTO.especialidades,
  }
}

export function websiteSchema(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: CONTACTO.nombre,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/busqueda?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

const disponibilidad = (stock: number) =>
  stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'

const vendedor = { '@type': 'Organization', '@id': NEGOCIO_ID, name: CONTACTO.nombre }

// Política de devoluciones publicada en /envios-devoluciones; si cambia, se ajusta solo aquí
function politicaDevolucion(): JsonLdObject {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'CO',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 5,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
    merchantReturnLink: `${SITE_URL}/envios-devoluciones`,
  }
}

function productOffers(product: Product, variants: ProductVariant[], url: string): JsonLdObject | undefined {
  // Los productos bajo cotización no tienen precio publicable
  if (product.quote_only) return undefined

  if (variants.length > 0) {
    const precios = variants.map((variant) => variant.price)
    const devolucion = politicaDevolucion()
    return {
      '@type': 'AggregateOffer',
      priceCurrency: 'COP',
      lowPrice: Math.min(...precios),
      highPrice: Math.max(...precios),
      offerCount: variants.length,
      availability: disponibilidad(Math.max(...variants.map((variant) => variant.stock))),
      url,
      seller: vendedor,
      hasMerchantReturnPolicy: devolucion,
      offers: variants.map((variant) => ({
        '@type': 'Offer',
        name: variant.name,
        sku: variant.sku || undefined,
        price: variant.price,
        priceCurrency: 'COP',
        availability: disponibilidad(variant.stock),
        url,
        seller: vendedor,
        hasMerchantReturnPolicy: devolucion,
      })),
    }
  }

  return {
    '@type': 'Offer',
    price: product.price,
    priceCurrency: 'COP',
    availability: disponibilidad(product.stock),
    url,
    seller: vendedor,
    hasMerchantReturnPolicy: politicaDevolucion(),
  }
}

export function productSchema(product: Product, variants: ProductVariant[]): JsonLdObject {
  const url = `${SITE_URL}/productos/${product.id}`
  const images = [product.image_url, ...(product.gallery_urls ?? [])]
    .filter((image): image is string => Boolean(image))
    .map(absoluteUrl)
  // Un producto sin variantes no tiene SKU propio; con una sola variante, esa es su referencia
  const sku = variants.length === 1 ? variants[0].sku : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.short_description || product.description || undefined,
    image: images.length > 0 ? images : undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    sku: sku || undefined,
    url,
    offers: productOffers(product, variants, url),
  }
}

export type MigaDePan = { nombre: string; ruta: string }

export function breadcrumbSchema(migas: MigaDePan[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: migas.map((miga, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: miga.nombre,
      item: absoluteUrl(miga.ruta),
    })),
  }
}

// Servicio prestado por el negocio en su zona. Sin precios ni calificaciones: el sitio no los publica.
export function serviceSchema(
  servicio: { slug: string; nombre: string; metaDescripcion: string },
  imagenUrl?: string
): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: servicio.nombre,
    description: servicio.metaDescripcion,
    serviceType: servicio.nombre,
    url: `${SITE_URL}/servicios/${servicio.slug}`,
    image: imagenUrl,
    provider: { '@id': NEGOCIO_ID },
    areaServed: CONTACTO.areaServida.map((name) => ({ '@type': 'City', name })),
  }
}

export function serviceListSchema(servicios: { slug: string; nombre: string }[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: servicios.map((servicio, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: servicio.nombre,
      url: `${SITE_URL}/servicios/${servicio.slug}`,
    })),
  }
}
