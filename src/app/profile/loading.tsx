import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <header className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <Skeleton className="h-72 w-full rounded-xl" />

        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>

      <span className="sr-only">Cargando tu perfil</span>
    </div>
  );
}
