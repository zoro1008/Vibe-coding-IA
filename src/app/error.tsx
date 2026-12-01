"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

/**
 * Error boundary global de la aplicacion.
 * Los `error.tsx` de cada segmento tienen prioridad sobre este.
 */
export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // En produccion aqui iria el envio a Sentry/Datadog; en desarrollo basta
    // con la consola del servidor + este registro del cliente.
    console.error("[app/error]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl space-y-6 py-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">
        Algo salio mal
      </h1>

      <Alert variant="error" title="No pudimos completar la operacion">
        Ocurrio un error inesperado al cargar esta seccion. Puedes reintentarlo
        o volver al catalogo.
        {error.digest ? (
          <span className="mt-2 block text-xs text-ink-subtle">
            Codigo de referencia: {error.digest}
          </span>
        ) : null}
      </Alert>

      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Reintentar</Button>
        <Link href={ROUTES.products} className={buttonClasses("secondary")}>
          Ir al catalogo
        </Link>
      </div>
    </div>
  );
}
