import Image from "next/image";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Price } from "@/components/ui/price";
import { formatDateTime } from "@/lib/format";
import type { Order } from "@/types/order";

export interface OrderSummaryProps {
  order: Order;
  title?: string;
}

/**
 * Resumen de una orden ya creada (Server Component).
 * Los importes provienen de la API, nunca del carrito del cliente.
 */
export function OrderSummary({
  order,
  title = "Resumen de tu orden",
}: OrderSummaryProps) {
  return (
    <section
      aria-labelledby="order-summary-heading"
      className="space-y-4 rounded-xl border border-line bg-surface p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="order-summary-heading"
          className="text-base font-semibold text-ink"
        >
          {title}
        </h2>
        <OrderStatusBadge status={order.status} />
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt className="text-ink-muted">Orden</dt>
        <dd className="text-right font-medium text-ink">{order.reference}</dd>

        <dt className="text-ink-muted">Fecha</dt>
        <dd className="text-right font-medium text-ink">
          {formatDateTime(order.createdAt)}
        </dd>
      </dl>

      <ul className="divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-full items-center justify-center text-base"
                >
                  📦
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                {item.productName}
              </p>
              <p className="text-xs text-ink-muted">
                {item.quantity} × <Price value={item.unitPrice} currency={order.currency} />
              </p>
            </div>

            <Price
              value={item.subtotal}
              currency={order.currency}
              className="text-sm font-semibold text-ink"
            />
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between text-base">
        <span className="font-semibold text-ink">Total</span>
        <Price
          value={order.total}
          currency={order.currency}
          className="text-lg font-semibold text-ink"
        />
      </div>
    </section>
  );
}
