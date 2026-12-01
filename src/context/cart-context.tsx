"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

import { clamp } from "@/lib/utils";
import type { CartContextValue, CartItem, CartState } from "@/types/cart";
import type { Product } from "@/types/product";

/**
 * Estado del carrito con Context API + useReducer (requisito: sin Redux,
 * Zustand, React Query ni SWR).
 *
 * Decisiones:
 *  - `useReducer` concentra las transiciones validas en un solo lugar: es
 *    imposible dejar el carrito en un estado incoherente desde la UI.
 *  - Persistencia OPCIONAL en `localStorage`. Solo se guardan datos de
 *    catalogo (id, nombre, precio, imagen); NUNCA credenciales ni tokens.
 *  - La hidratacion ocurre en un efecto, no en el render inicial, para que el
 *    HTML del servidor y el del cliente coincidan (sin errores de hidratacion).
 *  - El valor del contexto va memoizado: cambiar de pagina no re-renderiza a
 *    todos los consumidores sin necesidad (mejor INP).
 */

const STORAGE_KEY = "ecommerce.cart.v1";
const MAX_QUANTITY_PER_ITEM = 99;

type CartAction =
  | { type: "hydrate"; items: CartItem[] }
  | { type: "add"; item: CartItem }
  | { type: "remove"; productId: number }
  | { type: "updateQuantity"; productId: number; quantity: number }
  | { type: "clear" };

const INITIAL_STATE: CartState = { items: [], isReady: false };

function maxQuantityFor(item: Pick<CartItem, "stock">): number {
  // Si el stock conocido es 0 (o desconocido) se permite 1 unidad: la API es
  // la autoridad final y rechazara la orden si no hay existencias.
  return item.stock > 0
    ? Math.min(item.stock, MAX_QUANTITY_PER_ITEM)
    : MAX_QUANTITY_PER_ITEM;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { items: action.items, isReady: true };

    case "add": {
      const existing = state.items.find(
        (item) => item.productId === action.item.productId,
      );

      if (!existing) {
        return {
          ...state,
          items: [
            ...state.items,
            {
              ...action.item,
              quantity: clamp(
                action.item.quantity,
                1,
                maxQuantityFor(action.item),
              ),
            },
          ],
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.item.productId
            ? {
                // Se refrescan precio/stock con el dato mas reciente del
                // catalogo, conservando la cantidad acumulada.
                ...item,
                price: action.item.price,
                stock: action.item.stock,
                imageUrl: action.item.imageUrl,
                quantity: clamp(
                  item.quantity + action.item.quantity,
                  1,
                  maxQuantityFor(action.item),
                ),
              }
            : item,
        ),
      };
    }

    case "remove":
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.productId),
      };

    case "updateQuantity": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(
            (item) => item.productId !== action.productId,
          ),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId
            ? {
                ...item,
                quantity: clamp(action.quantity, 1, maxQuantityFor(item)),
              }
            : item,
        ),
      };
    }

    case "clear":
      return { ...state, items: [] };

    default:
      return state;
  }
}

/** Valida el contenido de `localStorage`: puede estar manipulado o ser de otra version. */
function parseStoredItems(raw: string): CartItem[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];

  const items: CartItem[] = [];

  for (const candidate of parsed) {
    if (typeof candidate !== "object" || candidate === null) continue;

    const value = candidate as Record<string, unknown>;

    if (
      typeof value.productId !== "number" ||
      typeof value.name !== "string" ||
      typeof value.price !== "number" ||
      typeof value.quantity !== "number" ||
      value.quantity <= 0
    ) {
      continue;
    }

    items.push({
      productId: value.productId,
      name: value.name,
      slug: typeof value.slug === "string" ? value.slug : "",
      price: value.price,
      imageUrl: typeof value.imageUrl === "string" ? value.imageUrl : null,
      quantity: Math.min(Math.floor(value.quantity), MAX_QUANTITY_PER_ITEM),
      stock: typeof value.stock === "number" ? value.stock : 0,
    });
  }

  return items;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_STATE);

  // Hidratacion desde localStorage (una sola vez, ya en el cliente).
  useEffect(() => {
    let items: CartItem[] = [];

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) items = parseStoredItems(raw);
    } catch {
      // Modo privado o cuota agotada: el carrito simplemente arranca vacio.
    }

    dispatch({ type: "hydrate", items });
  }, []);

  // Persistencia. No se escribe antes de hidratar para no borrar el carrito
  // guardado con el estado vacio inicial.
  useEffect(() => {
    if (!state.isReady) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Persistencia opcional: si falla, el carrito sigue funcionando en memoria.
    }
  }, [state.items, state.isReady]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    dispatch({
      type: "add",
      item: {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity,
        stock: product.stock,
      },
    });
  }, []);

  const removeItem = useCallback((productId: number) => {
    dispatch({ type: "remove", productId });
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    dispatch({ type: "updateQuantity", productId, quantity });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "clear" });
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = state.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const subtotal = state.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    return {
      items: state.items,
      isReady: state.isReady,
      itemCount,
      subtotal: Math.round((subtotal + Number.EPSILON) * 100) / 100,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      getQuantity: (productId: number) =>
        state.items.find((item) => item.productId === productId)?.quantity ?? 0,
    };
  }, [state.items, state.isReady, addItem, removeItem, updateQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
