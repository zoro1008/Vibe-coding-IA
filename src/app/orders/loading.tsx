import { OrdersSkeleton } from "@/components/orders/orders-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga del historial de compras. */
export default function OrdersLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <header className="space-y-2">
        <Skeleton className="h-9 w-52" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </header>

      <OrdersSkeleton />

      <span className="sr-only">Cargando tu historial de compras</span>
    </div>
  );
}
