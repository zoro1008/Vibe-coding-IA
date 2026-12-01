"use client";

import { useEffect, useState } from "react";

/**
 * Retrasa la propagacion de un valor.
 *
 * Se usa en el buscador del catalogo: sin debounce, cada tecla provocaria una
 * navegacion y una peticion al servidor (INP y carga de red innecesarias).
 */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
