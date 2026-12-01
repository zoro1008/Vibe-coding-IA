import type { Metadata } from "next";

import { CartView } from "@/components/cart/cart-view";
import { isAuthenticated } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Tu carrito",
  description:
    "Revisa los productos de tu carrito, ajusta cantidades y continua al pago.",
  robots: { index: false, follow: true },
};

/**
 * Carrito.
 *
 * La ruta es publica a proposito: un invitado puede armar su carrito y solo se
 * le pide identificarse al generar la orden (menos friccion, mejor conversion).
 * La sesion se resuelve en el servidor y se pasa como prop para que el
 * componente de cliente no tenga que consultarla.
 */
export default async function CartPage() {
  const authenticated = await isAuthenticated();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Tu carrito
        </h1>
        <p className="text-sm text-ink-muted">
          Ajusta las cantidades antes de generar tu orden.
        </p>
      </header>

      <CartView isAuthenticated={authenticated} />
    </div>
  );
}
