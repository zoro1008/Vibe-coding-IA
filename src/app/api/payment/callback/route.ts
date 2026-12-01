import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { getAuthToken } from "@/lib/auth";
import { CACHE_TAGS, REVALIDATE_PATHS } from "@/lib/cache-tags";
import { clearPendingCheckout } from "@/lib/pending-checkout";
import { CALLBACK_URL_PARAM, ROUTES } from "@/lib/routes";
import { toPositiveInt } from "@/lib/utils";
import { confirmOrderPayment } from "@/services/orders.service";

/**
 * Retorno de Stripe (`return_url` del Payment Element).
 *
 * Stripe añade a la URL `payment_intent`, `payment_intent_client_secret` y
 * `redirect_status`. Se usa un Route Handler —y no directamente la pagina de
 * exito— porque aqui SI se puede:
 *   1. confirmar el pago contra la API (`POST /orders/{id}/confirm-payment`),
 *   2. invalidar cache (`revalidateTag` / `revalidatePath`),
 *   3. borrar la cookie temporal del checkout,
 * cosas que un Server Component no puede hacer mientras renderiza.
 *
 * Despues redirige a `/payment/success` o `/payment/cancel`, de modo que la
 * pantalla final es idempotente y se puede recargar sin efectos secundarios.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const orderId = toPositiveInt(searchParams.get("order_id"), 0);
  const redirectStatus = searchParams.get("redirect_status");

  const successUrl = (id: number) =>
    new URL(`${ROUTES.paymentSuccess}?order_id=${id}`, request.url);

  const cancelUrl = (id: number, reason: string) =>
    new URL(
      `${ROUTES.paymentCancel}?order_id=${id}&reason=${reason}`,
      request.url,
    );

  if (orderId === 0) {
    return NextResponse.redirect(new URL(ROUTES.orders, request.url));
  }

  const token = await getAuthToken();

  if (!token) {
    const loginUrl = new URL(ROUTES.login, request.url);
    loginUrl.searchParams.set(
      CALLBACK_URL_PARAM,
      `${ROUTES.paymentSuccess}?order_id=${orderId}`,
    );

    return NextResponse.redirect(loginUrl);
  }

  // Stripe ya informa un fallo definitivo: no hace falta consultar la API.
  if (redirectStatus === "failed") {
    revalidatePath(REVALIDATE_PATHS.orders);

    return NextResponse.redirect(cancelUrl(orderId, "failed"));
  }

  try {
    const order = await confirmOrderPayment(token, orderId);

    // El stock cambio y el historial tambien: se invalida lo cacheado.
    // En un Route Handler se usa `revalidateTag(tag, profile)`; `updateTag()`
    // esta reservado a las Server Actions.
    revalidateTag(CACHE_TAGS.products, "max");
    revalidatePath(REVALIDATE_PATHS.products);
    revalidatePath(REVALIDATE_PATHS.orders);
    revalidatePath(REVALIDATE_PATHS.order(orderId));

    if (order.status === "paid") {
      // Pago cerrado: la cookie del checkout ya no tiene utilidad.
      await clearPendingCheckout();

      return NextResponse.redirect(successUrl(orderId));
    }

    if (order.status === "cancelled" || order.status === "failed") {
      return NextResponse.redirect(cancelUrl(orderId, "failed"));
    }

    // `processing` / `requires_action`: la pagina de exito muestra el estado
    // intermedio y ofrece reconsultar a Stripe.
    return NextResponse.redirect(successUrl(orderId));
  } catch {
    // La API no respondio: nunca se deja al usuario sin pantalla. El webhook
    // de Stripe seguira actualizando la orden por su cuenta.
    revalidatePath(REVALIDATE_PATHS.orders);

    return NextResponse.redirect(cancelUrl(orderId, "sync"));
  }
}
