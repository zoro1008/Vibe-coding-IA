import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { CALLBACK_URL_PARAM, ROUTES, sanitizeCallbackUrl } from "@/lib/routes";
import { firstParam } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Iniciar sesion",
  description:
    "Accede a tu cuenta para completar tus compras y consultar tu historial de ordenes.",
  // Las pantallas de sesion no deben indexarse.
  robots: { index: false, follow: false },
};

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  // Se sanea en el servidor: `?callbackUrl=https://externo` no debe convertir
  // el login en un redirector abierto.
  const callbackUrl = sanitizeCallbackUrl(
    firstParam(params[CALLBACK_URL_PARAM]),
    ROUTES.home,
  );

  return (
    <section className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Iniciar sesion
        </h1>
        <p className="text-sm text-ink-muted">
          Ingresa con tu correo y contrasena para continuar con tu compra.
        </p>
      </header>

      <LoginForm callbackUrl={callbackUrl} />
    </section>
  );
}
