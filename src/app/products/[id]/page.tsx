import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartButton } from "@/components/products/add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { isApiError } from "@/lib/errors";
import { formatCurrency } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { toPositiveInt, truncate } from "@/lib/utils";
import { getProductById } from "@/services/products.service";
import type { Product } from "@/types/product";

interface ProductPageProps {
  /** En Next.js 15+ los `params` son una promesa. */
  params: Promise<{ id: string }>;
}

/**
 * Carga el producto o lanza `notFound()`.
 *
 * Se usa tanto en `generateMetadata` como en la pagina: Next.js deduplica el
 * `fetch` (misma URL, mismas opciones de cache), asi que la API recibe UNA
 * sola peticion por render.
 */
async function loadProduct(rawId: string): Promise<Product> {
  const id = toPositiveInt(rawId, 0);

  if (id === 0) notFound();

  try {
    return await getProductById(id);
  } catch (error) {
    if (isApiError(error) && error.isNotFound) notFound();

    // Cualquier otro fallo (red, 5xx) sube al `error.tsx` del segmento.
    throw error;
  }
}

/**
 * Metadata dinamica para SEO: titulo, descripcion e imagen principal del
 * producto, mas Open Graph y Twitter Card.
 *
 * Aqui NO se llama a `notFound()`: el control de flujo de la navegacion es
 * responsabilidad del componente de pagina. Si `generateMetadata` abortara la
 * peticion, Next.js ya no podria fijar el codigo 404 correctamente.
 */
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const productId = toPositiveInt(id, 0);

  let product: Product;

  try {
    product = await getProductById(productId);
  } catch {
    return {
      title: "Producto no encontrado",
      description: "El producto solicitado no esta disponible en el catalogo.",
      robots: { index: false, follow: true },
    };
  }

  const description = product.description
    ? truncate(product.description, 155)
    : `${product.name} disponible en NextShop por ${formatCurrency(product.price)}.`;

  const images = product.imageUrl
    ? [{ url: product.imageUrl, alt: product.name, width: 1200, height: 900 }]
    : [];

  return {
    title: product.name,
    description,
    alternates: { canonical: ROUTES.product(product.id) },
    openGraph: {
      type: "website",
      title: `${product.name} | NextShop`,
      description,
      url: ROUTES.product(product.id),
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | NextShop`,
      description,
      ...(product.imageUrl ? { images: [product.imageUrl] } : {}),
    },
    other: {
      "product:price:amount": product.price.toFixed(2),
      "product:price:currency": "USD",
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await loadProduct(id);

  // Datos estructurados: mejora la presentacion en buscadores (rich results).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: product.imageUrl ?? undefined,
    sku: product.slug,
    category: product.category,
    offers: {
      "@type": "Offer",
      price: product.price.toFixed(2),
      priceCurrency: "USD",
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="space-y-8">
      <nav aria-label="Ruta de navegacion" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href={ROUTES.home} className="hover:text-ink">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={ROUTES.products} className="hover:text-ink">
              Catalogo
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <span className="font-medium text-ink">{product.name}</span>
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-surface-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              // Imagen principal = elemento LCP de esta ruta.
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-full items-center justify-center text-5xl text-ink-subtle"
            >
              📦
            </span>
          )}
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{product.category}</Badge>

              {product.inStock ? (
                <Badge tone="success">
                  {product.stock} unidades disponibles
                </Badge>
              ) : (
                <Badge tone="danger">Sin stock</Badge>
              )}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-ink">
              {product.name}
            </h1>

            <Price
              value={product.price}
              className="block text-3xl font-bold text-ink"
            />
          </div>

          {product.description ? (
            <p className="text-pretty text-sm leading-relaxed text-ink-muted">
              {product.description}
            </p>
          ) : null}

          <div className="rounded-xl border border-line bg-surface p-5">
            <AddToCartButton product={product} withQuantity />
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-5 text-sm">
            <dt className="text-ink-muted">Codigo</dt>
            <dd className="text-right font-medium text-ink">{product.slug}</dd>

            <dt className="text-ink-muted">Categoria</dt>
            <dd className="text-right font-medium text-ink">
              {product.category}
            </dd>

            <dt className="text-ink-muted">Disponibilidad</dt>
            <dd className="text-right font-medium text-ink">
              {product.inStock ? "En existencia" : "Agotado"}
            </dd>
          </dl>

          <Link
            href={ROUTES.products}
            className={buttonClasses("link", "md", "text-sm")}
          >
            ← Volver al catalogo
          </Link>
        </div>
      </div>

      <script
        type="application/ld+json"
        // Contenido generado en el servidor a partir de datos de la API.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
