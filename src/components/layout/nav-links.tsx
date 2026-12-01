"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";

const LINKS = [
  { href: ROUTES.products, label: "Catalogo" },
  { href: ROUTES.orders, label: "Mis compras" },
] as const;

/**
 * Navegacion principal. Es un Client Component unicamente para poder marcar el
 * enlace activo con `aria-current` (accesibilidad) a partir de `usePathname`.
 */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegacion principal">
      <ul className="flex items-center gap-1">
        {LINKS.map((link) => {
          const isActive =
            pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-soft text-brand-ink"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
