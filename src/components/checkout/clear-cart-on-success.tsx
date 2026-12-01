"use client";

import { useEffect, useRef } from "react";

import { useCart } from "@/hooks/use-cart";

/**
 * Vacia el carrito cuando el pago se confirmo.
 *
 * El carrito vive en el navegador, asi que la limpieza tiene que ocurrir en el
 * cliente. Se ejecuta UNA sola vez (`hasRun`) para no interferir si el usuario
 * vuelve a agregar productos sin salir de la pagina.
 */
export function ClearCartOnSuccess() {
  const { clearCart, isReady } = useCart();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!isReady || hasRun.current) return;

    hasRun.current = true;
    clearCart();
  }, [isReady, clearCart]);

  return null;
}
