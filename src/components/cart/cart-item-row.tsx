"use client";

import Image from "next/image";
import Link from "next/link";

import { Price } from "@/components/ui/price";
import { useCart } from "@/hooks/use-cart";
import { ROUTES } from "@/lib/routes";
import type { CartItem } from "@/types/cart";

export interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps) {
  const { updateQuantity, removeItem } = useCart();
  const maxQuantity = item.stock > 0 ? Math.min(item.stock, 99) : 99;

  return (
    <li className="flex gap-4 border-b border-line py-4 last:border-b-0">
      <Link
        href={ROUTES.product(item.productId)}
        className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-surface-muted"
        aria-hidden="true"
        tabIndex={-1}
      >
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-xl">
            📦
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={ROUTES.product(item.productId)}
          className="truncate text-sm font-semibold text-ink hover:text-brand"
        >
          {item.name}
        </Link>

        <p className="text-xs text-ink-muted">
          <Price value={item.price} /> por unidad
        </p>

        <div className="mt-1 flex items-center gap-2">
          <label
            htmlFor={`cart-quantity-${item.productId}`}
            className="sr-only"
          >
            Cantidad de {item.name}
          </label>

          <button
            type="button"
            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-line-strong bg-surface text-ink-muted hover:text-ink"
            aria-label={`Quitar una unidad de ${item.name}`}
          >
            −
          </button>

          <input
            id={`cart-quantity-${item.productId}`}
            type="number"
            inputMode="numeric"
            min={1}
            max={maxQuantity}
            value={item.quantity}
            onChange={(event) => {
              const next = Number.parseInt(event.target.value, 10);
              updateQuantity(
                item.productId,
                Number.isFinite(next) ? next : item.quantity,
              );
            }}
            className="h-8 w-16 rounded-lg border border-line-strong bg-surface px-2 text-center text-sm text-ink tabular-nums"
          />

          <button
            type="button"
            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
            disabled={item.quantity >= maxQuantity}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-line-strong bg-surface text-ink-muted hover:text-ink disabled:opacity-40"
            aria-label={`Agregar una unidad de ${item.name}`}
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col items-end justify-between">
        <Price
          value={item.price * item.quantity}
          className="text-sm font-semibold text-ink"
        />

        <button
          type="button"
          onClick={() => removeItem(item.productId)}
          className="text-xs font-medium text-danger hover:underline"
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
