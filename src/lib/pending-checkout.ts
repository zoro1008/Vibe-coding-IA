import { cookies } from "next/headers";

import { serverEnv } from "@/lib/env";
import { pendingCheckoutSchema, type PendingCheckout } from "@/lib/validation";

/**
 * Puente entre "crear la orden" y "pagar la orden".
 *
 * `POST /api/orders` devuelve el `client_secret` del PaymentIntent UNA SOLA VEZ
 * (ningun GET posterior lo expone). Como el flujo exige crear la orden y
 * despues redirigir a `/checkout`, ese secreto tiene que sobrevivir a la
 * navegacion.
 *
 * Se guarda en una cookie HttpOnly de corta duracion:
 *   - inaccesible para JavaScript del cliente (igual que el token),
 *   - la lee el Server Component de `/checkout` y solo entonces se pasa al
 *     componente de Stripe, que es quien legitimamente la necesita,
 *   - 30 minutos de vida: un PaymentIntent abandonado deja de ser util.
 */

const PENDING_CHECKOUT_COOKIE = "pending_checkout";
const PENDING_CHECKOUT_MAX_AGE = 60 * 30;

export async function setPendingCheckout(
  pending: PendingCheckout,
): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set({
    name: PENDING_CHECKOUT_COOKIE,
    value: JSON.stringify(pending),
    httpOnly: true,
    secure: serverEnv.authCookieSecure,
    sameSite: "lax",
    path: "/",
    maxAge: PENDING_CHECKOUT_MAX_AGE,
  });
}

export async function getPendingCheckout(): Promise<PendingCheckout | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(PENDING_CHECKOUT_COOKIE)?.value;

  if (!raw) return null;

  try {
    const parsed = pendingCheckoutSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    // Cookie manipulada o truncada: se ignora en lugar de romper el checkout.
    return null;
  }
}

export async function clearPendingCheckout(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set({
    name: PENDING_CHECKOUT_COOKIE,
    value: "",
    httpOnly: true,
    secure: serverEnv.authCookieSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
