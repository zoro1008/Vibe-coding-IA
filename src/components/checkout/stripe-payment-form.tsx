"use client";

import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { getStripe } from "@/lib/stripe-client";

export interface StripePaymentFormProps {
  /** `client_secret` del PaymentIntent creado por `POST /api/orders`. */
  clientSecret: string;
  /**
   * URL absoluta a la que Stripe devuelve al usuario. Apunta al Route Handler
   * `/api/payment/callback`, que confirma el cobro contra la API, invalida la
   * cache y redirige a la pantalla de exito o de cancelacion.
   */
  returnUrl: string;
}

/**
 * El formulario de Stripe vive en un iframe y no hereda el CSS del sitio, asi
 * que su apariencia se replica aqui con los mismos tokens del tema oscuro.
 */
const ELEMENTS_APPEARANCE: StripeElementsOptions["appearance"] = {
  theme: "night",
  variables: {
    colorPrimary: "#22c55e",
    colorBackground: "#0f1915",
    colorText: "#eef7f1",
    colorTextSecondary: "#a3b8ac",
    colorDanger: "#fca5a5",
    borderRadius: "8px",
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
};

function PaymentFields({ returnUrl }: { returnUrl: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isElementReady, setIsElementReady] = useState(false);
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (!stripe || !elements) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    // `confirmPayment` redirige SIEMPRE a `return_url` cuando el pago avanza
    // (incluido 3D Secure). Solo vuelve aqui si hay un error inmediato:
    // tarjeta rechazada, datos incompletos o fallo de red.
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
    });

    setErrorMessage(
      error.type === "validation_error"
        ? (error.message ?? "Revisa los datos de tu tarjeta.")
        : (error.message ??
            "No pudimos procesar tu pago. Intenta con otro metodo."),
    );
    setIsSubmitting(false);
  };

  // Si Stripe no logra pintar el formulario, el usuario veria un hueco vacio.
  // Se muestra un mensaje accionable en su lugar.
  if (loadErrorMessage) {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="No pudimos cargar el formulario de pago">
          <p>{loadErrorMessage}</p>
          <p className="mt-2">
            Tu orden quedo registrada como pendiente: no se ha realizado ningun
            cargo. Recarga la pagina o intentalo desde tu historial de compras.
          </p>
        </Alert>

        <Button
          variant="secondary"
          onClick={() => window.location.reload()}
          className="w-full"
        >
          Recargar la pagina
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/*
        El contenedor reserva altura mientras Stripe monta su iframe: evita que
        el boton "Pagar ahora" salte al aparecer el formulario (CLS).
      */}
      <div className="relative min-h-[16rem]">
        {!isElementReady ? (
          <div
            className="absolute inset-0 space-y-3"
            aria-hidden="true"
          >
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : null}

        <PaymentElement
          options={{ layout: "tabs" }}
          onReady={() => setIsElementReady(true)}
          onLoadError={(event) =>
            setLoadErrorMessage(
              event.error?.message ??
                "Stripe no respondio al cargar los metodos de pago.",
            )
          }
        />
      </div>

      {errorMessage ? (
        <Alert variant="error" title="El pago no se completo">
          {errorMessage}
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={!stripe || !elements || !isElementReady || isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Spinner />
            Procesando pago...
          </>
        ) : (
          "Pagar ahora"
        )}
      </Button>

      <p className="text-center text-xs text-ink-subtle">
        Pago procesado por Stripe. Tus datos de tarjeta nunca pasan por este
        sitio.
      </p>
    </form>
  );
}

/**
 * Formulario de pago de Stripe (Payment Element).
 *
 * Se carga con `next/dynamic` desde `payment-panel.tsx`, de modo que Stripe.js
 * (~40 kB gzip) solo llega al navegador en `/checkout` y nunca penaliza el
 * catalogo ni la portada.
 */
export function StripePaymentForm({
  clientSecret,
  returnUrl,
}: StripePaymentFormProps) {
  const options: StripeElementsOptions = {
    clientSecret,
    appearance: ELEMENTS_APPEARANCE,
  };

  return (
    <Elements stripe={getStripe()} options={options}>
      <PaymentFields returnUrl={returnUrl} />
    </Elements>
  );
}
