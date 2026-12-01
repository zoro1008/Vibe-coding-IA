import type { Metadata } from "next";
import { Suspense } from "react";

import { OrdersList } from "@/components/orders/orders-list";
import { OrdersSkeleton } from "@/components/orders/orders-skeleton";
import { requireAuthToken, requireUser } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";
import { firstParam, toPositiveInt } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mis compras",
  description:
    "Historial de ordenes: numero, fecha, estado y total de cada compra.",
  robots: { index: false, follow: false },
};

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Historial de compras (ruta protegida).
 *
 * Doble barrera de seguridad:
 *   1. `middleware.ts` corta la peticion si no hay cookie de sesion.
 *   2. `requireUser()` valida el token contra `GET /me` (podria estar
 *      revocado) y redirige al login conservando el destino.
 *
 * La lectura vive en `<OrdersList>` bajo `<Suspense>`: la cabecera se envia de
 * inmediato y la tabla llega por streaming.
 */
export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  await requireUser(ROUTES.orders);
  const token = await requireAuthToken(ROUTES.orders);

  const params = await searchParams;
  const page = toPositiveInt(firstParam(params.page), 1);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Mis compras
        </h1>
        <p className="text-sm text-ink-muted">
          Consulta el numero de orden, la fecha, el estado del pago y el total.
        </p>
      </header>

      <Suspense key={page} fallback={<OrdersSkeleton />}>
        <OrdersList token={token} page={page} />
      </Suspense>
    </div>
  );
}
