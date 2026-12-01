"use client";

import Link from "next/link";
import { useEffect } from "react";

import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

/**
 * Error UI del catalogo.
 *
 * Caso tipico: la API Laravel no esta levantada o devolvio 5xx. En lugar de
 * una pantalla en blanco se explica que paso y se ofrece reintentar sin
 * recargar toda la aplicacion (`reset()` vuelve a renderizar el segmento).
 */
export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[products/error]", error);
  }, [error]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Catalogo
        </h1>
      </header>

      <Alert variant="error" title="No pudimos cargar el catalogo">
        El servicio de productos no respondio. Verifica que la API este
        disponible e intentalo de nuevo.
        {error.digest ? (
          <span className="mt-2 block text-xs text-ink-subtle">
            Codigo de referencia: {error.digest}
          </span>
        ) : null}
      </Alert>

      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Reintentar</Button>
        <Link href={ROUTES.home} className={buttonClasses("secondary")}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
