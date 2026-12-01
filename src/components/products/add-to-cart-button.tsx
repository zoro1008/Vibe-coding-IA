"use client";

import { useEffect, useState } from "react";

import { Button, type ButtonSize } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import type { Product } from "@/types/product";

export interface AddToCartButtonProps {
  product: Product;
  size?: ButtonSize;
  /** Muestra el selector de cantidad (ficha de producto). */
  withQuantity?: boolean;
  className?: string;
}

/**
 * Agrega el producto al carrito (estado de cliente, Context API).
 *
 * Es el unico componente interactivo de la tarjeta de producto: el resto del
 * catalogo es HTML renderizado en el servidor, lo que mantiene el JS del
 * cliente al minimo.
 */
export function AddToCartButton({
  product,
  size = "md",
  withQuantity = false,
  className,
}: AddToCartButtonProps) {
  const { addItem, getQuantity, isReady } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const inCart = getQuantity(product.id);
  const maxQuantity = Math.max(1, Math.min(product.stock, 99));

  // Confirmacion visual temporal sin librerias de toast.
  useEffect(() => {
    if (!justAdded) return;

    const timer = window.setTimeout(() => setJustAdded(false), 1800);

    return () => window.clearTimeout(timer);
  }, [justAdded]);

  if (!product.inStock) {
    return (
      <Button size={size} className={className} disabled>
        Sin stock
      </Button>
    );
  }

  const handleAdd = () => {
    addItem(product, quantity);
    setJustAdded(true);
  };

  return (
    <div className={withQuantity ? "flex flex-col gap-3" : undefined}>
      {withQuantity ? (
        <div className="flex items-center gap-3">
          <label
            htmlFor={`quantity-${product.id}`}
            className="text-sm font-medium text-ink"
          >
            Cantidad
          </label>

          <input
            id={`quantity-${product.id}`}
            type="number"
            inputMode="numeric"
            min={1}
            max={maxQuantity}
            value={quantity}
            onChange={(event) => {
              const next = Number.parseInt(event.target.value, 10);
              setQuantity(
                Number.isFinite(next)
                  ? Math.min(Math.max(next, 1), maxQuantity)
                  : 1,
              );
            }}
            className="h-10 w-20 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink tabular-nums"
          />
        </div>
      ) : null}

      <Button
        size={size}
        className={withQuantity ? "w-full" : className}
        onClick={handleAdd}
        disabled={!isReady}
        aria-label={`Agregar ${product.name} al carrito`}
      >
        {justAdded ? "Agregado ✓" : withQuantity ? "Agregar al carrito" : "Agregar"}
      </Button>

      {withQuantity && inCart > 0 ? (
        <p role="status" className="text-xs text-ink-muted">
          Ya tienes {inCart} {inCart === 1 ? "unidad" : "unidades"} de este
          producto en el carrito.
        </p>
      ) : null}
    </div>
  );
}
