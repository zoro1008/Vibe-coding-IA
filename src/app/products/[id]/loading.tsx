import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga de la ficha de producto (misma reticula que la pagina real). */
export default function ProductDetailLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <Skeleton className="h-5 w-64" />

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-6 w-36 rounded-full" />
            </div>
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-9 w-32" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>

          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>

      <span className="sr-only">Cargando detalle del producto</span>
    </div>
  );
}
