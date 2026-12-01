/** Tipos transversales compartidos por services, actions y componentes. */

/** Coleccion paginada normalizada (independiente del formato de Laravel). */
export interface Paginated<T> {
  items: T[];
  page: number;
  perPage: number;
  lastPage: number;
  total: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

/** Errores de validacion por campo, compatibles con Laravel y Zod. */
export type FieldErrors = Record<string, string[]>;

/**
 * Estado devuelto por las Server Actions usadas con `useActionState`.
 * Discriminado por `status` para que el cliente no tenga que adivinar.
 */
export type FormState<TData = undefined> =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: FieldErrors }
  | { status: "success"; message: string; data?: TData };

export const IDLE_FORM_STATE: FormState<never> = { status: "idle" };

/** Resultado de una Server Action que no viene de un `<form>`. */
export type ActionResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; message: string; fieldErrors?: FieldErrors };
