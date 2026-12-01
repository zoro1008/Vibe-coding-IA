/**
 * DTOs de la API (Laravel 12) — reflejan EXACTAMENTE el JSON de la respuesta.
 *
 * Fuente: `ecommerce-api/storage/api-docs/api-docs.json` (Swagger/OpenAPI 3.0)
 * complementado con los modelos Eloquent, porque el Swagger declara varias
 * respuestas como `type: object` sin propiedades.
 *
 * REGLA IMPORTANTE: Eloquent serializa los casts `decimal:2` como **string**
 * (`"24.99"`, no `24.99`). Por eso todos los importes se tipan como `string`
 * aqui y se normalizan a `number` en la capa de dominio (`src/types/*` +
 * mappers de `src/services`). Nunca se usa `any`.
 */

/** Envoltorio de paginacion de `LengthAwarePaginator` (Laravel). */
export interface PaginatedResponseDto<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  links: PaginationLinkDto[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface PaginationLinkDto {
  url: string | null;
  label: string;
  active: boolean;
}

/** Cuerpo de error estandar de la API (ver `bootstrap/app.php`). */
export interface ApiErrorResponseDto {
  message: string;
  errors?: Record<string, string[]>;
  error?: string;
}

/* ------------------------------------------------------------------ Products */

/** `GET /products` (items de `data`) y `GET /products/{product}`. */
export interface ProductDto {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  /** decimal(10,2) serializado como string. */
  price: string;
  stock: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/* ---------------------------------------------------------------------- Auth */

/** `GET /me` y propiedad `user` de login/registro. */
export interface UserDto {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Respuesta de `POST /login` (200) y `POST /register` (201). */
export interface AuthResponseDto {
  user: UserDto;
  /** Token personal de Sanctum en texto plano (`id|hash`). */
  token: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegisterRequestDto {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LogoutResponseDto {
  message: string;
}

/* -------------------------------------------------------------------- Orders */

/** Estados posibles de una orden (constantes de `App\Models\Order`). */
export const ORDER_STATUSES = [
  "pending",
  "paid",
  "failed",
  "cancelled",
] as const;

export type OrderStatusDto = (typeof ORDER_STATUSES)[number];

/** Estados de pago (constantes de `App\Models\Payment`, espejo de Stripe). */
export const PAYMENT_STATUSES = [
  "requires_payment_method",
  "requires_confirmation",
  "requires_action",
  "processing",
  "succeeded",
  "failed",
  "canceled",
] as const;

export type PaymentStatusDto = (typeof PAYMENT_STATUSES)[number];

export interface OrderItemDto {
  id: number;
  order_id: number;
  /** `nullOnDelete`: el producto pudo borrarse despues de la compra. */
  product_id: number | null;
  product_name: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
  created_at: string;
  updated_at: string;
  /** Solo viene en `GET /orders/{order}` (eager load `items.product`). */
  product?: ProductDto | null;
}

export interface PaymentDto {
  id: number;
  order_id: number;
  stripe_payment_intent_id: string | null;
  stripe_charge_id: string | null;
  amount: string;
  currency: string;
  status: PaymentStatusDto | string;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderDto {
  id: number;
  user_id: number;
  status: OrderStatusDto | string;
  total: string;
  currency: string;
  created_at: string;
  updated_at: string;
  /** Eager load `items` presente en index/store/show. */
  items?: OrderItemDto[];
  /** Eager load `payment`; puede ser null si Stripe fallo al inicializar. */
  payment?: PaymentDto | null;
}

export interface CreateOrderItemRequestDto {
  product_id: number;
  quantity: number;
}

export interface CreateOrderRequestDto {
  items: CreateOrderItemRequestDto[];
}

/** Respuesta 201 de `POST /orders`. */
export interface CreateOrderResponseDto {
  order: OrderDto;
  /** `client_secret` del PaymentIntent — unica oportunidad de obtenerlo. */
  client_secret: string | null;
}

/** Respuesta 502 de `POST /orders` cuando Stripe no responde. */
export interface CreateOrderStripeErrorDto extends ApiErrorResponseDto {
  order?: OrderDto;
}

/** Respuesta 200 de `POST /orders/{order}/confirm-payment`. */
export type ConfirmPaymentResponseDto = OrderDto;
