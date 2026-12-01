import Link from "next/link";
import type { ReactNode } from "react";

import { ROUTES } from "@/lib/routes";

/**
 * Layout del grupo de rutas de autenticacion.
 *
 * `(auth)` es un grupo: NO aparece en la URL (`/login`, `/register`), solo
 * comparte esta presentacion centrada entre ambas pantallas.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 py-6">
      {children}

      <p className="text-center text-xs text-ink-subtle">
        Al continuar aceptas que esta es una demo academica.{" "}
        <Link href={ROUTES.products} className="underline hover:text-ink-muted">
          Volver al catalogo
        </Link>
      </p>
    </div>
  );
}
