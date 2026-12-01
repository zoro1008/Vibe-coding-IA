import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";
import { CALLBACK_URL_PARAM, ROUTES, sanitizeCallbackUrl } from "@/lib/routes";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Registrate para comprar en NextShop, pagar con Stripe y seguir el estado de tus ordenes.",
  robots: { index: false, follow: false },
};

interface RegisterPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;

  const callbackUrl = sanitizeCallbackUrl(
    firstParam(params[CALLBACK_URL_PARAM]),
    ROUTES.products,
  );

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Crear cuenta
        </h1>
        <p className="text-sm text-ink-muted">
          Solo necesitas tu nombre, correo y una contrasena de 8 caracteres o
          mas.
        </p>
      </header>

      <RegisterForm callbackUrl={callbackUrl} />
    </section>
  );
}
