import type { NextConfig } from "next";

/**
 * Las imágenes de los productos las sirve la propia API de Laravel
 * (`asset("images/products/<slug>.jpg")`), por lo que el host de la API debe
 * estar autorizado en `images.remotePatterns` para poder usar `next/image`.
 *
 * Se deriva del mismo `NEXT_PUBLIC_API_URL` que consume la aplicación para no
 * duplicar configuración, y se admiten orígenes extra (CDN, S3, etc.) mediante
 * `NEXT_PUBLIC_IMAGE_ORIGINS` separados por comas.
 */
function buildRemotePatterns(): NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
> {
  const origins = new Set<string>();

  const candidates = [
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
    ...(process.env.NEXT_PUBLIC_IMAGE_ORIGINS ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  ];

  for (const candidate of candidates) {
    try {
      origins.add(new URL(candidate).origin);
    } catch {
      // Un origen mal formado no debe romper el build: simplemente se ignora.
    }
  }

  return [...origins].map((origin) => {
    const url = new URL(origin);

    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: "/**",
    };
  });
}

/**
 * Next.js 16 bloquea por seguridad (SSRF) la optimizacion de imagenes cuyo
 * host resuelve a una IP privada. En desarrollo la API vive en
 * `http://localhost:8000` y sirve las fotos de los productos, por lo que hay
 * que permitirlo EXPLICITAMENTE... pero solo en ese caso: si la API apunta a
 * un dominio publico, el permiso se desactiva solo y no queda un agujero
 * abierto en produccion.
 */
function apiHostIsLocal(): boolean {
  const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"];

  try {
    const { hostname } = new URL(
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
    );

    return (
      LOCAL_HOSTNAMES.includes(hostname) ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".test")
    );
  } catch {
    return false;
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // `output: "standalone"` sólo en Docker/CI (ver Dockerfile), para que
  // `next start` en local siga funcionando sin pasos extra.
  ...(process.env.BUILD_STANDALONE === "true"
    ? { output: "standalone" as const }
    : {}),

  images: {
    remotePatterns: buildRemotePatterns(),
    // AVIF primero: ~20-30 % menos bytes que WebP y mejora directa del LCP.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Solo activo mientras la API corre en localhost (ver `apiHostIsLocal`).
    dangerouslyAllowLocalIP: apiHostIsLocal(),
  },

  experimental: {
    // Reduce el JS enviado al cliente al importar sólo lo usado de estas libs.
    optimizePackageImports: ["@stripe/react-stripe-js"],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
