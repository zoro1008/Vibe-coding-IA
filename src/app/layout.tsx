import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WebVitals } from "@/components/web-vitals";
import { CartProvider } from "@/context/cart-context";
import { publicEnv } from "@/lib/env";

import "./globals.css";

/**
 * Metadata global.
 *
 * `metadataBase` permite que las rutas declaren imagenes y canonical con rutas
 * relativas; Next.js las convierte en absolutas (requisito de Open Graph).
 */
export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: "NextShop — Tienda en linea",
    template: "%s | NextShop",
  },
  description:
    "Catalogo de tecnologia con compra en linea, pago seguro con Stripe e historial de ordenes. Construido con Next.js 16 y una API REST Laravel 12.",
  applicationName: "NextShop",
  authors: [{ name: "NextShop" }],
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "NextShop",
    title: "NextShop — Tienda en linea",
    description:
      "Catalogo de tecnologia con compra en linea y pago seguro con Stripe.",
    url: publicEnv.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "NextShop — Tienda en linea",
    description:
      "Catalogo de tecnologia con compra en linea y pago seguro con Stripe.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Tema unico oscuro: un solo color de barra de navegador.
  themeColor: "#070f0c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-brand-contrast"
        >
          Saltar al contenido
        </a>

        {/*
          El carrito envuelve toda la aplicacion porque la cabecera (contador)
          y las paginas de catalogo/carrito lo comparten. El provider es el
          unico Client Component del layout: el resto se renderiza en servidor.
        */}
        <CartProvider>
          <SiteHeader />

          <main
            id="contenido"
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10"
          >
            {children}
          </main>

          <SiteFooter />
        </CartProvider>

        <WebVitals />
      </body>
    </html>
  );
}
