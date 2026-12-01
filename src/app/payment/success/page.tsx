import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ClearCartOnSuccess } from "@/components/checkout/clear-cart-on-success";
import { OrderSummary } from "@/components/checkout/order-summary";
import { paymentStatusLabel } from "@/components/orders/order-status-badge";
import { RefreshStatusForm } from "@/components/payment/refresh-status-form";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireAuthToken, requireUser } from "@/lib/auth";
import { isApiError } from "@/lib/errors";
import { ROUTES } from "@/lib/routes";
import { firstParam, toPositiveInt } from "@/lib/utils";
import { getOrderById } from "@/services/orders.service";

export const metadata: Metadata = {
  title: "Compra confirmada",
  description: "Confirmacion de tu compra en NextShop.",
  robots: { index: false, follow: false },
};

interface PaymentSuccessPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Confirmacion de compra.
 *
 * Stripe no envia al usuario directamente aqui: primero pasa por el Route
 * Handler `/api/payment/callback`, que sincroniza el pago con la API e
 * invalida la cache. Esta pagina solo LEE el estado final de la orden, por lo
 * que es segura de recargar o compartir.
 */
export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  await requireUser(ROUTES.paymentSuccess);
  const token = await requireAuthToken(ROUTES.paymentSuccess);

  const params = await searchParams;
  const orderId = toPositiveInt(firstParam(params.order_id), 0);

  if (orderId === 0) {
    return (
      <EmptyState
        icon="🧾"
        title="No hay una compra que confirmar"
        description="Si acabas de pagar, revisa el estado en tu historial de compras."
        action={
          <Link href={ROUTES.orders} className={buttonClasses("primary")}>
            Ver mis compras
          </Link>
        }
      />
    );
  }

  let order;

  try {
    order = await getOrderById(token, orderId);
  } catch (error) {
    if (isApiError(error) && (error.isNotFound || error.isForbidden)) {
      notFound();
    }

    throw error;
  }

  const isPaid = order.status === "paid";
  const isProcessing =
    !isPaid &&
    (order.payment?.status === "processing" ||
      order.payment?.status === "requires_action");

  return (
    <div className="space-y-8">
      {/* El carrito solo se vacia cuando el cobro esta confirmado. */}
      {isPaid ? <ClearCartOnSuccess /> : null}

      <header className="space-y-3 text-center">
        <span
          aria-hidden="true"
          className={`mx-auto flex size-14 items-center justify-center rounded-full text-2xl ${
            isPaid ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
          }`}
        >
          {isPaid ? "✓" : "…"}
        </span>

        <h1 className="text-3xl font-bold tracking-tight text-ink">
          {isPaid ? "¡Gracias por tu compra!" : "Estamos confirmando tu pago"}
        </h1>

        <p className="text-sm text-ink-muted">
          {isPaid
            ? `Tu orden ${order.reference} quedo pagada. Te enviamos el detalle a tu correo registrado.`
            : `Tu orden ${order.reference} esta registrada. En cuanto el banco confirme el cargo veras el estado como pagada.`}
        </p>
      </header>

      {isProcessing ? (
        <Alert variant="info" title="Pago en proceso">
          Stripe informa el estado{" "}
          <strong>
            {order.payment
              ? paymentStatusLabel(order.payment.status)
              : "en proceso"}
          </strong>
          . Suele resolverse en menos de un minuto; puedes actualizarlo
          manualmente.
        </Alert>
      ) : null}

      {!isPaid && !isProcessing ? (
        <Alert variant="warning" title="El pago aun no se confirmo">
          No se registro el cobro de esta orden. Si crees que si se realizo,
          actualiza el estado para volver a consultar a Stripe.
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <OrderSummary order={order} title="Detalle de la compra" />

        <aside className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <h2 className="text-base font-semibold text-ink">Siguientes pasos</h2>

          <ul className="space-y-2 text-sm text-ink-muted">
            <li>· Consulta el estado en tu historial de compras.</li>
            <li>· Guarda la referencia {order.reference} para soporte.</li>
            {isPaid ? <li>· Tu carrito ya quedo vacio.</li> : null}
          </ul>

          {!isPaid ? <RefreshStatusForm orderId={order.id} /> : null}

          <div className="space-y-2">
            <Link
              href={ROUTES.order(order.id)}
              className={buttonClasses("primary", "md", "w-full")}
            >
              Ver detalle de la orden
            </Link>
            <Link
              href={ROUTES.products}
              className={buttonClasses("secondary", "md", "w-full")}
            >
              Seguir comprando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
