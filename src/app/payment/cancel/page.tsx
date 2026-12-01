import type { Metadata } from "next";
import Link from "next/link";

import { cancelCheckoutAction } from "@/actions/payment.actions";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatOrderReference } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { firstParam, toPositiveInt } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pago no completado",
  description: "El pago de tu orden no se completo.",
  robots: { index: false, follow: false },
};

interface PaymentCancelPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Motivos con los que `/api/payment/callback` puede derivar a esta pantalla. */
const REASON_MESSAGES: Record<string, string> = {
  failed:
    "Stripe rechazo el pago. No se realizo ningun cargo a tu metodo de pago.",
  sync: "No pudimos confirmar el estado del pago con la API. Si el cargo se realizo, se reflejara en unos minutos.",
  session: "El intento de pago expiro o se interrumpio antes de completarse.",
};

export default async function PaymentCancelPage({
  searchParams,
}: PaymentCancelPageProps) {
  const params = await searchParams;
  const orderId = toPositiveInt(firstParam(params.order_id), 0);
  const reason = firstParam(params.reason) ?? "session";

  const message = REASON_MESSAGES[reason] ?? REASON_MESSAGES.session;

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-4">
      <header className="space-y-3 text-center">
        <span
          aria-hidden="true"
          className="mx-auto flex size-14 items-center justify-center rounded-full bg-warning-soft text-2xl text-warning"
        >
          !
        </span>

        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Tu pago no se completo
        </h1>

        <p className="text-sm text-ink-muted">
          {orderId > 0
            ? `La orden ${formatOrderReference(orderId)} quedo registrada como pendiente.`
            : "No se completo ningun cobro."}
        </p>
      </header>

      <Alert variant="warning" title="Que paso">
        {message}
      </Alert>

      <div className="space-y-4 rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Tus opciones</h2>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={ROUTES.checkout}
            className={buttonClasses("primary", "md", "flex-1")}
          >
            Reintentar el pago
          </Link>

          <Link
            href={ROUTES.cart}
            className={buttonClasses("secondary", "md", "flex-1")}
          >
            Volver al carrito
          </Link>
        </div>

        <form action={cancelCheckoutAction} className="border-t border-line pt-4">
          <SubmitButton
            variant="ghost"
            size="sm"
            pendingLabel="Descartando..."
          >
            Descartar este intento y ver mis compras
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
