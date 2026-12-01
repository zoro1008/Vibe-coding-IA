/** Rutas de la aplicacion en un solo sitio (evita strings sueltos). */
export const ROUTES = {
  home: "/",
  products: "/products",
  product: (id: number | string) => `/products/${id}`,
  cart: "/cart",
  checkout: "/checkout",
  orders: "/orders",
  order: (id: number | string) => `/orders/${id}`,
  profile: "/profile",
  login: "/login",
  register: "/register",
  paymentSuccess: "/payment/success",
  paymentCancel: "/payment/cancel",
} as const;

/** Rutas que exigen sesion activa (las aplica `src/middleware.ts`). */
export const PROTECTED_ROUTES = [
  ROUTES.checkout,
  ROUTES.orders,
  ROUTES.profile,
] as const;

/** Rutas a las que un usuario ya autenticado no deberia entrar. */
export const GUEST_ONLY_ROUTES = [ROUTES.login, ROUTES.register] as const;

/** Parametro usado para volver al destino original despues del login. */
export const CALLBACK_URL_PARAM = "callbackUrl";

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isGuestOnlyPath(pathname: string): boolean {
  return GUEST_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

/**
 * Solo se permiten callbacks internos: evita que `?callbackUrl=https://evil.com`
 * convierta el login en un redirector abierto.
 */
export function sanitizeCallbackUrl(
  value: string | null | undefined,
  fallback: string = ROUTES.home,
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
