"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * Instrumentacion de Core Web Vitals (LCP, CLS, INP, FCP, TTFB).
 *
 * En desarrollo imprime cada metrica en consola para poder iterar sin abrir
 * Lighthouse. En produccion no hace nada salvo que se defina un endpoint de
 * analitica, para no añadir peticiones que empeoren las propias metricas.
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[web-vitals] ${metric.name}: ${Math.round(metric.value)} (${metric.rating})`,
      );
    }
  });

  return null;
}
