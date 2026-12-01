"use client";

import Link from "next/link";

import { useCart } from "@/hooks/use-cart";
import { ROUTES } from "@/lib/routes";

/**
 * Acceso al carrito con el contador de unidades.
 *
 * El contador solo se pinta cuando el carrito ya se hidrato (`isReady`): el
 * servidor no conoce el `localStorage`, asi que renderizarlo antes provocaria
 * un error de hidratacion y un salto visual (CLS).
 */
export function CartBadge() {
  const { itemCount, isReady } = useCart();

  return (
    <Link
      href={ROUTES.cart}
      className="relative inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d="M3 3h2l2.4 12.3a2 2 0 0 0 2 1.7h7.7a2 2 0 0 0 2-1.6L21 8H6" />
        <circle cx="10" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </svg>

      <span className="hidden sm:inline">Carrito</span>

      {isReady && itemCount > 0 ? (
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-brand-contrast tabular-nums">
          {itemCount}
        </span>
      ) : null}

      <span className="sr-only">
        {isReady && itemCount > 0
          ? `${itemCount} articulos en el carrito`
          : "Carrito vacio"}
      </span>
    </Link>
  );
}
