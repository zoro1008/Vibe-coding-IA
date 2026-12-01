import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/products/add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { ROUTES } from "@/lib/routes";
import type { Product } from "@/types/product";

export interface ProductCardProps {
  product: Product;
  /**
   * `true` para las primeras tarjetas visibles: carga la imagen con prioridad
   * y sin lazy loading porque es la candidata a LCP. El resto se carga en
   * diferido.
   */
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  return (
    // `w-full` es necesario porque el <li> contenedor es flex: sin el, la
    // tarjeta se ajustaria a su contenido y las columnas quedarian desiguales.
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:shadow-md">
      <Link
        href={ROUTES.product(product.id)}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/3] overflow-hidden bg-surface-muted"
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt=""
            fill
            // `sizes` evita descargar una imagen de 1200px para un hueco de
            // 380px: es la optimizacion de LCP mas rentable del catalogo.
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
        ) : (
          <span className="flex h-full items-center justify-center text-3xl text-ink-subtle">
            📦
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <Badge tone="brand">{product.category}</Badge>

          {product.inStock ? (
            <span className="text-xs text-ink-subtle">
              {product.stock} disponibles
            </span>
          ) : (
            <Badge tone="danger">Sin stock</Badge>
          )}
        </div>

        <h3 className="text-sm font-semibold text-ink">
          <Link
            href={ROUTES.product(product.id)}
            className="hover:text-brand"
          >
            {product.name}
          </Link>
        </h3>

        {product.description ? (
          <p className="line-clamp-2 text-xs text-ink-muted">
            {product.description}
          </p>
        ) : null}

        <Price
          value={product.price}
          className="mt-auto text-lg font-semibold text-ink"
        />

        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.product(product.id)}
            className={buttonClasses("secondary", "sm", "flex-1")}
          >
            Ver detalle
          </Link>

          <AddToCartButton product={product} size="sm" />
        </div>
      </div>
    </article>
  );
}
