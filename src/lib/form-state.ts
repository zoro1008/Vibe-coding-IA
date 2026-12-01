import { isApiError, toUserMessage } from "@/lib/errors";
import type { FormState } from "@/types/common";

/**
 * Puente entre los errores del dominio y el estado que consume
 * `useActionState` en los formularios. Centralizarlo evita repetir el mismo
 * `try/catch` en cada Server Action (DRY).
 */
export function errorFormState(
  message: string,
  fieldErrors?: Record<string, string[]>,
): FormState<never> {
  return fieldErrors
    ? { status: "error", message, fieldErrors }
    : { status: "error", message };
}

export function successFormState<TData>(
  message: string,
  data?: TData,
): FormState<TData> {
  return data === undefined
    ? { status: "success", message }
    : { status: "success", message, data };
}

/**
 * Traduce un `ApiError` a `FormState`, preservando los errores por campo que
 * devuelve Laravel (422) para poder pintarlos junto a cada input.
 */
export function apiErrorToFormState(
  error: unknown,
  fallbackMessage?: string,
): FormState<never> {
  const message = toUserMessage(error, fallbackMessage);

  if (isApiError(error) && error.fieldErrors) {
    return errorFormState(message, error.fieldErrors);
  }

  return errorFormState(message);
}

/** Lee un campo de `FormData` como string (o `undefined` si viene vacio). */
export function formValue(
  formData: FormData,
  key: string,
): string | undefined {
  const value = formData.get(key);

  if (typeof value !== "string") return undefined;

  return value.length > 0 ? value : undefined;
}
