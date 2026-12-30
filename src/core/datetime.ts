/**
 * Formateo de fechas en español (es-CO).
 *
 * Regla del plan (§5.9): las fechas se guardan en UTC y se muestran
 * agrupadas por hora local — `Intl` convierte automáticamente usando
 * la zona horaria del dispositivo.
 */

const dateTimeFormatter = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
});

/**
 * Convierte una fecha ISO almacenada (UTC) a texto legible en hora local.
 * Ejemplo: "2026-12-30T19:35:54.722Z" → "30/12/2026, 2:35 p. m."
 */
export function formatDateTime(isoUtc: string): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) {
    return isoUtc;
  }
  return dateTimeFormatter.format(date);
}

/** Igual que `formatDateTime` pero solo la fecha. */
export function formatDate(isoUtc: string): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) {
    return isoUtc;
  }
  return dateFormatter.format(date);
}
