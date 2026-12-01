import { loadStripe, type Stripe } from "@stripe/stripe-js";

import { isStripeConfigured, publicEnv } from "@/lib/env";

/**
 * Carga Stripe.js UNA sola vez por sesion de navegador.
 *
 * `loadStripe` inyecta un script externo; se invoca de forma perezosa (solo
 * cuando el usuario llega a `/checkout`) para no penalizar el LCP/INP del
 * catalogo. El componente que lo usa se importa con `next/dynamic`.
 */
let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!isStripeConfigured) {
    // Sin clave publicable no se intenta cargar el script: la UI muestra un
    // aviso de configuracion en lugar de un error opaco de Stripe.
    return Promise.resolve(null);
  }

  stripePromise ??= loadStripe(publicEnv.stripePublicKey);

  return stripePromise;
}
