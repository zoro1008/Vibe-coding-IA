import { cn } from "@/lib/utils";

export interface SkeletonProps {
  className?: string;
}

/**
 * Bloque de carga. Siempre debe reservar el MISMO alto que el contenido final
 * para que el Suspense no provoque desplazamiento de layout (CLS).
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton rounded-md bg-surface-muted", className)}
    />
  );
}
