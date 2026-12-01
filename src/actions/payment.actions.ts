"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { getAuthToken } from "@/lib/auth";
import { CACHE_TAGS, REVALIDATE_PATHS } from "@/lib/cache-tags";
import { apiErrorToFormState, errorFormState, formValue, successFormState } from "@/lib/form-state";
import { clearPendingCheckout } from "@/lib/pending-checkout";
import { ROUTES } from "@/lib/routes";
import { toPositiveInt } from "@/lib/utils";
import { confirmOrderPayment } from "@/services/orders.service";
import type { FormState } from "@/types/common";

/**
 * Acciones del flujo de pago.
 *
 * La confirmacion automatica al volver de Stripe la realiza el Route Handler
 * `/api/payment/callback`: a diferencia de un Server Component, puede escribir
 * cookies y revalidar cache. Estas acciones cubren lo que el usuario hace
 * despues (reintentar la consulta de estado o descartar el pago).
 */

/**
 * Re-sincroniza el estado del pago con Stripe (`POST /orders/{id}/confirm-payment`).
 *
 * Es idempotente: la API consulta el PaymentIntent y actualiza la orden. Se
 * usa cuando el pago quedo en `processing` y el webhook aun no ha llegado.
 */
export async function refreshPaymentStatusAction(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const orderId = toPositiveInt(formValue(formData, "orderId"), 0);

  if (orderId === 0) {
    return errorFormState("No pudimos identificar la orden.");
  }

  const token = await getAuthToken();

  if (!token) {
    return errorFormState("Tu sesion expiro. Inicia sesion de nuevo.");
  }

  try {
    const order = await confirmOrderPayment(token, orderId);

    revalidatePath(REVALIDATE_PATHS.orders);
    revalidatePath(REVALIDATE_PATHS.order(orderId));
    revalidatePath(ROUTES.paymentSuccess);

    return successFormState(
      order.status === "paid"
        ? "¡Pago confirmado! Tu orden ya aparece como pagada."
        : "Estado actualizado. El banco aun no confirma el cobro; vuelve a intentarlo en un minuto.",
    );
  } catch (error) {
    return apiErrorToFormState(
      error,
      "No pudimos consultar el estado de tu pago. Intentalo de nuevo.",
    );
  }
}

/**
 * Descarta el intento de pago en curso ("Descartar compra").
 *
 * No anula la orden en la API —el stock ya se reservo y la orden queda
 * registrada como pendiente en el historial—, solo limpia el estado local del
 * checkout para que el usuario pueda empezar de cero.
 */
export async function cancelCheckoutAction(): Promise<void> {
  await clearPendingCheckout();

  // El stock pudo cambiar al crear la orden: se refresca el catalogo cacheado.
  updateTag(CACHE_TAGS.products);
  revalidatePath(REVALIDATE_PATHS.checkout);
  revalidatePath(REVALIDATE_PATHS.orders);

  redirect(ROUTES.orders);
}
