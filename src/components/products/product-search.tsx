"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { Spinner } from "@/components/ui/spinner";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ROUTES } from "@/lib/routes";

export interface ProductSearchProps {
  /** Valor inicial tomado de la URL (renderizado en el servidor). */
  defaultValue: string;
}

/**
 * Buscador del catalogo.
 *
 * - Es un `<form method="get">` real: sin JavaScript, pulsar Enter navega a
 *   `/products?search=...` y el Server Component responde igual.
 * - Con JavaScript, el debounce (350 ms) evita una peticion por tecla.
 * - `router.replace(..., { scroll: false })` no acumula entradas en el
 *   historial ni mueve la pagina mientras se escribe.
 */
export function ProductSearch({ defaultValue }: ProductSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();
  const debouncedValue = useDebouncedValue(value, 350);
  const lastPushed = useRef(defaultValue);

  useEffect(() => {
    if (debouncedValue === lastPushed.current) return;
    lastPushed.current = debouncedValue;

    const params = new URLSearchParams(searchParams.toString());

    if (debouncedValue.trim()) {
      params.set("search", debouncedValue.trim());
    } else {
      params.delete("search");
    }

    // Una busqueda nueva siempre vuelve a la primera pagina.
    params.delete("page");

    const query = params.toString();

    startTransition(() => {
      router.replace(query ? `${ROUTES.products}?${query}` : ROUTES.products, {
        scroll: false,
      });
    });
  }, [debouncedValue, router, searchParams]);

  return (
    <form
      action={ROUTES.products}
      method="get"
      role="search"
      className="relative w-full sm:max-w-xs"
      onSubmit={(event) => {
        // Con JS activo la navegacion ya la gestiona el efecto anterior.
        event.preventDefault();
      }}
    >
      <label htmlFor="product-search" className="sr-only">
        Buscar productos por nombre
      </label>

      <input
        id="product-search"
        name="search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Buscar productos..."
        autoComplete="off"
        className="h-11 w-full rounded-lg border border-line-strong bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>

      {isPending ? (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle">
          <Spinner label="Buscando" />
        </span>
      ) : null}
    </form>
  );
}
