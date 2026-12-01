import { NextResponse, type NextRequest } from "next/server";

import { serverEnv } from "@/lib/env";
import {
  CALLBACK_URL_PARAM,
  isGuestOnlyPath,
  isProtectedPath,
  ROUTES,
  sanitizeCallbackUrl,
} from "@/lib/routes";

/**
 * Proteccion de rutas en el borde (Edge).
 *
 * Comprueba la PRESENCIA de la cookie HttpOnly antes de renderizar nada, de
 * forma que un invitado jamas descarga el HTML de /checkout, /orders o
 * /profile. No valida el token contra la API (el middleware debe ser rapido y
 * no tiene acceso a la base de datos): de eso se encarga `requireUser()` en
 * cada Server Component protegido, que es la segunda linea de defensa.
 *
 * Nota Next.js 16: `middleware.ts` sigue soportado; el nuevo nombre
 * equivalente es `proxy.ts`.
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get(serverEnv.authCookieName)?.value,
  );

  // 1. Ruta protegida sin sesion -> login conservando el destino original.
  if (isProtectedPath(pathname) && !hasSessionCookie) {
    const loginUrl = new URL(ROUTES.login, request.url);
    loginUrl.searchParams.set(CALLBACK_URL_PARAM, `${pathname}${search}`);

    return NextResponse.redirect(loginUrl);
  }

  // 2. Usuario autenticado en /login o /register -> fuera del flujo de acceso.
  if (isGuestOnlyPath(pathname) && hasSessionCookie) {
    const callbackUrl = sanitizeCallbackUrl(
      request.nextUrl.searchParams.get(CALLBACK_URL_PARAM),
      ROUTES.home,
    );

    return NextResponse.redirect(new URL(callbackUrl, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/checkout/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/login",
    "/register",
  ],
};
