import type { Product } from "@/types/product";

/**
 * Linea del carrito. Se guarda una copia del precio/nombre para poder mostrar
 * el carrito sin volver a pedir cada producto, pero el precio REAL siempre lo
 * recalcula la API al crear la orden: el carrito del cliente nunca es la
 * fuente de verdad economica.
 */
export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
  /** Stock conocido en el momento de agregar, para limitar la cantidad. */
  stock: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
}

export interface CartState {
  items: CartItem[];
  /** `false` hasta que se hidrata desde `localStorage`. */
  isReady: boolean;
}

export interface CartContextValue extends CartState, CartTotals {
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getQuantity: (productId: number) => number;
}
