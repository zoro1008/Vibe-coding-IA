"use client";

import Link from "next/link";

import { CartItemRow } from "@/components/cart/cart-item-row";
import { CreateOrderForm } from "@/components/cart/create-order-form";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Price } from "@/components/ui/price";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/use-cart";
import { ROUTES } from "@/lib/routes";

export interface CartViewProps {
  isAuthenticated: boolean;
}

/**
 * Vista del carrito.
 *
 * Es un Client Component porque el carrito es estado local del navegador
 * (Context API + localStorage). Mientras se hidrata se muestra un esqueleto
 * del mismo tamano para no provocar salto de layout.
 */
export function CartView({ isAuthenticated }: CartViewProps) {
  const { items, isReady, itemCount, subtotal, clearCart } = useCart();

  if (!isReady) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon="🛒"
        title="Tu carrito esta vacio"
        description="Explora el catalogo y agrega productos para iniciar tu compra."
        action={
          <Link href={ROUTES.products} className={buttonClasses("primary")}>
            Ir al catalogo
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <section
        aria-labelledby="cart-items-heading"
        className="rounded-xl border border-line bg-surface p-4 sm:p-6"
      >
        <div className="flex items-center justify-between gap-4 pb-2">
          <h2
            id="cart-items-heading"
            className="text-sm font-semibold text-ink"
          >
            {itemCount} {itemCount === 1 ? "articulo" : "articulos"}
          </h2>

          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-ink-muted hover:text-danger"
          >
            Vaciar carrito
          </button>
        </div>

        <ul>
          {items.map((item) => (
            <CartItemRow key={item.productId} item={item} />
          ))}
        </ul>
      </section>

      <aside
        aria-labelledby="cart-summary-heading"
        className="space-y-4 rounded-xl border border-line bg-surface p-6 lg:sticky lg:top-24"
      >
        <h2
          id="cart-summary-heading"
          className="text-base font-semibold text-ink"
        >
          Resumen
        </h2>

        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-ink-muted">Articulos</dt>
            <dd className="font-medium text-ink tabular-nums">{itemCount}</dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-ink-muted">Subtotal</dt>
            <dd className="font-medium text-ink">
              <Price value={subtotal} />
            </dd>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-3 text-base">
            <dt className="font-semibold text-ink">Total estimado</dt>
            <dd className="font-semibold text-ink">
              <Price value={subtotal} />
            </dd>
          </div>
        </dl>

        <p className="text-xs text-ink-subtle">
          El total definitivo lo calcula la API al crear la orden con los
          precios vigentes.
        </p>

        <CreateOrderForm isAuthenticated={isAuthenticated} />
      </aside>
    </div>
  );
}
