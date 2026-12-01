import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga global (fallback de cualquier ruta sin `loading.tsx` propio). */
export default function RootLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-5 w-96 max-w-full" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <span className="sr-only">Cargando contenido</span>
    </div>
  );
}
