import Link from "next/link";

import { logoutAction } from "@/actions/auth.actions";
import { buttonClasses } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { getCurrentUser } from "@/lib/auth";
import { ROUTES } from "@/lib/routes";

/**
 * Zona de sesion de la cabecera (Server Component).
 *
 * El logout es un `<form>` con Server Action: funciona sin JavaScript y no
 * expone ningun endpoint de cierre de sesion por GET (que seria vulnerable a
 * CSRF via `<img>`).
 */
export async function SessionNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-1 sm:gap-2">
        <Link
          href={ROUTES.login}
          className={buttonClasses("ghost", "sm", "hidden sm:inline-flex")}
        >
          Iniciar sesion
        </Link>
        <Link href={ROUTES.register} className={buttonClasses("primary", "sm")}>
          Crear cuenta
        </Link>
      </div>
    );
  }

  const firstName = user.name.split(" ")[0] ?? user.name;

  return (
    <div className="flex items-center gap-2">
      <Link
        href={ROUTES.profile}
        className="hidden max-w-[12ch] truncate text-sm font-medium text-ink-muted hover:text-ink sm:block"
        title={user.email}
      >
        {firstName}
      </Link>

      <form action={logoutAction}>
        <SubmitButton variant="secondary" size="sm" pendingLabel="Saliendo...">
          Salir
        </SubmitButton>
      </form>
    </div>
  );
}
