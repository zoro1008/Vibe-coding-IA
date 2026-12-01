import type { Metadata } from "next";
import Link from "next/link";

import { logoutAction } from "@/actions/auth.actions";
import { buttonClasses } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAuthToken, requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { getOrders } from "@/services/orders.service";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Datos de tu cuenta y resumen de tu actividad.",
  robots: { index: false, follow: false },
};

/** Perfil del usuario (ruta protegida). */
export default async function ProfilePage() {
  const user = await requireUser(ROUTES.profile);
  const token = await requireAuthToken(ROUTES.profile);

  // Solo interesa el contador: se pide la pagina minima para no traer 15
  // ordenes completas.
  const orders = await getOrders(token, { page: 1, perPage: 1 });

  const paidCount = orders.items.filter(
    (order) => order.status === "paid",
  ).length;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Mi perfil
        </h1>
        <p className="text-sm text-ink-muted">
          Informacion de tu cuenta tal como la devuelve la API.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <section
          aria-labelledby="account-heading"
          className="space-y-4 rounded-xl border border-line bg-surface p-6"
        >
          <h2 id="account-heading" className="text-base font-semibold text-ink">
            Datos de la cuenta
          </h2>

          <dl className="divide-y divide-line text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink-muted">Nombre</dt>
              <dd className="font-medium text-ink">{user.name}</dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink-muted">Correo</dt>
              <dd className="break-all font-medium text-ink">{user.email}</dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink-muted">Cliente desde</dt>
              <dd className="font-medium text-ink">
                {formatDate(user.createdAt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink-muted">Correo verificado</dt>
              <dd className="font-medium text-ink">
                {user.emailVerifiedAt ? "Si" : "No"}
              </dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-4">
          <div className="space-y-3 rounded-xl border border-line bg-surface p-6">
            <h2 className="text-base font-semibold text-ink">Actividad</h2>

            <p className="text-3xl font-bold text-ink tabular-nums">
              {orders.total}
            </p>
            <p className="text-sm text-ink-muted">
              {orders.total === 1 ? "orden creada" : "ordenes creadas"}
              {paidCount > 0 ? " · la mas reciente esta pagada" : ""}
            </p>

            <Link
              href={ROUTES.orders}
              className={buttonClasses("secondary", "sm", "w-full")}
            >
              Ver historial completo
            </Link>
          </div>

          <div className="rounded-xl border border-line bg-surface p-6">
            <h2 className="text-base font-semibold text-ink">Sesion</h2>
            <p className="mt-1 mb-3 text-sm text-ink-muted">
              Al salir se revoca tu token en la API y se borra la cookie.
            </p>

            <form action={logoutAction}>
              <SubmitButton
                variant="danger"
                size="sm"
                className="w-full"
                pendingLabel="Cerrando sesion..."
              >
                Cerrar sesion
              </SubmitButton>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
