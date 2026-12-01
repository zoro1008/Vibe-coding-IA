import { Skeleton } from "@/components/ui/skeleton";

/** Carga de la confirmacion mientras se consulta el estado de la orden. */
export default function PaymentSuccessLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <header className="flex flex-col items-center gap-3">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>

      <span className="sr-only">Confirmando tu pago</span>
    </div>
  );
}
