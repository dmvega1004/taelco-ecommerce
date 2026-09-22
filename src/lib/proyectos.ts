// Tabla `projects`, verificada contra docs/sql/12-proyectos.sql.

export type WorkType = 'instalacion' | 'mantenimiento' | 'fabricacion' | 'adecuacion' | 'reparacion'
export type Sector = 'conjunto_residencial' | 'industria' | 'comercio' | 'institucion'

export type Project = {
  id: string
  created_at: string
  updated_at: string
  slug: string
  title: string
  work_type: WorkType
  sector: Sector | null
  city: string | null
  completed_at: string | null
  client_name: string | null
  show_client_name: boolean
  problem: string | null
  solution: string | null
  equipment: string | null
  brands: string[]
  cover_url: string | null
  before_url: string | null
  gallery_urls: string[]
  featured: boolean
  sort_order: number
  active: boolean
}

export const TIPOS_TRABAJO: Record<WorkType, { label: string; description?: string }> = {
  instalacion: { label: 'Instalación' },
  mantenimiento: { label: 'Mantenimiento' },
  fabricacion: { label: 'Fabricación' },
  adecuacion: { label: 'Adecuación' },
  reparacion: {
    label: 'Reparación correctiva',
    description: 'Intervención sobre equipos o estructuras dañadas para devolverlas a operación.',
  },
}

export const SECTORES: Record<Sector, string> = {
  conjunto_residencial: 'Conjunto residencial',
  industria: 'Industria',
  comercio: 'Comercio',
  institucion: 'Institución',
}

const MAPA_TILDES: Record<string, string> = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n',
}

// "Automatización de acceso — Conjunto Floridablanca" → "automatizacion-de-acceso-conjunto-floridablanca"
export function generarSlug(titulo: string): string {
  return titulo
    .trim()
    .toLowerCase()
    .replace(/[áéíóúüñ]/g, (letra) => MAPA_TILDES[letra] ?? letra)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// El cliente solo se nombra si autorizó publicarlo. Si no, se describe el trabajo
// por su sector y municipio: "Conjunto residencial en Floridablanca".
export function nombreCliente(project: Pick<Project, 'client_name' | 'show_client_name' | 'sector' | 'city'>): string {
  if (project.show_client_name && project.client_name) return project.client_name

  const sectorLabel = project.sector ? SECTORES[project.sector] : 'Cliente'
  return project.city ? `${sectorLabel} en ${project.city}` : sectorLabel
}
