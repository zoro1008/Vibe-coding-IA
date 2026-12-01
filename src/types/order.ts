import type { OrderStatusDto, PaymentStatusDto } from "@/types/api";

/** Modelos de dominio de ordenes y pagos (importes como `number`). */

export type OrderStatus = OrderStatusDto;
export type PaymentStatus = PaymentStatusDto;

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  /** Imagen del producto si la API la incluyo (`items.product`). */
  imageUrl: string | null;
}

export interface Payment {
  id: number;
  stripePaymentIntentId: string | null;
  stripeChargeId: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: string | null;
  paidAt: string | null;
}

export interface Order {
  id: number;
  /** Numero de orden legible para el usuario (`ORD-000123`). */
  reference: string;
  status: OrderStatus;
  total: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  payment: Payment | null;
  /** Cantidad total de unidades compradas. */
  itemCount: number;
}

/** Resultado de crear una orden: incluye el secreto de pago de Stripe. */
export interface OrderDraft {
  order: Order;
  clientSecret: string | null;
}
