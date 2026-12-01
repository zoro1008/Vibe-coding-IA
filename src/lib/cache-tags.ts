/**
 * Etiquetas de cache usadas con `fetch(..., { next: { tags } })` y
 * `revalidateTag()`.
 *
 * IMPORTANTE (seguridad): solo se etiquetan respuestas PUBLICAS. El Data Cache
 * de Next.js es compartido entre todos los usuarios, asi que cachear `/me` o
 * `/orders` filtraria datos de una cuenta a otra. Para datos autenticados se
 * usa `cache: "no-store"` + `revalidatePath()` (invalida el Router Cache del
 * navegador del usuario, que si es por sesion).
 */
export const CACHE_TAGS = {
  /** Listados del catalogo publico. */
  products: "products",
  /** Detalle de un producto concreto. */
  product: (id: number | string) => `product:${id}` as const,
} as const;

/** Rutas que deben refrescarse tras cada mutacion. */
export const REVALIDATE_PATHS = {
  home: "/",
  products: "/products",
  product: (id: number | string) => `/products/${id}` as const,
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  order: (id: number | string) => `/orders/${id}` as const,
  profile: "/profile",
} as const;
