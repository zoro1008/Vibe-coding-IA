"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

/**
 * Carga diferida del formulario de Stripe.
 *
 * `ssr: false` + `next/dynamic`: el bundle de Stripe.js no forma parte del JS
 * inicial de la aplicacion y tampoco se renderiza en el servidor (el
 * PaymentElement necesita el DOM). Es la unica parte "pesada" del proyecto y
 * queda confinada a `/checkout`.
 */
const StripePaymentForm = dynamic(
  () =>
    import("@/components/checkout/stripe-payment-form").then(
      (mod) => mod.StripePaymentForm,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    ),
  },
);

export interface PaymentPanelProps {
  clientSecret: string;
  returnUrl: string;
}

export function PaymentPanel({ clientSecret, returnUrl }: PaymentPanelProps) {
  return <StripePaymentForm clientSecret={clientSecret} returnUrl={returnUrl} />;
}
