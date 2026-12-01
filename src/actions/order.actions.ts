"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { getAuthToken } from "@/lib/auth";
import { CACHE_TAGS, REVALIDATE_PATHS } from "@/lib/cache-tags";
import { isApiError } from "@/lib/errors";
import {
  apiErrorToFormState,
  errorFormState,
  formValue,
} from "@/lib/form-state";
import { setPendingCheckout } from "@/lib/pending-checkout";
import { CALLBACK_URL_PARAM, ROUTES } from "@/lib/routes";
import {
  collectFieldErrors,
  createOrderSchema,
  firstFieldErrorMessage,
} from "@/lib/validation";
import { createOrder } from "@/services/orders.service";
import type { FormState } from "@/types/common";

/**
 * Creacion de la orden de compra.
 *
 * Responsabilidades (segun requisito):
 *   1. Enviar el carrito a la API (`POST /orders`).
 *   2. Crear la orden + PaymentIntent.
 *   3. Manejar errores con mensajes amigables (stock, sesion, Stripe caido).
 *   4. Invalidar la cache: etiqueta del catalogo (la API descuenta stock al
 *      crear la orden) y `revalidatePath` del historial.
 *   5. Redirigir a /checkout.
 *
 * El carrito viaja como JSON en un campo oculto del formulario: asi la accion
 * se integra con `useActionState` y no depende de estado global.
 */
export async function createOrderAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const rawItems = formValue(formData, "items");

  if (!rawItems) {
    return errorFormState("Tu carrito esta vacio.");
  }

  let decoded: unknown;

  try {
    decoded = JSON.parse(rawItems);
  } catch {
    return errorFormState(
      "No pudimos leer tu carrito. Recarga la pagina e intentalo de nuevo.",
    );
  }

  const parsed = createOrderSchema.safeParse({ items: decoded });

  if (!parsed.success) {
    const fieldErrors = collectFieldErrors(parsed.error);

    return errorFormState(
      firstFieldErrorMessage(
        fieldErrors,
        "Hay un problema con los productos de tu carrito.",
      ),
      fieldErrors,
    );
  }

  const token = await getAuthToken();

  if (!token) {
    // Caso borde: la cookie expiro entre la carga de /cart y el envio.
    redirect(
      `${ROUTES.login}?${CALLBACK_URL_PARAM}=${encodeURIComponent(ROUTES.cart)}`,
    );
  }

  let orderId: number;
  let clientSecret: string | null;

  try {
    const draft = await createOrder(token, parsed.data.items);
    orderId = draft.order.id;
    clientSecret = draft.clientSecret;
  } catch (error) {
    if (isApiError(error)) {
      // 422 con `items`: la API detecto stock insuficiente.
      const stockMessage = error.fieldErrors?.items?.[0];

      if (error.isValidationError && stockMessage) {
        return errorFormState(
          "Uno de los productos ya no tiene stock suficiente. Ajusta las cantidades de tu carrito.",
          error.fieldErrors,
        );
      }

      // 502: la orden se creo pero Stripe no respondio.
      if (error.isUpstreamError) {
        return errorFormState(
          "Tu orden se registro, pero el servicio de pagos no esta disponible. Revisa tu historial en unos minutos antes de reintentar.",
        );
      }
    }

    return apiErrorToFormState(
      error,
      "No pudimos crear tu orden. Intentalo de nuevo.",
    );
  }

  // El `client_secret` solo lo devuelve POST /orders: se preserva en una
  // cookie HttpOnly para que /checkout pueda cobrar tras la redireccion.
  await setPendingCheckout({ orderId, clientSecret });

  // La API descuenta stock dentro de la transaccion -> el catalogo cacheado
  // quedo obsoleto.
  //
  // Next.js 16: dentro de una Server Action se usa `updateTag()`, que expira
  // la etiqueta de inmediato y garantiza "read-your-own-writes" (el usuario ve
  // el stock ya descontado). `revalidateTag(tag, profile)` es la variante para
  // Route Handlers, donde no hace falta esa garantia.
  updateTag(CACHE_TAGS.products);
  revalidatePath(REVALIDATE_PATHS.products);
  revalidatePath(REVALIDATE_PATHS.orders);
  revalidatePath(REVALIDATE_PATHS.checkout);

  redirect(ROUTES.checkout);
}
