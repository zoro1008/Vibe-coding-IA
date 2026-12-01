"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

/**
 * Error UI de la ficha de producto.
 *
 * Un producto inexistente NO llega aqui: `loadProduct()` llama a `notFound()`
 * y se renderiza `not-found.tsx`. Esta pantalla cubre fallos de red o 5xx.
 */
export default function ProductDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[products/[id]/error]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl space-y-6 py-8 text-center">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">
        No pudimos cargar este producto
      </h1>

      <Alert variant="error" title="Error al consultar la API">
        El detalle del producto no esta disponible en este momento. Puedes
        reintentarlo o volver al catalogo.
        {error.digest ? (
          <span className="mt-2 block text-xs text-ink-subtle">
            Codigo de referencia: {error.digest}
          </span>
        ) : null}
      </Alert>

      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Reintentar</Button>
        <Link href={ROUTES.products} className={buttonClasses("secondary")}>
          Ver catalogo
        </Link>
      </div>
    </div>
  );
}
