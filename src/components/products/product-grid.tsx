import Link from "next/link";

import { Pagination } from "@/components/products/pagination";
import { ProductCard } from "@/components/products/product-card";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/routes";
import { getCatalogPage } from "@/services/products.service";
import type { ProductListFilters } from "@/types/product";

export interface ProductGridProps {
  filters: ProductListFilters;
}

/**
 * Listado del catalogo (Server Component asincrono).
 *
 * Se renderiza dentro de un `<Suspense>` en `/products`: la cabecera, el
 * buscador y los filtros se envian al navegador de inmediato y la rejilla
 * aparece en cuanto responde la API, con un esqueleto de la MISMA altura
 * mientras llega (sin salto de layout).
 *
 * Si la API falla, la excepcion sube al `error.tsx` de la ruta.
 */
export async function ProductGrid({ filters }: ProductGridProps) {
  const page = await getCatalogPage(filters);

  if (page.items.length === 0) {
    return (
      <EmptyState
        icon="🔍"
        title="No encontramos productos"
        description={
          filters.search
            ? `Ningun producto coincide con "${filters.search}". Prueba con otro termino o quita los filtros.`
            : "No hay productos que coincidan con los filtros seleccionados."
        }
        action={
          <Link href={ROUTES.products} className={buttonClasses("primary")}>
            Ver todo el catalogo
          </Link>
        }
      />
    );
  }

  const from = (page.page - 1) * page.perPage + 1;
  const to = from + page.items.length - 1;

  return (
    <div className="space-y-8">
      <p className="text-sm text-ink-muted" aria-live="polite">
        Mostrando <strong className="text-ink">{from}</strong>–
        <strong className="text-ink">{to}</strong> de{" "}
        <strong className="text-ink">{page.total}</strong>{" "}
        {page.total === 1 ? "producto" : "productos"}
      </p>

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {page.items.map((product, index) => (
          <li key={product.id} className="flex">
            {/* Las 3 primeras imagenes son candidatas a LCP: sin lazy load. */}
            <ProductCard product={product} priority={index < 3} />
          </li>
        ))}
      </ul>

      <Pagination
        page={page.page}
        lastPage={page.lastPage}
        basePath={ROUTES.products}
        params={{
          ...(filters.search ? { search: filters.search } : {}),
          ...(filters.category ? { category: filters.category } : {}),
        }}
      />
    </div>
  );
}
