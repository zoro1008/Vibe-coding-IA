/** Utilidades puras y sin dependencias. */

/** Concatena clases condicionales (alternativa minima a `clsx`). */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Convierte a numero los decimales que Laravel serializa como string
 * (`decimal:2` -> `"24.99"`). Devuelve `0` ante cualquier valor invalido para
 * que un dato corrupto no propague `NaN` hasta la UI.
 */
export function parseDecimal(value: string | number | null | undefined): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value !== "string") return 0;

  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Redondeo monetario a 2 decimales evitando errores de coma flotante. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Convierte a entero positivo seguro (para `page`, `quantity`, etc.). */
export function toPositiveInt(
  value: string | number | null | undefined,
  fallback: number,
): number {
  const parsed =
    typeof value === "number" ? value : Number.parseInt(value ?? "", 10);

  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

/** Recorta un texto para `description`/Open Graph sin cortar a mitad de palabra. */
export function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;

  const slice = value.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");

  return `${(lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice).trimEnd()}...`;
}

/** Devuelve el primer valor de un `searchParam` que puede llegar repetido. */
export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}
