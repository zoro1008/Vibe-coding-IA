import { publicEnv, serverEnv } from "@/lib/env";
import { ApiError, extractFieldErrors } from "@/lib/errors";
import type { ApiErrorResponseDto } from "@/types/api";

/**
 * Cliente HTTP unico de la aplicacion (fetch nativo de Next.js).
 *
 * Responsabilidades (y solo estas):
 *   1. Construir la URL contra `NEXT_PUBLIC_API_URL`.
 *   2. Añadir cabeceras y el `Authorization: Bearer` cuando hay token.
 *   3. Aplicar la politica de cache/revalidacion de Next.js.
 *   4. Normalizar cualquier fallo a `ApiError` (nunca devuelve `any`).
 *
 * Reglas de cache (IMPORTANTE):
 *   - Peticiones CON token  -> `cache: "no-store"` SIEMPRE. El Data Cache de
 *     Next.js es compartido entre usuarios; cachear `/me` u `/orders` filtraria
 *     datos entre cuentas. La regla se fuerza aqui, no en cada llamada, para
 *     que sea imposible saltarsela por descuido.
 *   - Peticiones PUBLICAS   -> `next: { revalidate, tags }` para ISR +
 *     invalidacion selectiva con `revalidateTag()`.
 */

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiCacheOptions {
  /** Etiquetas para `revalidateTag()`. Solo datos publicos. */
  tags?: readonly string[];
  /** Segundos de ISR. `false` = cachear indefinidamente hasta invalidar. */
  revalidate?: number | false;
}

export interface ApiRequestOptions {
  method?: HttpMethod;
  /** Cuerpo JSON; se serializa automaticamente. */
  body?: unknown;
  /** Token de Sanctum. Su presencia desactiva el cacheo compartido. */
  token?: string | null;
  /** Politica de cache para endpoints publicos. */
  cache?: ApiCacheOptions;
  /** Cabeceras extra puntuales. */
  headers?: Record<string, string>;
}

export type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

/** Serializa parametros de consulta omitiendo vacios. */
export function buildQueryString(params: QueryParams): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

function buildUrl(path: string): string {
  return `${publicEnv.apiUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    // La API responde JSON en /api/*; un cuerpo no-JSON es un error de
    // infraestructura (proxy, pagina de error de Apache, etc.).
    return { message: text.slice(0, 200) } satisfies ApiErrorResponseDto;
  }
}

function asErrorDto(body: unknown): ApiErrorResponseDto | null {
  if (typeof body !== "object" || body === null) return null;
  return body as ApiErrorResponseDto;
}

/**
 * Ejecuta una peticion contra la API y devuelve el cuerpo tipado como `T`.
 * Lanza `ApiError` en cualquier respuesta no 2xx o fallo de red/timeout.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", body, token, cache, headers = {} } = options;
  const url = buildUrl(path);

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const isPrivate = Boolean(token);
  const isMutation = method !== "GET";

  const init: RequestInit & {
    next?: { revalidate?: number | false; tags?: string[] };
  } = {
    method,
    headers: requestHeaders,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(serverEnv.apiTimeoutMs),
  };

  if (isPrivate || isMutation) {
    init.cache = "no-store";
  } else {
    init.next = {
      revalidate: cache?.revalidate ?? serverEnv.catalogRevalidateSeconds,
      ...(cache?.tags ? { tags: [...cache.tags] } : {}),
    };
  }

  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "TimeoutError";

    throw new ApiError({
      message: isTimeout
        ? `La API tardo mas de ${serverEnv.apiTimeoutMs} ms en responder.`
        : "No fue posible conectar con la API.",
      status: 0,
      endpoint: `${method} ${path}`,
    });
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const errorBody = asErrorDto(payload);

    throw new ApiError({
      message: errorBody?.message ?? `Error HTTP ${response.status}.`,
      status: response.status,
      endpoint: `${method} ${path}`,
      ...(extractFieldErrors(errorBody)
        ? { fieldErrors: extractFieldErrors(errorBody) }
        : {}),
    });
  }

  return payload as T;
}
