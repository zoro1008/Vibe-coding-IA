import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderSummary } from "@/components/checkout/order-summary";
import { paymentStatusLabel } from "@/components/orders/order-status-badge";
import { RefreshStatusForm } from "@/components/payment/refresh-status-form";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { requireAuthToken, requireUser } from "@/lib/auth";
import { isApiError } from "@/lib/errors";
import { formatDateTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { toPositiveInt } from "@/lib/utils";
import { getOrderById } from "@/services/orders.service";

export const metadata: Metadata = {
  title: "Detalle de la orden",
  robots: { index: false, follow: false },
};

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

/** Detalle de una orden propia. La API responde 403 si pertenece a otro usuario. */
export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { id } = await params;
  const orderId = toPositiveInt(id, 0);

  if (orderId === 0) notFound();

  await requireUser(ROUTES.order(orderId));
  const token = await requireAuthToken(ROUTES.order(orderId));

  let order;

  try {
    order = await getOrderById(token, orderId);
  } catch (error) {
    // 404 (no existe) y 403 (de otro usuario) se presentan igual: no se revela
    // la existencia de ordenes ajenas.
    if (isApiError(error) && (error.isNotFound || error.isForbidden)) {
      notFound();
    }

    throw error;
  }

  const payment = order.payment;

  return (
    <div className="space-y-8">
      <nav aria-label="Ruta de navegacion" className="text-sm text-ink-muted">
        <Link href={ROUTES.orders} className="hover:text-ink">
          ← Mis compras
        </Link>
      </nav>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Orden {order.reference}
        </h1>
        <p className="text-sm text-ink-muted">
          Creada el {formatDateTime(order.createdAt)}
        </p>
      </header>

      {order.status === "pending" ? (
        <Alert variant="warning" title="Esta orden aun no se ha pagado">
          El stock quedo reservado. Si ya pagaste, actualiza el estado para
          sincronizarlo con Stripe.
        </Alert>
      ) : null}

      {order.status === "failed" ? (
        <Alert variant="error" title="El pago de esta orden fallo">
          No se realizo ningun cargo. Puedes generar una nueva orden desde el
          carrito.
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <OrderSummary order={order} title="Productos de la orden" />

        <aside className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <h2 className="text-base font-semibold text-ink">Pago</h2>

          {payment ? (
            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-muted">Estado</dt>
                <dd className="text-right font-medium text-ink">
                  {paymentStatusLabel(payment.status)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-ink-muted">Divisa</dt>
                <dd className="text-right font-medium text-ink uppercase">
                  {payment.currency}
                </dd>
              </div>

              {payment.paidAt ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-ink-muted">Pagado el</dt>
                  <dd className="text-right font-medium text-ink">
                    {formatDateTime(payment.paidAt)}
                  </dd>
                </div>
              ) : null}

              {payment.stripePaymentIntentId ? (
                <div className="space-y-1 border-t border-line pt-2">
                  <dt className="text-ink-muted">Referencia Stripe</dt>
                  <dd className="break-all font-mono text-xs text-ink-subtle">
                    {payment.stripePaymentIntentId}
                  </dd>
                </div>
              ) : null}
            </dl>
          ) : (
            <p className="text-sm text-ink-muted">
              Esta orden no tiene un pago asociado.
            </p>
          )}

          {order.status !== "paid" && payment ? (
            <RefreshStatusForm orderId={order.id} />
          ) : null}

          <Link
            href={ROUTES.products}
            className={buttonClasses("secondary", "sm", "w-full")}
          >
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
