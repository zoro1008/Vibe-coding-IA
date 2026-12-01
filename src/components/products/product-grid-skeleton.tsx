import { Skeleton } from "@/components/ui/skeleton";

export interface ProductGridSkeletonProps {
  /** Debe coincidir con los productos por pagina para no provocar CLS. */
  count?: number;
}

/**
 * Esqueleto del catalogo. Reproduce la estructura exacta de `ProductCard`
 * (imagen 4:3 + 5 lineas) para que al sustituirse por el contenido real el
 * layout no se desplace (CLS ≈ 0).
 */
export function ProductGridSkeleton({ count = 8 }: ProductGridSkeletonProps) {
  return (
    <div className="space-y-8">
      <Skeleton className="h-5 w-48" />

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <li key={index}>
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-6 w-24" />
                <div className="flex gap-2">
                  <Skeleton className="h-9 flex-1" />
                  <Skeleton className="h-9 w-24" />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
