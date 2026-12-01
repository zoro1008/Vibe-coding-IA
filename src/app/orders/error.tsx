"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

/** Error UI del historial de compras. */
export default function OrdersError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[orders/error]", error);
  }, [error]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Mis compras
        </h1>
      </header>

      <Alert variant="error" title="No pudimos cargar tu historial">
        El servicio de ordenes no respondio. Tus compras siguen registradas;
        solo es un problema temporal al consultarlas.
        {error.digest ? (
          <span className="mt-2 block text-xs text-ink-subtle">
            Codigo de referencia: {error.digest}
          </span>
        ) : null}
      </Alert>

      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Reintentar</Button>
        <Link href={ROUTES.products} className={buttonClasses("secondary")}>
          Ir al catalogo
        </Link>
      </div>
    </div>
  );
}
