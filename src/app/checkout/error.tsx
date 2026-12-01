"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

/**
 * Error UI del checkout.
 *
 * Es la pantalla amigable exigida para cuando Stripe (o la API) falla: deja
 * claro que la orden sigue registrada y ofrece salidas concretas en lugar de
 * dejar al usuario sin saber si se le cobro.
 */
export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[checkout/error]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl space-y-6 py-8 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">
        No pudimos preparar tu pago
      </h1>

      <Alert variant="error" title="Algo fallo al iniciar el cobro">
        <p>
          No se realizo ningun cargo. Si tu orden alcanzo a crearse, la
          encontraras como <strong>pendiente</strong> en tu historial de
          compras.
        </p>
        {error.digest ? (
          <span className="mt-2 block text-xs text-ink-subtle">
            Codigo de referencia: {error.digest}
          </span>
        ) : null}
      </Alert>

      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Reintentar</Button>
        <Link href={ROUTES.orders} className={buttonClasses("secondary")}>
          Ver mis compras
        </Link>
        <Link href={ROUTES.cart} className={buttonClasses("ghost")}>
          Volver al carrito
        </Link>
      </div>
    </div>
  );
}
