import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  /** Mensajes de error del campo (Zod o Laravel). */
  errors?: string[];
  hint?: string;
}

/**
 * Campo de formulario accesible: `label` asociada, `aria-invalid` y
 * `aria-describedby` apuntando al error/ayuda para que un lector de pantalla
 * anuncie el problema.
 */
export function TextField({
  label,
  name,
  errors,
  hint,
  className,
  id,
  ...props
}: TextFieldProps) {
  const fieldId = id ?? name;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const hasError = Boolean(errors && errors.length > 0);

  const describedBy =
    [hasError ? errorId : null, hint ? hintId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-ink">
        {label}
      </label>

      <input
        id={fieldId}
        name={name}
        aria-invalid={hasError || undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-11 w-full rounded-lg border bg-surface px-3 text-sm text-ink transition-colors placeholder:text-ink-subtle",
          hasError ? "border-danger" : "border-line-strong",
          className,
        )}
        {...props}
      />

      {hint ? (
        <p id={hintId} className="text-xs text-ink-subtle">
          {hint}
        </p>
      ) : null}

      {hasError ? (
        <p id={errorId} className="text-xs font-medium text-danger">
          {errors?.join(" ")}
        </p>
      ) : null}
    </div>
  );
}
