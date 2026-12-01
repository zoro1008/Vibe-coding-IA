import { deriveCategory } from "@/lib/catalog";
import { formatOrderReference } from "@/lib/format";
import { parseDecimal } from "@/lib/utils";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type OrderDto,
  type OrderItemDto,
  type PaginatedResponseDto,
  type PaymentDto,
  type ProductDto,
  type UserDto,
} from "@/types/api";
import type { Paginated } from "@/types/common";
import type { Order, OrderItem, OrderStatus, Payment } from "@/types/order";
import type { Product } from "@/types/product";
import type { User } from "@/types/user";

/**
 * Anti-corruption layer: traduce los DTO de la API al modelo de dominio del
 * frontend. Aqui —y solo aqui— se convierten los decimales que Laravel
 * serializa como string, se renombra `snake_case` a `camelCase` y se validan
 * los enums. Si la API cambia, este es el unico archivo que se toca.
 */

export function toProduct(dto: ProductDto): Product {
  const price = parseDecimal(dto.price);

  return {
    id: dto.id,
    name: dto.name,
    slug: dto.slug,
    description: dto.description,
    price,
    stock: dto.stock,
    imageUrl: dto.image_url,
    isActive: dto.is_active,
    category: deriveCategory(dto.name, dto.description),
    inStock: dto.stock > 0,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export function toUser(dto: UserDto): User {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    emailVerifiedAt: dto.email_verified_at,
    createdAt: dto.created_at,
  };
}

function toOrderStatus(value: string): OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value)
    ? (value as OrderStatus)
    : "pending";
}

function toPaymentStatus(value: string): Payment["status"] {
  return (PAYMENT_STATUSES as readonly string[]).includes(value)
    ? (value as Payment["status"])
    : "requires_payment_method";
}

export function toOrderItem(dto: OrderItemDto): OrderItem {
  return {
    id: dto.id,
    productId: dto.product_id,
    productName: dto.product_name,
    unitPrice: parseDecimal(dto.unit_price),
    quantity: dto.quantity,
    subtotal: parseDecimal(dto.subtotal),
    imageUrl: dto.product?.image_url ?? null,
  };
}

export function toPayment(dto: PaymentDto): Payment {
  return {
    id: dto.id,
    stripePaymentIntentId: dto.stripe_payment_intent_id,
    stripeChargeId: dto.stripe_charge_id,
    amount: parseDecimal(dto.amount),
    currency: dto.currency,
    status: toPaymentStatus(String(dto.status)),
    paymentMethod: dto.payment_method,
    paidAt: dto.paid_at,
  };
}

export function toOrder(dto: OrderDto): Order {
  const items = (dto.items ?? []).map(toOrderItem);

  return {
    id: dto.id,
    reference: formatOrderReference(dto.id),
    status: toOrderStatus(String(dto.status)),
    total: parseDecimal(dto.total),
    currency: dto.currency,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    items,
    payment: dto.payment ? toPayment(dto.payment) : null,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
  };
}

/** Normaliza el paginador de Laravel a una forma agnostica del backend. */
export function toPaginated<TDto, TDomain>(
  dto: PaginatedResponseDto<TDto>,
  map: (item: TDto) => TDomain,
): Paginated<TDomain> {
  return {
    items: (dto.data ?? []).map(map),
    page: dto.current_page,
    perPage: dto.per_page,
    lastPage: dto.last_page,
    total: dto.total,
    hasPrevPage: dto.current_page > 1,
    hasNextPage: dto.current_page < dto.last_page,
  };
}
