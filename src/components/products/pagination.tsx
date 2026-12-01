import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  page: number;
  lastPage: number;
  /** Ruta base sin query string (`/products`). */
  basePath: string;
  /** Parametros a conservar al cambiar de pagina. */
  params?: Record<string, string | undefined>;
}

/** Ventana de paginas alrededor de la actual (maximo 5 enlaces). */
function visiblePages(page: number, lastPage: number): number[] {
  const windowSize = Math.min(5, lastPage);
  let start = Math.max(1, page - Math.floor(windowSize / 2));
  const end = Math.min(lastPage, start + windowSize - 1);

  start = Math.max(1, end - windowSize + 1);

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/**
 * Paginacion basada en enlaces (`<Link>`): navegacion sin JavaScript,
 * rastreable por buscadores y con prefetch automatico de Next.js.
 */
export function Pagination({
  page,
  lastPage,
  basePath,
  params = {},
}: PaginationProps) {
  if (lastPage <= 1) return null;

  const buildHref = (target: number): string => {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }

    if (target > 1) search.set("page", String(target));

    const query = search.toString();

    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <nav aria-label="Paginacion del catalogo" className="flex justify-center">
      <ul className="flex items-center gap-1">
        <li>
          {page > 1 ? (
            <Link
              href={buildHref(page - 1)}
              rel="prev"
              className={buttonClasses("secondary", "sm")}
            >
              Anterior
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(
                buttonClasses("secondary", "sm"),
                "pointer-events-none opacity-50",
              )}
            >
              Anterior
            </span>
          )}
        </li>

        {visiblePages(page, lastPage).map((target) => (
          <li key={target}>
            <Link
              href={buildHref(target)}
              aria-current={target === page ? "page" : undefined}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium tabular-nums transition-colors",
                target === page
                  ? "bg-brand text-brand-contrast"
                  : "border border-line-strong bg-surface text-ink-muted hover:text-ink",
              )}
            >
              {target}
            </Link>
          </li>
        ))}

        <li>
          {page < lastPage ? (
            <Link
              href={buildHref(page + 1)}
              rel="next"
              className={buttonClasses("secondary", "sm")}
            >
              Siguiente
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(
                buttonClasses("secondary", "sm"),
                "pointer-events-none opacity-50",
              )}
            >
              Siguiente
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
