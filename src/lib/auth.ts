import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { serverEnv } from "@/lib/env";
import { isApiError } from "@/lib/errors";
import { CALLBACK_URL_PARAM, ROUTES, sanitizeCallbackUrl } from "@/lib/routes";
import { fetchCurrentUser } from "@/services/auth.service";
import type { User } from "@/types/user";

/**
 * Helpers reutilizables de autenticacion.
 *
 * El token de Sanctum vive EXCLUSIVAMENTE en una cookie HttpOnly:
 *   - `httpOnly: true`  -> inaccesible para JavaScript (mitiga XSS).
 *   - `secure`          -> solo HTTPS (automatico en produccion).
 *   - `sameSite: "lax"` -> mitiga CSRF permitiendo navegacion normal y el
 *                          retorno desde Stripe (peticion GET top-level).
 *
 * Nunca se usa localStorage ni sessionStorage para el token.
 */

export const AUTH_COOKIE_NAME = serverEnv.authCookieName;

/** Lee el token de la cookie. `null` si no hay sesion. */
export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  return token && token.length > 0 ? token : null;
}

/**
 * Guarda el token. Solo puede invocarse desde una Server Action o un Route
 * Handler (Next.js no permite escribir cookies al renderizar).
 */
export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: serverEnv.authCookieSecure,
    sameSite: "lax",
    path: "/",
    maxAge: serverEnv.authCookieMaxAge,
  });
}

/** Borra la cookie de sesion. */
export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();

  // `set` con maxAge 0 es mas fiable que `delete` cuando hay atributos
  // personalizados (path/secure) en la cookie original.
  cookieStore.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: serverEnv.authCookieSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Usuario autenticado o `null`.
 *
 * `cache()` de React memoiza el resultado DURANTE LA MISMA PETICION: el header,
 * el layout y la pagina comparten una sola llamada a `GET /me` (requisito
 * "evitar fetch duplicados").
 *
 * La respuesta NUNCA se guarda en el Data Cache compartido de Next.js
 * (`cache: "no-store"` en el service), porque es informacion por usuario.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await getAuthToken();
  if (!token) return null;

  try {
    return await fetchCurrentUser(token);
  } catch (error) {
    // Token revocado o expirado: se trata como sesion inexistente.
    if (isApiError(error) && (error.isUnauthorized || error.isForbidden)) {
      return null;
    }

    // Caida de red o error del servidor: tampoco debe tumbar el layout.
    return null;
  }
});

export async function isAuthenticated(): Promise<boolean> {
  return (await getCurrentUser()) !== null;
}

/**
 * Exige sesion activa en un Server Component.
 *
 * El middleware ya bloquea las rutas protegidas comprobando la PRESENCIA de la
 * cookie; esta funcion es la segunda linea de defensa que valida el token
 * contra la API (la cookie puede existir pero estar revocada).
 */
export async function requireUser(callbackUrl?: string): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    const target = sanitizeCallbackUrl(callbackUrl, ROUTES.home);
    const search =
      target === ROUTES.home
        ? ""
        : `?${CALLBACK_URL_PARAM}=${encodeURIComponent(target)}`;

    redirect(`${ROUTES.login}${search}`);
  }

  return user;
}

/** Token garantizado para los services que consumen endpoints protegidos. */
export async function requireAuthToken(callbackUrl?: string): Promise<string> {
  const token = await getAuthToken();

  if (!token) {
    const target = sanitizeCallbackUrl(callbackUrl, ROUTES.home);
    const search =
      target === ROUTES.home
        ? ""
        : `?${CALLBACK_URL_PARAM}=${encodeURIComponent(target)}`;

    redirect(`${ROUTES.login}${search}`);
  }

  return token;
}
