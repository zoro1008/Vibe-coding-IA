import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type AlertVariant = "error" | "success" | "warning" | "info";

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  error: "bg-danger-soft text-danger border-danger/30",
  success: "bg-success-soft text-success border-success/30",
  warning: "bg-warning-soft text-warning border-warning/30",
  info: "bg-info-soft text-info border-info/30",
};

const VARIANT_ICONS: Record<AlertVariant, string> = {
  error: "!",
  success: "✓",
  warning: "!",
  info: "i",
};

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Mensaje de estado. Los errores usan `role="alert"` (anuncio inmediato) y el
 * resto `role="status"` (anuncio cortes) para no interrumpir al usuario.
 */
export function Alert({
  variant = "info",
  title,
  children,
  className,
}: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold"
      >
        {VARIANT_ICONS[variant]}
      </span>

      <div className="space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="text-ink-muted">{children}</div> : null}
      </div>
    </div>
  );
}
