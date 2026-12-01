/**
 * Acceso centralizado y tipado a las variables de entorno.
 *
 * - `publicEnv`: valores con prefijo `NEXT_PUBLIC_`. Se leen de forma ESTATICA
 *   (`process.env.NEXT_PUBLIC_X`) porque Next.js solo sustituye accesos
 *   literales al compilar el bundle del cliente.
 * - `serverEnv`: configuracion que nunca debe salir del servidor.
 *
 * Ningun otro modulo lee `process.env` directamente (DRY + un unico punto de
 * validacion).
 */

function requiredInProduction(key: string, value: string | undefined): void {
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(
      `[env] La variable ${key} es obligatoria en produccion. Revisa tu .env (ver .env.example).`,
    );
  }
}

function toInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function toBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === "") return fallback;
  return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
}

function stripTrailingSlash(value: string): string {
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const rawStripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY;

requiredInProduction("NEXT_PUBLIC_API_URL", rawApiUrl);
requiredInProduction("NEXT_PUBLIC_SITE_URL", rawSiteUrl);

export const publicEnv = {
  /** URL base de la API incluyendo `/api`, sin barra final. */
  apiUrl: stripTrailingSlash(rawApiUrl ?? "http://localhost:8000/api"),
  /** URL publica del frontend, sin barra final. */
  siteUrl: stripTrailingSlash(rawSiteUrl ?? "http://localhost:3000"),
  /** Clave publicable de Stripe; cadena vacia si no esta configurada. */
  stripePublicKey: rawStripeKey ?? "",
  /**
   * 8 por pagina: con el catalogo sembrado (27 productos activos) el listado
   * reparte 8 + 8 + 8 + 3 y la paginacion se puede probar con cuatro paginas
   * de productos distintos.
   */
  productsPerPage: toInt(process.env.NEXT_PUBLIC_PRODUCTS_PER_PAGE, 8),
} as const;

export const serverEnv = {
  apiTimeoutMs: toInt(process.env.API_TIMEOUT_MS, 10_000),
  authCookieName: process.env.AUTH_COOKIE_NAME?.trim() || "access_token",
  /** 7 dias por defecto. */
  authCookieMaxAge: toInt(process.env.AUTH_COOKIE_MAX_AGE, 60 * 60 * 24 * 7),
  authCookieSecure: toBool(
    process.env.AUTH_COOKIE_SECURE,
    process.env.NODE_ENV === "production",
  ),
  catalogRevalidateSeconds: toInt(process.env.CATALOG_REVALIDATE_SECONDS, 300),
} as const;

/** `true` cuando Stripe esta configurado y el pago puede iniciarse. */
export const isStripeConfigured = publicEnv.stripePublicKey.startsWith("pk_");
