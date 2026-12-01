import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { publicEnv } from "@/lib/env";

/**
 * Estado de carga del catalogo.
 *
 * Se muestra al navegar hacia `/products`, antes de que el Server Component
 * empiece a transmitir. Reproduce la estructura completa de la pagina
 * (titulo + filtros + rejilla) para que no haya reflow al llegar el contenido.
 */
export default function ProductsLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <header className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </header>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-11 w-full sm:max-w-xs" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      </div>

      <ProductGridSkeleton count={publicEnv.productsPerPage} />

      <span className="sr-only">Cargando catalogo de productos</span>
    </div>
  );
}
