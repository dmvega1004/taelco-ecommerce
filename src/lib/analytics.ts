// Google Analytics 4 con consentimiento. gtag.js solo se descarga cuando el visitante acepta las cookies
// de analítica; antes de eso window.gtag no existe y track() no hace nada.
// Nunca se envían nombres, correos ni teléfonos de clientes en los eventos.

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID

// Interruptor oficial de gtag: con true, GA ya cargado deja de enviar cualquier dato
export function desactivarGA(desactivado: boolean): void {
  if (!GA_ID) return
  ;(window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = desactivado
}

// Rutas del panel: nunca cargan ni envían datos a Analytics
const RUTAS_SIN_ANALITICA = ['/admin', '/login', '/auth']

export function esRutaSinAnalitica(ruta: string): boolean {
  return RUTAS_SIN_ANALITICA.some((prefijo) => ruta === prefijo || ruta.startsWith(`${prefijo}/`))
}

type Parametros = Record<string, string | number | boolean | undefined | Record<string, unknown>[]>

export function track(evento: string, parametros?: Parametros): void {
  if (typeof window === 'undefined' || !GA_ID || typeof window.gtag !== 'function') return
  window.gtag('event', evento, parametros)
}

// ── Preferencia de cookies ──

export type Consentimiento = 'aceptado' | 'rechazado'

// Clave nueva desde que el aviso incluye publicidad: la elección guardada con el aviso anterior
// (solo analítica) no vale y el aviso vuelve a mostrarse
const CLAVE_CONSENTIMIENTO = 'taelco-consentimiento-cookies-v2'

// Tipos de consentimiento que cubre el aviso: analítica y publicidad (conversiones de Google Ads)
const TIPOS_CONSENTIMIENTO = ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization'] as const

function consentimientoTodos(estado: 'granted' | 'denied'): Record<string, string> {
  return Object.fromEntries(TIPOS_CONSENTIMIENTO.map((tipo) => [tipo, estado]))
}

export const CONSENTIMIENTO_OTORGADO = consentimientoTodos('granted')

// Respaldo cuando localStorage no está disponible: la elección vale solo mientras la página siga abierta
let consentimientoEnMemoria: Consentimiento | null = null

// Se emiten al guardar una elección y al pedir que el aviso vuelva a mostrarse
export const EVENTO_CONSENTIMIENTO = 'taelco:consentimiento'
export const EVENTO_ABRIR_AVISO = 'taelco:abrir-aviso-cookies'

export function leerConsentimiento(): Consentimiento | null {
  try {
    const valor = window.localStorage.getItem(CLAVE_CONSENTIMIENTO)
    return valor === 'aceptado' || valor === 'rechazado' ? valor : consentimientoEnMemoria
  } catch {
    return consentimientoEnMemoria
  }
}

export function guardarConsentimiento(valor: Consentimiento): void {
  consentimientoEnMemoria = valor
  try {
    window.localStorage.setItem(CLAVE_CONSENTIMIENTO, valor)
  } catch {
    // Sin almacenamiento (modo privado, bloqueado): queda el respaldo en memoria
  }

  if (valor === 'rechazado') revocarAnalitica()
  // Si gtag ya estaba cargado (aceptó, rechazó y volvió a aceptar) se reactiva sin recargar el script
  else window.gtag?.('consent', 'update', CONSENTIMIENTO_OTORGADO)
  window.dispatchEvent(new Event(EVENTO_CONSENTIMIENTO))
}

export function abrirAvisoCookies(): void {
  window.dispatchEvent(new Event(EVENTO_ABRIR_AVISO))
}

// Si el visitante acepta y luego cambia a rechazar: GA deja de enviar datos y de usar cookies,
// y se borran las que ya crearon Analytics (_ga*) y Google Ads (_gcl_*)
function revocarAnalitica(): void {
  window.gtag?.('consent', 'update', consentimientoTodos('denied'))
  desactivarGA(true)

  const dominios = ['', window.location.hostname, `.${window.location.hostname.replace(/^www\./, '')}`]
  document.cookie.split(';').forEach((cookie) => {
    const nombre = cookie.split('=')[0].trim()
    if (nombre !== '_ga' && !nombre.startsWith('_ga_') && !nombre.startsWith('_gcl_')) return
    dominios.forEach((dominio) => {
      document.cookie = `${nombre}=; Max-Age=0; path=/${dominio ? `; domain=${dominio}` : ''}`
    })
  })
}
