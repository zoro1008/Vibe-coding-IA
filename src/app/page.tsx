import Link from "next/link";
import { Suspense } from "react";

import { ProductCard } from "@/components/products/product-card";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/lib/routes";
import { getFeaturedProducts } from "@/services/products.service";

/**
 * Portada.
 *
 * El bloque de destacados es un Server Component asincrono dentro de
 * `<Suspense>`: el hero (candidato a LCP) se envia al instante y los productos
 * llegan por streaming sin bloquear el render inicial.
 */
async function FeaturedProducts() {
  let products;

  try {
    products = await getFeaturedProducts(3);
  } catch {
    // Degradacion elegante: la portada es estatica (ISR) y debe poder
    // construirse y servirse aunque la API no este disponible. El resto de la
    // pagina sigue siendo util y se recupera sola en la siguiente
    // revalidacion.
    return (
      <Alert variant="warning" title="Catalogo temporalmente no disponible">
        No pudimos cargar los productos destacados. Intenta entrar al catalogo
        completo en unos momentos.
      </Alert>
    );
  }

  if (products.length === 0) return null;

  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          <ProductCard product={product} priority={index === 0} />
        </li>
      ))}
    </ul>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-[26rem] w-full rounded-xl" />
      ))}
    </div>
  );
}

const STEPS = [
  {
    title: "1. Explora el catalogo",
    description:
      "Productos servidos desde la API Laravel y renderizados en el servidor para una carga inmediata.",
  },
  {
    title: "2. Arma tu carrito",
    description:
      "Agrega, ajusta cantidades o vacia el carrito. Se conserva en tu navegador entre visitas.",
  },
  {
    title: "3. Paga con Stripe",
    description:
      "La orden se crea en la API y el cobro se procesa con Stripe. Tus datos de tarjeta nunca tocan este sitio.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="grid gap-8 rounded-2xl border border-line bg-surface px-6 py-12 sm:px-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div className="space-y-5">
          <span className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-ink">
            Next.js 16 · App Router · Laravel 12
          </span>

          <h1 className="text-balance text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Tecnologia lista para enviar, con pago seguro en tres pasos
          </h1>

          <p className="max-w-xl text-pretty text-base text-ink-muted">
            Catalogo publico renderizado en el servidor, carrito persistente,
            ordenes creadas con Server Actions y cobro mediante Stripe. Todo
            tipado de extremo a extremo con TypeScript estricto.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href={ROUTES.products}
              className={buttonClasses("primary", "lg")}
            >
              Ver catalogo
            </Link>
            <Link
              href={ROUTES.orders}
              className={buttonClasses("secondary", "lg")}
            >
              Mis compras
            </Link>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4">
          {[
            { label: "Renderizado", value: "Servidor" },
            { label: "Pagos", value: "Stripe" },
            { label: "Sesion", value: "Cookie HttpOnly" },
            { label: "Tipado", value: "Strict" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-line bg-surface-muted p-4"
            >
              <dt className="text-xs uppercase tracking-wide text-ink-subtle">
                {item.label}
              </dt>
              <dd className="mt-1 text-lg font-semibold text-ink">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="featured-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="featured-heading"
              className="text-2xl font-semibold tracking-tight text-ink"
            >
              Productos destacados
            </h2>
            <p className="text-sm text-ink-muted">
              Lo mas reciente del catalogo.
            </p>
          </div>

          <Link
            href={ROUTES.products}
            className="text-sm font-medium text-brand hover:underline"
          >
            Ver todo el catalogo →
          </Link>
        </div>

        <Suspense fallback={<FeaturedSkeleton />}>
          <FeaturedProducts />
        </Suspense>
      </section>

      <section aria-labelledby="how-heading" className="space-y-6">
        <h2
          id="how-heading"
          className="text-2xl font-semibold tracking-tight text-ink"
        >
          Como funciona la compra
        </h2>

        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.title}
              className="rounded-xl border border-line bg-surface p-5"
            >
              <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
