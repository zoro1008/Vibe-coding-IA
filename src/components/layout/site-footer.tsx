import Link from "next/link";

import { ROUTES } from "@/lib/routes";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          NextShop — Demo academica de e-commerce con Next.js 16 y API Laravel
          12.
        </p>

        <nav aria-label="Enlaces del pie">
          <ul className="flex flex-wrap items-center gap-4">
            <li>
              <Link href={ROUTES.products} className="hover:text-ink">
                Catalogo
              </Link>
            </li>
            <li>
              <Link href={ROUTES.orders} className="hover:text-ink">
                Mis compras
              </Link>
            </li>
            <li>
              <span className="text-ink-subtle">
                Pagos de prueba con Stripe
              </span>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
