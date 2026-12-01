import type { MetadataRoute } from "next";

import { publicEnv } from "@/lib/env";
import { ROUTES } from "@/lib/routes";
import { getAllProductIds } from "@/services/products.service";

/**
 * `/sitemap.xml` con la portada, el catalogo y cada ficha de producto.
 *
 * Si la API no esta disponible se devuelve solo la parte estatica: un sitemap
 * incompleto es mucho mejor que un build roto.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${publicEnv.siteUrl}${ROUTES.home}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${publicEnv.siteUrl}${ROUTES.products}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  try {
    const ids = await getAllProductIds();

    return [
      ...staticRoutes,
      ...ids.map((id) => ({
        url: `${publicEnv.siteUrl}${ROUTES.product(id)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
