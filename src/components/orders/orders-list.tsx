import Link from "next/link";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Price } from "@/components/ui/price";
import { formatDate, toDateTimeAttribute } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { getOrders } from "@/services/orders.service";

export interface OrdersListProps {
  token: string;
  page?: number;
}

/**
 * Historial de compras (Server Component asincrono dentro de `<Suspense>`).
 *
 * Lee un endpoint protegido con el token de la cookie HttpOnly. La respuesta
 * va con `cache: "no-store"` (lo impone `http.service.ts`): son datos de un
 * usuario concreto y no deben entrar en el Data Cache compartido.
 */
export async function OrdersList({ token, page = 1 }: OrdersListProps) {
  const orders = await getOrders(token, { page });

  if (orders.items.length === 0) {
    return (
      <EmptyState
        icon="📦"
        title="Todavia no tienes compras"
        description="Cuando completes tu primera orden aparecera aqui con su numero, fecha, estado y total."
        action={
          <Link href={ROUTES.products} className={buttonClasses("primary")}>
            Explorar el catalogo
          </Link>
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      {/* Tabla real en escritorio: semantica correcta para lectores de pantalla. */}
      <table className="hidden w-full text-sm sm:table">
        <caption className="sr-only">
          Historial de compras del usuario autenticado
        </caption>

        <thead className="bg-surface-muted text-xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th scope="col" className="px-4 py-3 text-left font-semibold">
              Orden
            </th>
            <th scope="col" className="px-4 py-3 text-left font-semibold">
              Fecha
            </th>
            <th scope="col" className="px-4 py-3 text-left font-semibold">
              Estado
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Total
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {orders.items.map((order) => (
            <tr key={order.id}>
              <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
                {order.reference}
                <span className="block text-xs font-normal text-ink-subtle">
                  {order.itemCount}{" "}
                  {order.itemCount === 1 ? "articulo" : "articulos"}
                </span>
              </th>

              <td className="px-4 py-3 text-ink-muted">
                <time dateTime={toDateTimeAttribute(order.createdAt)}>
                  {formatDate(order.createdAt)}
                </time>
              </td>

              <td className="px-4 py-3">
                <OrderStatusBadge status={order.status} />
              </td>

              <td className="px-4 py-3 text-right font-semibold text-ink">
                <Price value={order.total} currency={order.currency} />
              </td>

              <td className="px-4 py-3 text-right">
                <Link
                  href={ROUTES.order(order.id)}
                  className="text-sm font-medium text-brand hover:underline"
                >
                  Ver detalle
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Tarjetas en movil: evita el scroll horizontal de una tabla estrecha. */}
      <ul className="divide-y divide-line sm:hidden">
        {orders.items.map((order) => (
          <li key={order.id} className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-ink">{order.reference}</span>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="flex items-center justify-between text-sm text-ink-muted">
              <time dateTime={toDateTimeAttribute(order.createdAt)}>
                {formatDate(order.createdAt)}
              </time>
              <Price
                value={order.total}
                currency={order.currency}
                className="font-semibold text-ink"
              />
            </div>

            <Link
              href={ROUTES.order(order.id)}
              className="inline-block text-sm font-medium text-brand hover:underline"
            >
              Ver detalle
            </Link>
          </li>
        ))}
      </ul>

      {orders.lastPage > 1 ? (
        <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 text-sm">
          <span className="text-ink-muted">
            Pagina {orders.page} de {orders.lastPage}
          </span>

          <div className="flex gap-2">
            {orders.hasPrevPage ? (
              <Link
                href={`${ROUTES.orders}?page=${orders.page - 1}`}
                className={buttonClasses("secondary", "sm")}
              >
                Anterior
              </Link>
            ) : null}

            {orders.hasNextPage ? (
              <Link
                href={`${ROUTES.orders}?page=${orders.page + 1}`}
                className={buttonClasses("secondary", "sm")}
              >
                Siguiente
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
