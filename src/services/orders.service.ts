import { apiFetch, buildQueryString } from "@/services/http.service";
import { toOrder, toPaginated } from "@/services/mappers";
import type {
  ConfirmPaymentResponseDto,
  CreateOrderItemRequestDto,
  CreateOrderResponseDto,
  OrderDto,
  PaginatedResponseDto,
} from "@/types/api";
import type { Paginated } from "@/types/common";
import type { Order, OrderDraft } from "@/types/order";

/**
 * Ordenes y pagos (todos los endpoints requieren token Sanctum).
 *
 * Endpoints (Swagger):
 *   GET  /orders
 *   POST /orders                        -> { order, client_secret }
 *   GET  /orders/{order}
 *   POST /orders/{order}/confirm-payment
 *
 * Todas las respuestas van con `cache: "no-store"` (lo fuerza
 * `http.service.ts` al detectar el token): son datos por usuario.
 */

export async function getOrders(
  token: string,
  options: { page?: number; perPage?: number } = {},
): Promise<Paginated<Order>> {
  const query = buildQueryString({
    page: options.page ?? 1,
    per_page: options.perPage ?? 15,
  });

  const dto = await apiFetch<PaginatedResponseDto<OrderDto>>(
    `/orders${query}`,
    { token },
  );

  return toPaginated(dto, toOrder);
}

/** Detalle de una orden propia (403 si pertenece a otro usuario). */
export async function getOrderById(
  token: string,
  orderId: number,
): Promise<Order> {
  const dto = await apiFetch<OrderDto>(`/orders/${orderId}`, { token });

  return toOrder(dto);
}

/**
 * Crea la orden y, con ella, el PaymentIntent de Stripe.
 *
 * El `client_secret` que devuelve la API es la UNICA via para cobrar esa orden:
 * ningun GET posterior lo expone, por eso el caller debe persistirlo
 * (cookie HttpOnly) hasta que el pago termine.
 */
export async function createOrder(
  token: string,
  items: CreateOrderItemRequestDto[],
): Promise<OrderDraft> {
  const dto = await apiFetch<CreateOrderResponseDto>("/orders", {
    method: "POST",
    token,
    body: { items },
  });

  return {
    order: toOrder(dto.order),
    clientSecret: dto.client_secret,
  };
}

/**
 * Sincroniza el estado del pago con Stripe y devuelve la orden actualizada.
 * Es la red de seguridad del webhook: si Stripe no ha notificado todavia,
 * esta llamada consulta el PaymentIntent en el momento.
 */
export async function confirmOrderPayment(
  token: string,
  orderId: number,
): Promise<Order> {
  const dto = await apiFetch<ConfirmPaymentResponseDto>(
    `/orders/${orderId}/confirm-payment`,
    { method: "POST", token },
  );

  return toOrder(dto);
}
