export function formatCOP(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(value);
}

// Fechas del panel admin: siempre en español y con la zona horaria de Colombia,
// sin importar dónde corra el servidor (Vercel usa UTC).
export function formatFecha(value: string | Date): string {
  const fecha = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(fecha);
}

// Fechas sin hora (columnas DATE, como projects.completed_at): "2025-12-30" se
// interpretaría como medianoche UTC y en Colombia (UTC-5) quedaría en el día 29.
// Se formatea en UTC para mostrar exactamente el día guardado: "30 de dic de 2025".
export function formatDateOnly(fecha: string): string {
  const [anio, mes, dia] = fecha.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(Date.UTC(anio, mes - 1, dia)));
}

// Primer día del mes actual en Colombia (UTC-5 todo el año, sin horario de verano),
// como ISO string listo para comparar contra created_at en una consulta.
export function inicioMesBogota(): string {
  const OFFSET_BOGOTA_MS = 5 * 60 * 60 * 1000;
  const ahoraBogota = new Date(Date.now() - OFFSET_BOGOTA_MS);
  const inicioBogota = Date.UTC(ahoraBogota.getUTCFullYear(), ahoraBogota.getUTCMonth(), 1, 0, 0, 0);
  return new Date(inicioBogota + OFFSET_BOGOTA_MS).toISOString();
}

export function formatFechaHora(value: string | Date): string {
  const fecha = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fecha);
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
