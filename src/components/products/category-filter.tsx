import Link from "next/link";

import { SELECTABLE_CATEGORIES } from "@/lib/catalog";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/product";

export interface CategoryFilterProps {
  activeCategory: ProductCategory | undefined;
  /** Parametros actuales de la URL, para conservar la busqueda al filtrar. */
  currentSearch: string | undefined;
}

/**
 * Filtro de categorias.
 *
 * Son enlaces, no botones con `onClick`: funciona sin JavaScript, es indexable
 * y no añade ni un byte al bundle del cliente (cada chip es una navegacion de
 * Server Component).
 */
export function CategoryFilter({
  activeCategory,
  currentSearch,
}: CategoryFilterProps) {
  const buildHref = (category: ProductCategory | undefined): string => {
    const params = new URLSearchParams();

    if (currentSearch) params.set("search", currentSearch);
    if (category) params.set("category", category);

    const query = params.toString();

    return query ? `${ROUTES.products}?${query}` : ROUTES.products;
  };

  const chipClasses = (isActive: boolean) =>
    cn(
      "inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors",
      isActive
        ? "border-brand bg-brand text-brand-contrast"
        : "border-line-strong bg-surface text-ink-muted hover:border-brand hover:text-brand",
    );

  return (
    <nav aria-label="Filtrar por categoria">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link
            href={buildHref(undefined)}
            aria-current={!activeCategory ? "true" : undefined}
            className={chipClasses(!activeCategory)}
          >
            Todas
          </Link>
        </li>

        {SELECTABLE_CATEGORIES.map((category) => (
          <li key={category}>
            <Link
              href={buildHref(category)}
              aria-current={activeCategory === category ? "true" : undefined}
              className={chipClasses(activeCategory === category)}
            >
              {category}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
