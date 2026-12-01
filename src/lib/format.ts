/**
 * Formateo de dinero y fechas.
 *
 * Se fijan locale y `timeZone` de forma explicita para que el servidor y el
 * cliente produzcan EXACTAMENTE la misma cadena y no haya errores de
 * hidratacion (ni saltos de layout por texto que cambia tras hidratar).
 */

/** La API opera en USD (`orders.currency` por defecto `usd`). */
const MONEY_LOCALE = "en-US";
const DATE_LOCALE = "es-MX";
const TIME_ZONE = "UTC";

const currencyFormatters = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(currency: string): Intl.NumberFormat {
  const code = currency.toUpperCase();
  let formatter = currencyFormatters.get(code);

  if (!formatter) {
    formatter = new Intl.NumberFormat(MONEY_LOCALE, {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    currencyFormatters.set(code, formatter);
  }

  return formatter;
}

export function formatCurrency(value: number, currency = "usd"): string {
  try {
    return getCurrencyFormatter(currency).format(value);
  } catch {
    // Divisa desconocida: no se rompe la pagina por un dato inesperado.
    return `${value.toFixed(2)} ${currency.toUpperCase()}`;
  }
}

const dateFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? "—" : dateTimeFormatter.format(date);
}

/** Numero de orden legible: `ORD-000123`. */
export function formatOrderReference(orderId: number): string {
  return `ORD-${String(orderId).padStart(6, "0")}`;
}

/** Atributo `datetime` valido para `<time>` (SEO/accesibilidad). */
export function toDateTimeAttribute(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}
