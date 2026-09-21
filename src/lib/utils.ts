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
