// Marca las visitas que llegan desde Google Ads para que TAELCO reconozca en su WhatsApp las
// conversaciones que vienen de un anuncio. Solo se guarda el indicador, nunca el identificador del clic.

const CLAVE_ORIGEN = 'origen_anuncio'
const VALOR_GOOGLE = 'google'

// Se agrega al final del mensaje precargado de WhatsApp
export const REF_ANUNCIO = ' (Ref: G)'

function esLlegadaDesdeGoogleAds(parametros: URLSearchParams): boolean {
  if (['gclid', 'gbraid', 'wbraid'].some((nombre) => parametros.has(nombre))) return true
  return parametros.get('utm_source') === 'google' && parametros.get('utm_medium') === 'cpc'
}

export function registrarOrigenAnuncio(): void {
  if (!esLlegadaDesdeGoogleAds(new URLSearchParams(window.location.search))) return
  try {
    window.sessionStorage.setItem(CLAVE_ORIGEN, VALOR_GOOGLE)
  } catch {
    // Sin almacenamiento (modo privado, bloqueado): la visita no queda marcada
  }
}

export function vieneDeAnuncio(): boolean {
  try {
    return window.sessionStorage.getItem(CLAVE_ORIGEN) === VALOR_GOOGLE
  } catch {
    return false
  }
}
