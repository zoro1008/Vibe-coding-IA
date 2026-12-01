import type { MetadataRoute } from "next";

import { publicEnv } from "@/lib/env";

/** `/robots.txt` generado por Next.js. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products"],
        // Rutas privadas o sin valor para un buscador.
        disallow: [
          "/api/",
          "/cart",
          "/checkout",
          "/orders",
          "/profile",
          "/payment/",
          "/login",
          "/register",
        ],
      },
    ],
    sitemap: `${publicEnv.siteUrl}/sitemap.xml`,
    host: publicEnv.siteUrl,
  };
}
