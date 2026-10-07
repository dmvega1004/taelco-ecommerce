// Buscador del sitio: única implementación para el desplegable (SearchBar) y la página /busqueda.
// La consulta se convierte en raíces sin tildes ("motores corredizos" → motor, corred) y un resultado
// coincide si contiene TODAS las raíces, en cualquier orden y campo. Servicios se buscan en memoria;
// productos y proyectos con las funciones de docs/sql/15-busqueda.sql.

import { supabase } from '@/lib/supabase'
import { SERVICIOS, type Servicio } from '@/lib/servicios'
import type { Project } from '@/lib/proyectos'
import type { Product } from '@/types/product'

export const MIN_CARACTERES = 2

const PALABRAS_VACIAS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'para', 'por', 'con', 'en', 'y', 'un', 'una', 'a'])

const LARGO_RAIZ = 6

// Sinónimos editables: cada palabra también encuentra las de su lista. Escribirlos como se dicen;
// se normalizan a raíces al cargar.
export const SINONIMOS: Record<string, string[]> = {
  talanquera: ['barrera'],
  barrera: ['talanquera'],
  bomba: ['motobomba'],
  motobomba: ['bomba'],
  arreglo: ['reparación'],
  daño: ['reparación'],
  falla: ['reparación'],
  portón: ['puerta'],
  puerta: ['portón'],
  alarma: ['incendio'],
  incendio: ['alarma'],
}

// Minúsculas, sin tildes ni diéresis y sin signos: "¡Biometría!" → "biometria"
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Raíz de una palabra ya normalizada: sin plural (en palabras de más de 4 letras) y recortada
function raiz(palabra: string): string {
  let base = palabra
  if (base.length > 4) {
    if (base.endsWith('es')) base = base.slice(0, -2)
    else if (base.endsWith('s')) base = base.slice(0, -1)
  }
  return base.slice(0, LARGO_RAIZ)
}

// "motores corredizos" → [motor, corred]; "biometría" → [biomet]
export function terminos(consulta: string): string[] {
  const raices = normalizar(consulta)
    .split(' ')
    .filter((palabra) => palabra && !PALABRAS_VACIAS.has(palabra))
    .map(raiz)
  return [...new Set(raices)]
}

const SINONIMOS_RAIZ: Record<string, string[]> = Object.fromEntries(
  Object.entries(SINONIMOS).map(([palabra, lista]) => [raiz(normalizar(palabra)), lista.map((s) => raiz(normalizar(s)))])
)

// Cada raíz con sus sinónimos: [[talanq, barrer], [electr]]. Basta una alternativa por grupo.
export function gruposDeBusqueda(consulta: string): string[][] {
  return terminos(consulta).map((r) => [...new Set([r, ...(SINONIMOS_RAIZ[r] ?? [])])])
}

// `texto` ya normalizado
export function coincide(texto: string, grupos: string[][]): boolean {
  return grupos.length > 0 && grupos.every((grupo) => grupo.some((r) => texto.includes(r)))
}

// ── Servicios (en memoria) ──

function textoServicio(servicio: Servicio): string {
  const partes: string[] = [servicio.nombre, servicio.nombreCorto, servicio.resumen, ...servicio.palabrasClave]
  for (const seccion of servicio.secciones) {
    if ('titulo' in seccion) partes.push(seccion.titulo)
    if (seccion.tipo === 'lista' || seccion.tipo === 'etiquetas') partes.push(...seccion.items)
    if (seccion.tipo === 'partes') partes.push(...seccion.items.flatMap((item) => [item.titulo, item.texto]))
    if (seccion.tipo === 'pasos') partes.push(...seccion.pasos)
  }
  return normalizar(partes.join(' '))
}

const INDICE_SERVICIOS = SERVICIOS.map((servicio) => ({
  servicio,
  principal: normalizar([servicio.nombre, servicio.nombreCorto, ...servicio.palabrasClave].join(' ')),
  completo: textoServicio(servicio),
}))

// Primero los que coinciden en el nombre o sus palabras clave
export function buscarServicios(grupos: string[][]): Servicio[] {
  return INDICE_SERVICIOS.filter((item) => coincide(item.completo, grupos))
    .sort((a, b) => Number(coincide(b.principal, grupos)) - Number(coincide(a.principal, grupos)))
    .map((item) => item.servicio)
}

// ── Productos y proyectos (Supabase, migración 15) ──

// Cada grupo viaja como "raiz|sinonimo"
function raicesRpc(grupos: string[][]): string[] {
  return grupos.map((grupo) => grupo.join('|'))
}

export async function buscarProductos(grupos: string[][], limite?: number): Promise<Product[]> {
  const { data, error } = await supabase
    .rpc('buscar_productos', { raices: raicesRpc(grupos), limite: limite ?? null })
  if (error) console.error('[Supabase]', `buscar_productos ${JSON.stringify(grupos)}`, error)
  return !error && data ? (data as Product[]) : []
}

export async function buscarProyectos(grupos: string[][], limite?: number): Promise<Project[]> {
  const { data, error } = await supabase
    .rpc('buscar_proyectos', { raices: raicesRpc(grupos), limite: limite ?? null })
  if (error) console.error('[Supabase]', `buscar_proyectos ${JSON.stringify(grupos)}`, error)
  return !error && data ? (data as Project[]) : []
}

export type ResultadosBusqueda = {
  termino: string // normalizado, para analítica
  servicios: Servicio[]
  productos: Product[]
  proyectos: Project[]
}

export type LimitesBusqueda = { servicios?: number; productos?: number; proyectos?: number }

export async function buscar(consulta: string, limites: LimitesBusqueda = {}): Promise<ResultadosBusqueda> {
  const termino = normalizar(consulta)
  const grupos = gruposDeBusqueda(consulta)
  if (termino.length < MIN_CARACTERES || grupos.length === 0) {
    return { termino, servicios: [], productos: [], proyectos: [] }
  }

  const [productos, proyectos] = await Promise.all([
    buscarProductos(grupos, limites.productos),
    buscarProyectos(grupos, limites.proyectos),
  ])
  const servicios = buscarServicios(grupos).slice(0, limites.servicios)

  return { termino, servicios, productos, proyectos }
}

export function mensajeSinResultados(consulta: string): string {
  return `Hola, busqué «${consulta}» en la página y no lo encontré`
}
