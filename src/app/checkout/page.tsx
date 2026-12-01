import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { cancelCheckoutAction } from "@/actions/payment.actions";
import { OrderSummary } from "@/components/checkout/order-summary";
import { PaymentPanel } from "@/components/checkout/payment-panel";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAuthToken, requireUser } from "@/lib/auth";
import { isStripeConfigured, publicEnv } from "@/lib/env";
import { getPendingCheckout } from "@/lib/pending-checkout";
import { ROUTES } from "@/lib/routes";
import { getOrderById } from "@/services/orders.service";

export const metadata: Metadata = {
  title: "Pago seguro",
  description: "Completa el pago de tu orden con Stripe.",
  robots: { index: false, follow: false },
};

/**
 * Checkout (ruta protegida por `middleware.ts` + `requireUser`).
 *
 * Flujo: `createOrderAction` ya creo la orden y dejo `{orderId, clientSecret}`
 * en una cookie HttpOnly. Aqui se recupera la orden REAL desde la API (nunca
 * del carrito del cliente) y se monta el Payment Element de Stripe.
 */
export default async function CheckoutPage() {
  await requireUser(ROUTES.checkout);
  const token = await requireAuthToken(ROUTES.checkout);
  const pending = await getPendingCheckout();

  if (!pending) {
    return (
      <div className="space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            Pago
          </h1>
        </header>

        <EmptyState
          icon="🧾"
          title="No hay ninguna orden pendiente de pago"
          description="Agrega productos al carrito y genera una orden para continuar con el pago."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={ROUTES.cart} className={buttonClasses("primary")}>
                Ir al carrito
              </Link>
              <Link href={ROUTES.orders} className={buttonClasses("secondary")}>
                Ver mis compras
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  // La orden es la fuente de verdad: si ya esta pagada no se vuelve a cobrar.
  const order = await getOrderById(token, pending.orderId);

  if (order.status === "paid") {
    redirect(`${ROUTES.paymentSuccess}?order_id=${order.id}`);
  }

  const returnUrl = `${publicEnv.siteUrl}/api/payment/callback?order_id=${order.id}`;
  const canPay = Boolean(pending.clientSecret) && isStripeConfigured;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Finalizar compra
        </h1>
        <p className="text-sm text-ink-muted">
          Orden {order.reference} · El cobro lo procesa Stripe de forma segura.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section
          aria-labelledby="payment-heading"
          className="space-y-5 rounded-xl border border-line bg-surface p-6"
        >
          <h2
            id="payment-heading"
            className="text-base font-semibold text-ink"
          >
            Datos de pago
          </h2>

          {!isStripeConfigured ? (
            <Alert variant="warning" title="Stripe no esta configurado">
              Falta definir <code>NEXT_PUBLIC_STRIPE_PUBLIC_KEY</code> en el
              archivo <code>.env.local</code>. Tu orden {order.reference} quedo
              registrada como pendiente y podras pagarla cuando la clave este
              disponible.
            </Alert>
          ) : null}

          {isStripeConfigured && !pending.clientSecret ? (
            <Alert variant="error" title="No se pudo inicializar el pago">
              La API creo la orden pero Stripe no devolvio un intento de pago.
              Tu orden {order.reference} esta registrada como pendiente; genera
              una nueva desde el carrito para reintentar.
            </Alert>
          ) : null}

          {canPay && pending.clientSecret ? (
            <PaymentPanel
              clientSecret={pending.clientSecret}
              returnUrl={returnUrl}
            />
          ) : null}

          <form action={cancelCheckoutAction}>
            <SubmitButton
              variant="ghost"
              size="sm"
              pendingLabel="Cancelando..."
            >
              Cancelar y volver a mis compras
            </SubmitButton>
          </form>
        </section>

        <OrderSummary order={order} />
      </div>
    </div>
  );
}
