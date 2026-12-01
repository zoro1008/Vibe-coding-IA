import { NextResponse } from "next/server";

import { publicEnv } from "@/lib/env";
import { isApiError } from "@/lib/errors";
import { apiFetch } from "@/services/http.service";

/**
 * `GET /api/health`
 *
 * Comprobacion de salud para despliegue/CI: verifica que el frontend esta en
 * pie y que puede alcanzar la API Laravel. Devuelve 503 si la API no responde,
 * para que un orquestador (Docker, Kubernetes, Render) no marque como lista
 * una instancia incapaz de servir el catalogo.
 */
export async function GET(): Promise<NextResponse> {
  const startedAt = Date.now();

  try {
    await apiFetch<unknown>("/products?per_page=1", {
      cache: { revalidate: 0 },
    });

    return NextResponse.json(
      {
        status: "ok",
        api: { url: publicEnv.apiUrl, reachable: true },
        latencyMs: Date.now() - startedAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "degraded",
        api: {
          url: publicEnv.apiUrl,
          reachable: false,
          status: isApiError(error) ? error.status : null,
        },
        latencyMs: Date.now() - startedAt,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
