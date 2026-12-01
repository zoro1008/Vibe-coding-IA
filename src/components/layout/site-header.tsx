import Link from "next/link";

import { CartBadge } from "@/components/layout/cart-badge";
import { NavLinks } from "@/components/layout/nav-links";
import { SessionNav } from "@/components/layout/session-nav";
import { ROUTES } from "@/lib/routes";

/**
 * Cabecera del sitio.
 *
 * DECISION DELIBERADA: `SessionNav` NO va envuelto en `<Suspense>`.
 *
 * Un Suspense aqui haria que el shell se enviara al navegador antes de
 * resolver la pagina, y con el shell ya emitido Next.js no puede cambiar el
 * codigo de estado HTTP: `notFound()` en /products/[id] u /orders/[id]
 * devolveria 200 con contenido de error (soft 404), que es justo lo que
 * penalizan los buscadores.
 *
 * El coste es minimo: el layout y la pagina se renderizan en paralelo, asi que
 * el TTFB es `max(GET /me, datos de la pagina)` y no la suma. El streaming se
 * mantiene donde si aporta: la rejilla del catalogo y el historial de ordenes.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
        <Link
          href={ROUTES.home}
          className="flex items-center gap-2 text-base font-semibold tracking-tight text-ink"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-brand-contrast"
          >
            NS
          </span>
          <span>NextShop</span>
        </Link>

        <NavLinks />

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <CartBadge />

          <SessionNav />
        </div>
      </div>
    </header>
  );
}
