import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga del checkout mientras se recupera la orden desde la API. */
export default function CheckoutLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <header className="space-y-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="space-y-5 rounded-xl border border-line bg-surface p-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>

        <div className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-6 w-28" />
        </div>
      </div>

      <span className="sr-only">Preparando tu pago</span>
    </div>
  );
}
