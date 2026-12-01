"use client";

import { useContext } from "react";

import { CartContext } from "@/context/cart-context";
import type { CartContextValue } from "@/types/cart";

/**
 * Acceso al carrito. Falla de forma explicita si se usa fuera del provider,
 * en lugar de devolver `undefined` y romper mas adelante con un error opaco.
 */
export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart() debe usarse dentro de <CartProvider>. Revisa src/app/layout.tsx.",
    );
  }

  return context;
}
