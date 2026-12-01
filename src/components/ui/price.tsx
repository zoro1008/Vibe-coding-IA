import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PriceProps {
  value: number;
  currency?: string;
  className?: string;
}

/**
 * Importe monetario. El formateo ocurre en el servidor y el `data-*` conserva
 * el valor crudo (util para depurar y para pruebas automatizadas).
 */
export function Price({ value, currency = "usd", className }: PriceProps) {
  return (
    <span
      data-amount={value.toFixed(2)}
      className={cn("tabular-nums", className)}
    >
      {formatCurrency(value, currency)}
    </span>
  );
}
