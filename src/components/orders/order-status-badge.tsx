import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { OrderStatus, PaymentStatus } from "@/types/order";

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: BadgeTone }
> = {
  pending: { label: "Pago pendiente", tone: "warning" },
  paid: { label: "Pagada", tone: "success" },
  failed: { label: "Fallida", tone: "danger" },
  cancelled: { label: "Cancelada", tone: "neutral" },
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  requires_payment_method: "Esperando metodo de pago",
  requires_confirmation: "Pendiente de confirmacion",
  requires_action: "Requiere autenticacion del banco",
  processing: "Procesando",
  succeeded: "Cobrado",
  failed: "Rechazado",
  canceled: "Cancelado",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status];

  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

/** Texto legible del estado del PaymentIntent de Stripe. */
export function paymentStatusLabel(status: PaymentStatus): string {
  return PAYMENT_STATUS_LABELS[status];
}
