import type { ApiErrorResponseDto } from "@/types/api";
import type { FieldErrors } from "@/types/common";

/**
 * Error de dominio para cualquier fallo de la API REST.
 * Conserva el status HTTP y los errores de validacion de Laravel para que la
 * capa de UI pueda decidir que mostrar sin inspeccionar `Response`.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors | undefined;
  readonly endpoint: string;

  constructor(params: {
    message: string;
    status: number;
    endpoint: string;
    fieldErrors?: FieldErrors;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.endpoint = params.endpoint;
    this.fieldErrors = params.fieldErrors;
  }

  /** 0 = la peticion no llego a completarse (red caida, timeout, DNS). */
  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidationError(): boolean {
    return this.status === 422;
  }

  /** 502/503/504: la API no pudo hablar con un tercero (Stripe, por ejemplo). */
  get isUpstreamError(): boolean {
    return [502, 503, 504].includes(this.status);
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * `redirect()` y `notFound()` de Next.js funcionan lanzando excepciones de
 * control interno. Cualquier `try/catch` que envuelva una Server Action debe
 * re-lanzarlas en lugar de tratarlas como fallos.
 */
export function isNextControlFlowError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest: unknown }).digest === "string" &&
    ((error as { digest: string }).digest.startsWith("NEXT_REDIRECT") ||
      (error as { digest: string }).digest === "NEXT_NOT_FOUND")
  );
}

/** Extrae `errors` de un cuerpo de error de Laravel de forma segura. */
export function extractFieldErrors(
  body: ApiErrorResponseDto | null,
): FieldErrors | undefined {
  if (!body?.errors || typeof body.errors !== "object") return undefined;

  const result: FieldErrors = {};

  for (const [field, messages] of Object.entries(body.errors)) {
    if (Array.isArray(messages)) {
      result[field] = messages.filter(
        (message): message is string => typeof message === "string",
      );
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

/**
 * Traduce cualquier excepcion a un mensaje corto, en espanol y sin filtrar
 * detalles tecnicos al usuario final.
 */
export function toUserMessage(
  error: unknown,
  fallback = "Algo no salio bien. Intentalo de nuevo en unos segundos.",
): string {
  if (!isApiError(error)) return fallback;

  if (error.isNetworkError) {
    return "No pudimos conectar con el servidor. Revisa tu conexion e intentalo de nuevo.";
  }

  if (error.isUnauthorized) {
    return "Tu sesion expiro. Inicia sesion de nuevo para continuar.";
  }

  if (error.isForbidden) {
    return "No tienes permiso para realizar esta accion.";
  }

  if (error.isNotFound) {
    return "No encontramos el recurso solicitado.";
  }

  if (error.isValidationError) {
    return error.message || "Revisa los datos ingresados.";
  }

  if (error.isUpstreamError) {
    return "El servicio de pagos no esta disponible en este momento. Intentalo mas tarde.";
  }

  if (error.status >= 500) {
    return "El servidor tuvo un problema. Intentalo de nuevo en unos minutos.";
  }

  return error.message || fallback;
}
