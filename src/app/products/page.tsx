import type { Metadata } from "next";
import { Suspense } from "react";

import { CategoryFilter } from "@/components/products/category-filter";
import { ProductGrid } from "@/components/products/product-grid";
import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";
import { ProductSearch } from "@/components/products/product-search";
import { isProductCategory } from "@/lib/catalog";
import { publicEnv } from "@/lib/env";
import { ROUTES } from "@/lib/routes";
import { firstParam, toPositiveInt } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Catalogo de productos",
  description:
    "Explora el catalogo completo: perifericos, monitores, audio, almacenamiento, redes y mas. Precios actualizados y stock en tiempo real.",
  alternates: { canonical: ROUTES.products },
  openGraph: {
    title: "Catalogo de productos | NextShop",
    description:
      "Explora el catalogo completo de tecnologia con precios y stock actualizados.",
    url: ROUTES.products,
  },
};

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Catalogo publico (Server Component).
 *
 * El `fetch` ocurre en el servidor dentro de `<ProductGrid>`, envuelto en
 * `<Suspense>`: la cabecera, el buscador y los filtros se pintan de inmediato
 * y la rejilla llega por streaming con un esqueleto de la misma altura.
 *
 * La `key` del Suspense incluye los filtros para que el esqueleto vuelva a
 * aparecer en cada cambio de busqueda, categoria o pagina.
 */
export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const search = firstParam(params.search)?.trim() || undefined;
  const rawCategory = firstParam(params.category);
  const category = isProductCategory(rawCategory) ? rawCategory : undefined;
  const page = toPositiveInt(firstParam(params.page), 1);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Catalogo
        </h1>
        <p className="max-w-2xl text-sm text-ink-muted">
          Productos servidos por la API Laravel y renderizados en el servidor.
          Usa el buscador o filtra por categoria.
        </p>
      </header>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ProductSearch defaultValue={search ?? ""} />
        <CategoryFilter activeCategory={category} currentSearch={search} />
      </div>

      <Suspense
        key={`${search ?? ""}|${category ?? ""}|${page}`}
        fallback={<ProductGridSkeleton count={publicEnv.productsPerPage} />}
      >
        <ProductGrid
          filters={{
            ...(search ? { search } : {}),
            ...(category ? { category } : {}),
            page,
          }}
        />
      </Suspense>
    </div>
  );
}
